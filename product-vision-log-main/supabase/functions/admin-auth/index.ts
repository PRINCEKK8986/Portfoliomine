import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

// ONLY THIS EMAIL AND PASSWORD CAN ACCESS ADMIN
const ADMIN_EMAIL = "princekk21157drg@gmail.com";
const ADMIN_PASSWORD = "8986792804";

// Hash password using Web Crypto API
async function hashPassword(password: string): Promise<string> {
  const encoder = new TextEncoder();
  const data = encoder.encode(password + Deno.env.get("SUPABASE_SERVICE_ROLE_KEY"));
  const hashBuffer = await crypto.subtle.digest("SHA-256", data);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  return hashArray.map(b => b.toString(16).padStart(2, "0")).join("");
}

// Generate secure session token
function generateSessionToken(): string {
  const array = new Uint8Array(32);
  crypto.getRandomValues(array);
  return Array.from(array).map(b => b.toString(16).padStart(2, "0")).join("");
}

serve(async (req: Request): Promise<Response> => {
  // Handle CORS
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const supabase = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!
    );

    const body = await req.json();
    const { action, email, password, sessionToken, key, value, project } = body;

    // Helper to validate session
    async function isValidSession(token: string): Promise<boolean> {
      if (!token) return false;
      const { data: session } = await supabase
        .from("admin_sessions")
        .select("*")
        .eq("session_token", token)
        .eq("is_valid", true)
        .gte("expires_at", new Date().toISOString())
        .maybeSingle();
      return !!session;
    }

    // ============ LOGIN ============
    if (action === "login") {
      const normalizedEmail = email?.toLowerCase().trim();
      
      // Check if this is the admin email
      if (normalizedEmail !== ADMIN_EMAIL) {
        console.log(`Non-admin email attempted: ${normalizedEmail}`);
        // Return prank response for non-admin emails
        return new Response(
          JSON.stringify({ 
            success: false, 
            prank: true,
            message: "naughty ho raha hai ky bkl",
            videoUrl: "/naughty-meme.mp4"
          }),
          { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }

      // Check rate limit: max 5 login attempts per hour
      const oneHourAgo = new Date(Date.now() - 60 * 60 * 1000).toISOString();
      const { count: attemptCount } = await supabase
        .from("otp_rate_limits")
        .select("*", { count: "exact", head: true })
        .eq("email", normalizedEmail)
        .eq("attempt_type", "login")
        .gte("created_at", oneHourAgo);

      if ((attemptCount || 0) >= 5) {
        console.log(`Rate limit exceeded for ${normalizedEmail}`);
        return new Response(
          JSON.stringify({ success: false, error: "Too many attempts. Try again later." }),
          { status: 429, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }

      // Record this login attempt
      await supabase.from("otp_rate_limits").insert({
        email: normalizedEmail,
        attempt_type: "login"
      });

      // Verify password
      if (password !== ADMIN_PASSWORD) {
        console.log(`Wrong password attempt for ${normalizedEmail}`);
        return new Response(
          JSON.stringify({ success: false, error: "Invalid password" }),
          { status: 401, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }

      // Password is correct! Invalidate old sessions
      await supabase
        .from("admin_sessions")
        .update({ is_valid: false })
        .eq("email", normalizedEmail);

      // Create new session (24 hours)
      const newSessionToken = generateSessionToken();
      const sessionExpiry = new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString();

      await supabase.from("admin_sessions").insert({
        email: normalizedEmail,
        session_token: newSessionToken,
        expires_at: sessionExpiry,
        is_valid: true
      });

      console.log(`Admin session created for ${normalizedEmail}`);

      return new Response(
        JSON.stringify({ 
          success: true, 
          sessionToken: newSessionToken,
          expiresAt: sessionExpiry
        }),
        { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // ============ VALIDATE SESSION ============
    if (action === "validate_session") {
      if (!sessionToken) {
        return new Response(
          JSON.stringify({ valid: false }),
          { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }

      const valid = await isValidSession(sessionToken);

      return new Response(
        JSON.stringify({ valid }),
        { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // ============ LOGOUT ============
    if (action === "logout") {
      if (sessionToken) {
        await supabase
          .from("admin_sessions")
          .update({ is_valid: false })
          .eq("session_token", sessionToken);
      }

      return new Response(
        JSON.stringify({ success: true }),
        { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // ============ SAVE SETTING (uses service role to bypass RLS) ============
    if (action === "save_setting") {
      if (!await isValidSession(sessionToken)) {
        return new Response(
          JSON.stringify({ success: false, error: "Unauthorized" }),
          { status: 401, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }

      const { error } = await supabase
        .from("admin_settings")
        .upsert({ 
          key, 
          value, 
          updated_at: new Date().toISOString() 
        }, { 
          onConflict: 'key' 
        });

      if (error) {
        console.error("Save setting error:", error);
        return new Response(
          JSON.stringify({ success: false, error: error.message }),
          { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }

      return new Response(
        JSON.stringify({ success: true }),
        { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // ============ SAVE PROJECT (uses service role to bypass RLS) ============
    if (action === "save_project") {
      if (!await isValidSession(sessionToken)) {
        return new Response(
          JSON.stringify({ success: false, error: "Unauthorized" }),
          { status: 401, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }

      const { error } = await supabase
        .from("portfolio_projects")
        .upsert(project);

      if (error) {
        console.error("Save project error:", error);
        return new Response(
          JSON.stringify({ success: false, error: error.message }),
          { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }

      return new Response(
        JSON.stringify({ success: true }),
        { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // ============ DELETE PROJECT (uses service role to bypass RLS) ============
    if (action === "delete_project") {
      if (!await isValidSession(sessionToken)) {
        return new Response(
          JSON.stringify({ success: false, error: "Unauthorized" }),
          { status: 401, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }

      const projectId = body.projectId;
      const { error } = await supabase
        .from("portfolio_projects")
        .delete()
        .eq("id", projectId);

      if (error) {
        console.error("Delete project error:", error);
        return new Response(
          JSON.stringify({ success: false, error: error.message }),
          { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }

      return new Response(
        JSON.stringify({ success: true }),
        { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    return new Response(
      JSON.stringify({ error: "Invalid action" }),
      { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );

  } catch (error) {
    console.error("Admin auth error:", error);
    return new Response(
      JSON.stringify({ error: "Internal server error" }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
