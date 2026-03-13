import { useState, useEffect, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { toast } from "sonner";
import { Trash2, Plus, Save, LogOut, MessageSquare, RefreshCw, AlertTriangle, Shield, Mail, Lock } from "lucide-react";
import { Json } from "@/integrations/supabase/types";

const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL;
const SUPABASE_ANON_KEY = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY;

// Direct fetch to edge function — avoids SDK error-parsing issues
async function callAdminAuth(body: Record<string, unknown>) {
  const res = await fetch(`${SUPABASE_URL}/functions/v1/admin-auth`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "apikey": SUPABASE_ANON_KEY,
      "Authorization": `Bearer ${SUPABASE_ANON_KEY}`,
    },
    body: JSON.stringify(body),
  });
  const data = await res.json();
  return { data, ok: res.ok, status: res.status };
}

interface Project {
  id: string;
  name: string;
  description: string;
  purpose: string[];
  tech_stack: string[];
  live_url: string;
  featured: boolean;
  sort_order: number;
}

interface ChatbotPersonality {
  name: string;
  tone: string;
  about: string;
  context: string;
  rules: string;
}

interface HeroContent {
  greeting: string;
  name: string;
  tagline: string;
  subtitle_line1: string;
  subtitle_line2: string;
}

interface AboutContent {
  headline: string;
  intro: string;
  what_i_build: string;
  why_i_build: string;
  whats_next: string;
}

interface ResumeContent {
  summary: string;
  skills: Record<string, string[]>;
  focus: string;
}

interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
}

interface Conversation {
  id: string;
  session_id: string;
  messages: ChatMessage[];
  created_at: string;
  updated_at: string;
}

const defaultChatbotPersonality: ChatbotPersonality = {
  name: "Prince's Assistant",
  tone: "Friendly, helpful, and concise",
  about: "I'm here to help visitors learn about Prince's work and projects.",
  context: "Prince is a Class 11 commerce student who builds products.",
  rules: "Be helpful, stay on topic, admit when you don't know something."
};

const defaultHeroContent: HeroContent = {
  greeting: "Hi,",
  name: "I'm Prince",
  tagline: "I build products",
  subtitle_line1: "Class 11 commerce student. Builder, not just a student.",
  subtitle_line2: "Shipping ideas, not just studying them.",
};

const defaultAboutContent: AboutContent = {
  headline: "Builder. Thinker. Student.",
  intro: "I'm Prince — a Class 11 commerce student who builds products instead of just studying about them. I work mostly with no-code and AI tools to turn ideas into usable products, even when the goal is just to test or learn. This site is a living portfolio. Everything here is experimental, and I improve it as I learn.",
  what_i_build: "Study tools, utility apps, and systems that solve real problems. No fluff.",
  why_i_build: "I just like to do stuffs.",
  whats_next: "Currently exploring product design, no-code tools, and how businesses actually work."
};

const defaultResumeContent: ResumeContent = {
  summary: "Class 11 commerce student with a passion for building products.",
  skills: { "Technical": ["No-code tools", "AI tools"], "Soft Skills": ["Problem solving", "Learning"] },
  focus: "Product development and learning in public."
};

const ADMIN_EMAIL = "princekk21157drg@gmail.com";

export default function Admin() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [sessionToken, setSessionToken] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showPrank, setShowPrank] = useState(false);
  const [projects, setProjects] = useState<Project[]>([]);
  const [chatbotPersonality, setChatbotPersonality] = useState<ChatbotPersonality>(defaultChatbotPersonality);
  const [heroContent, setHeroContent] = useState<HeroContent>(defaultHeroContent);
  const [aboutContent, setAboutContent] = useState<AboutContent>(defaultAboutContent);
  const [resumeContent, setResumeContent] = useState<ResumeContent>(defaultResumeContent);
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [activeTab, setActiveTab] = useState<"projects" | "hero" | "chatbot" | "about" | "resume" | "conversations" | "cta">("projects");
  const [ctaContent, setCtaContent] = useState({
    heading: "Let's Connect",
    description: "Got an idea, feedback, or just want to say hi? I'm always open to conversations.",
    stats: [
      { target: 7, suffix: "+", label: "Projects Shipped" },
      { target: 2, suffix: "+", label: "Tools Built" },
      { target: 1000, suffix: "+", label: "Lines of Code" },
    ],
    youtube_url: "https://www.youtube.com/@ShipAIStuffs",
    email: "princekk21157drg@gmail.com",
  });
  const [isSaving, setIsSaving] = useState(false);
  const [isLoadingConvos, setIsLoadingConvos] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    const storedToken = localStorage.getItem("admin_session_token");
    if (storedToken) {
      validateSession(storedToken);
    } else {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    if (isAuthenticated && sessionToken) {
      loadData();
    }
  }, [isAuthenticated, sessionToken]);

  const validateSession = async (token: string) => {
    try {
      const { data } = await callAdminAuth({ action: "validate_session", sessionToken: token });
      if (data?.valid) {
        setSessionToken(token);
        setIsAuthenticated(true);
      } else {
        localStorage.removeItem("admin_session_token");
      }
    } catch (error) {
      console.error("Session validation error:", error);
      localStorage.removeItem("admin_session_token");
    }
    setIsLoading(false);
  };

  const handleLogin = async () => {
    const normalizedEmail = email.toLowerCase().trim();
    if (!normalizedEmail || !password) {
      toast.error("Please enter email and password");
      return;
    }
    setIsSubmitting(true);
    try {
      const { data } = await callAdminAuth({ action: "login", email: normalizedEmail, password });
      console.log("Login response:", data);

      if (data?.prank) {
        setShowPrank(true);
        setIsSubmitting(false);
        return;
      }

      if (data?.success && data?.sessionToken) {
        localStorage.setItem("admin_session_token", data.sessionToken);
        setSessionToken(data.sessionToken);
        setIsAuthenticated(true);
        toast.success("Welcome, Admin! 🎉");
      } else {
        toast.error(data?.error || "Login failed. Please check your credentials.");
      }
    } catch (error: any) {
      console.error("Login error:", error);
      toast.error("Login failed. Network error — please try again.");
    }
    setIsSubmitting(false);
  };

  const handleLogout = async () => {
    if (sessionToken) {
      await callAdminAuth({ action: "logout", sessionToken }).catch(() => {});
    }
    localStorage.removeItem("admin_session_token");
    setSessionToken(null);
    setIsAuthenticated(false);
    setEmail("");
    setPassword("");
    navigate("/");
  };

  const loadData = useCallback(async () => {
    const { data: projectsData } = await supabase
      .from("portfolio_projects")
      .select("*")
      .order("sort_order");
    if (projectsData) setProjects(projectsData);

    const { data: chatbotData } = await supabase
      .from("admin_settings")
      .select("value")
      .eq("key", "chatbot_personality")
      .maybeSingle();
    if (chatbotData?.value) {
      setChatbotPersonality({ ...defaultChatbotPersonality, ...(chatbotData.value as unknown as ChatbotPersonality) });
    }

    const { data: heroData } = await supabase
      .from("admin_settings")
      .select("value")
      .eq("key", "hero_content")
      .maybeSingle();
    if (heroData?.value) {
      setHeroContent({ ...defaultHeroContent, ...(heroData.value as unknown as HeroContent) });
    }

    const { data: aboutData } = await supabase
      .from("admin_settings")
      .select("value")
      .eq("key", "about_content")
      .maybeSingle();
    if (aboutData?.value) {
      setAboutContent({ ...defaultAboutContent, ...(aboutData.value as unknown as AboutContent) });
    }

    const { data: ctaData } = await supabase
      .from("admin_settings")
      .select("value")
      .eq("key", "connect_cta")
      .maybeSingle();
    if (ctaData?.value) {
      setCtaContent(prev => ({ ...prev, ...(ctaData.value as any) }));
    }

    const { data: resumeData } = await supabase
      .from("admin_settings")
      .select("value")
      .eq("key", "resume_content")
      .maybeSingle();
    if (resumeData?.value) {
      setResumeContent({ ...defaultResumeContent, ...(resumeData.value as unknown as ResumeContent) });
    }

    loadConversations();
  }, []);

  const loadConversations = async () => {
    setIsLoadingConvos(true);
    const { data } = await supabase
      .from("chat_conversations")
      .select("*")
      .order("updated_at", { ascending: false })
      .limit(50);
    if (data) {
      const parsed = data.map((conv) => ({
        ...conv,
        messages: (conv.messages as unknown as ChatMessage[]) || [],
      }));
      setConversations(parsed);
    }
    setIsLoadingConvos(false);
  };

  const deleteConversation = async (id: string) => {
    const { error } = await supabase.from("chat_conversations").delete().eq("id", id);
    if (error) toast.error("Failed to delete");
    else { toast.success("Deleted"); loadConversations(); }
  };

  const saveProject = async (project: Project) => {
    setIsSaving(true);
    try {
      const { data } = await callAdminAuth({ action: "save_project", sessionToken, project });
      if (data?.success) { toast.success("Project saved!"); loadData(); }
      else toast.error("Failed to save: " + (data?.error || "Unknown error"));
    } catch (error: any) {
      toast.error("Failed to save: " + error.message);
    }
    setIsSaving(false);
  };

  const deleteProject = async (id: string) => {
    try {
      const { data } = await callAdminAuth({ action: "delete_project", sessionToken, projectId: id });
      if (data?.success) { toast.success("Deleted"); loadData(); }
      else toast.error("Failed to delete: " + (data?.error || "Unknown error"));
    } catch (error: any) {
      toast.error("Failed to delete: " + error.message);
    }
  };

  const addProject = () => {
    const newProject: Project = {
      id: crypto.randomUUID(),
      name: "New Project",
      description: "Description here",
      purpose: ["Purpose 1"],
      tech_stack: ["React"],
      live_url: "https://example.com",
      featured: false,
      sort_order: projects.length,
    };
    setProjects([...projects, newProject]);
  };

  const saveSetting = async (key: string, value: unknown) => {
    setIsSaving(true);
    try {
      const { data } = await callAdminAuth({ action: "save_setting", sessionToken, key, value });
      if (data?.success) toast.success("Saved successfully!");
      else toast.error("Failed to save: " + (data?.error || "Unknown error"));
    } catch (error: any) {
      toast.error("Failed to save: " + error.message);
    }
    setIsSaving(false);
  };

  // Prank screen
  if (showPrank) {
    return (
      <div className="min-h-screen bg-black flex flex-col items-center justify-center p-4">
        <video 
          src="/naughty-meme.mp4" 
          autoPlay 
          controls
          className="max-w-lg w-full rounded-lg shadow-2xl"
        />
        <p className="text-white text-xl mt-6 text-center font-bold">
          naughty ho raha hai ky bkl 😂
        </p>
        <Button 
          variant="outline" 
          className="mt-6"
          onClick={() => {
            setShowPrank(false);
            setEmail("");
            setPassword("");
            navigate("/");
          }}
        >
          Go Back Home
        </Button>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-muted-foreground">Loading...</div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center p-4">
        <div className="w-full max-w-sm space-y-6">
          <div className="text-center space-y-2">
            <Shield className="w-12 h-12 mx-auto text-primary" />
            <h1 className="text-2xl font-bold text-foreground">Admin Login</h1>
            <p className="text-sm text-muted-foreground">Enter your credentials to access the admin panel</p>
          </div>
          <div className="space-y-4">
            <div className="relative">
              <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input
                type="email"
                placeholder="Admin email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="bg-secondary pl-10"
              />
            </div>
            <div className="relative">
              <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input
                type="password"
                placeholder="Password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && handleLogin()}
                className="bg-secondary pl-10"
              />
            </div>
            <Button 
              onClick={handleLogin} 
              className="w-full"
              disabled={isSubmitting}
            >
              {isSubmitting ? "Logging in..." : "Login"}
            </Button>
            <Button variant="ghost" onClick={() => navigate("/")} className="w-full">
              Back to Portfolio
            </Button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b border-border p-4">
        <div className="max-w-6xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Shield className="w-5 h-5 text-primary" />
            <h1 className="text-xl font-bold text-foreground">Admin Panel</h1>
          </div>
          <div className="flex items-center gap-4">
            <span className="text-sm text-muted-foreground">{ADMIN_EMAIL}</span>
            <Button variant="ghost" size="sm" onClick={handleLogout}>
              <LogOut className="w-4 h-4 mr-2" />
              Logout
            </Button>
          </div>
        </div>
      </header>

      <div className="border-b border-border">
        <div className="max-w-6xl mx-auto flex gap-1 p-2 overflow-x-auto">
          {(["projects", "hero", "chatbot", "about", "resume", "cta", "conversations"] as const).map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors whitespace-nowrap ${
                activeTab === tab
                  ? "bg-primary text-primary-foreground"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              {tab === "conversations" ? (
                <span className="flex items-center gap-2">
                  <MessageSquare className="w-4 h-4" />
                  Chats
                </span>
              ) : tab === "cta" ? (
                "Connect CTA"
              ) : (
                tab.charAt(0).toUpperCase() + tab.slice(1)
              )}
            </button>
          ))}
        </div>
      </div>

      <main className="max-w-6xl mx-auto p-4 space-y-6">
        {activeTab === "projects" && (
          <div className="space-y-4">
            <div className="flex justify-between items-center">
              <h2 className="text-lg font-semibold">Projects</h2>
              <Button onClick={addProject} size="sm">
                <Plus className="w-4 h-4 mr-2" />
                Add Project
              </Button>
            </div>
            {projects.map((project, index) => (
              <Card key={project.id}>
                <CardHeader className="pb-4">
                  <div className="flex items-center justify-between">
                    <Input
                      value={project.name}
                      onChange={(e) => {
                        const updated = [...projects];
                        updated[index].name = e.target.value;
                        setProjects(updated);
                      }}
                      className="text-lg font-semibold bg-transparent border-none p-0 h-auto"
                    />
                    <div className="flex gap-2">
                      <Button size="sm" onClick={() => saveProject(project)} disabled={isSaving}>
                        <Save className="w-4 h-4" />
                      </Button>
                      <Button size="sm" variant="destructive" onClick={() => deleteProject(project.id)}>
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <label className="text-sm text-muted-foreground">Description</label>
                    <Textarea
                      value={project.description}
                      onChange={(e) => {
                        const updated = [...projects];
                        updated[index].description = e.target.value;
                        setProjects(updated);
                      }}
                      className="mt-1"
                    />
                  </div>
                  <div>
                    <label className="text-sm text-muted-foreground">Live URL</label>
                    <Input
                      value={project.live_url}
                      onChange={(e) => {
                        const updated = [...projects];
                        updated[index].live_url = e.target.value;
                        setProjects(updated);
                      }}
                      className="mt-1"
                    />
                  </div>
                  <div>
                    <label className="text-sm text-muted-foreground">Tech Stack (comma separated)</label>
                    <Input
                      value={project.tech_stack.join(", ")}
                      onChange={(e) => {
                        const updated = [...projects];
                        updated[index].tech_stack = e.target.value.split(",").map(s => s.trim());
                        setProjects(updated);
                      }}
                      className="mt-1"
                    />
                  </div>
                  <div>
                    <label className="text-sm text-muted-foreground">Purpose (comma separated)</label>
                    <Input
                      value={project.purpose.join(", ")}
                      onChange={(e) => {
                        const updated = [...projects];
                        updated[index].purpose = e.target.value.split(",").map(s => s.trim());
                        setProjects(updated);
                      }}
                      className="mt-1"
                    />
                  </div>
                  <div className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      checked={project.featured}
                      onChange={(e) => {
                        const updated = [...projects];
                        updated[index].featured = e.target.checked;
                        setProjects(updated);
                      }}
                    />
                    <label className="text-sm">Featured</label>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}

        {activeTab === "hero" && (
          <div className="space-y-4">
            <h2 className="text-lg font-semibold">Hero Content</h2>
            <Card>
              <CardContent className="pt-6 space-y-4">
                <div>
                  <label className="text-sm text-muted-foreground">Greeting</label>
                  <Input value={heroContent.greeting} onChange={(e) => setHeroContent({ ...heroContent, greeting: e.target.value })} className="mt-1" placeholder="Hi," />
                </div>
                <div>
                  <label className="text-sm text-muted-foreground">Name</label>
                  <Input value={heroContent.name} onChange={(e) => setHeroContent({ ...heroContent, name: e.target.value })} className="mt-1" placeholder="I'm Prince" />
                </div>
                <div>
                  <label className="text-sm text-muted-foreground">Tagline</label>
                  <Input value={heroContent.tagline} onChange={(e) => setHeroContent({ ...heroContent, tagline: e.target.value })} className="mt-1" placeholder="I build products" />
                </div>
                <div>
                  <label className="text-sm text-muted-foreground">Subtitle Line 1</label>
                  <Input value={heroContent.subtitle_line1} onChange={(e) => setHeroContent({ ...heroContent, subtitle_line1: e.target.value })} className="mt-1" />
                </div>
                <div>
                  <label className="text-sm text-muted-foreground">Subtitle Line 2</label>
                  <Input value={heroContent.subtitle_line2} onChange={(e) => setHeroContent({ ...heroContent, subtitle_line2: e.target.value })} className="mt-1" />
                </div>
                <Button onClick={() => saveSetting("hero_content", heroContent)} disabled={isSaving}>
                  <Save className="w-4 h-4 mr-2" />
                  Save Hero Content
                </Button>
              </CardContent>
            </Card>
          </div>
        )}

        {activeTab === "chatbot" && (
          <div className="space-y-4">
            <h2 className="text-lg font-semibold">Chatbot Personality</h2>
            <Card>
              <CardContent className="pt-6 space-y-4">
                <div>
                  <label className="text-sm text-muted-foreground">Name</label>
                  <Input value={chatbotPersonality.name} onChange={(e) => setChatbotPersonality({ ...chatbotPersonality, name: e.target.value })} className="mt-1" />
                </div>
                <div>
                  <label className="text-sm text-muted-foreground">Tone</label>
                  <Input value={chatbotPersonality.tone} onChange={(e) => setChatbotPersonality({ ...chatbotPersonality, tone: e.target.value })} className="mt-1" />
                </div>
                <div>
                  <label className="text-sm text-muted-foreground">About</label>
                  <Textarea value={chatbotPersonality.about} onChange={(e) => setChatbotPersonality({ ...chatbotPersonality, about: e.target.value })} className="mt-1" />
                </div>
                <div>
                  <label className="text-sm text-muted-foreground">Context</label>
                  <Textarea value={chatbotPersonality.context} onChange={(e) => setChatbotPersonality({ ...chatbotPersonality, context: e.target.value })} className="mt-1" />
                </div>
                <div>
                  <label className="text-sm text-muted-foreground">Rules</label>
                  <Textarea value={chatbotPersonality.rules} onChange={(e) => setChatbotPersonality({ ...chatbotPersonality, rules: e.target.value })} className="mt-1" />
                </div>
                <Button onClick={() => saveSetting("chatbot_personality", chatbotPersonality)} disabled={isSaving}>
                  <Save className="w-4 h-4 mr-2" />
                  Save Chatbot Settings
                </Button>
              </CardContent>
            </Card>
          </div>
        )}

        {activeTab === "about" && (
          <div className="space-y-4">
            <h2 className="text-lg font-semibold">About Content</h2>
            <Card>
              <CardContent className="pt-6 space-y-4">
                <div>
                  <label className="text-sm text-muted-foreground">Headline</label>
                  <Input value={aboutContent.headline} onChange={(e) => setAboutContent({ ...aboutContent, headline: e.target.value })} className="mt-1" />
                </div>
                <div>
                  <label className="text-sm text-muted-foreground">Intro</label>
                  <Textarea value={aboutContent.intro} onChange={(e) => setAboutContent({ ...aboutContent, intro: e.target.value })} className="mt-1" rows={4} />
                </div>
                <div>
                  <label className="text-sm text-muted-foreground">What I Build</label>
                  <Textarea value={aboutContent.what_i_build} onChange={(e) => setAboutContent({ ...aboutContent, what_i_build: e.target.value })} className="mt-1" />
                </div>
                <div>
                  <label className="text-sm text-muted-foreground">Why I Build</label>
                  <Textarea value={aboutContent.why_i_build} onChange={(e) => setAboutContent({ ...aboutContent, why_i_build: e.target.value })} className="mt-1" />
                </div>
                <div>
                  <label className="text-sm text-muted-foreground">What's Next</label>
                  <Textarea value={aboutContent.whats_next} onChange={(e) => setAboutContent({ ...aboutContent, whats_next: e.target.value })} className="mt-1" />
                </div>
                <Button onClick={() => saveSetting("about_content", aboutContent)} disabled={isSaving}>
                  <Save className="w-4 h-4 mr-2" />
                  Save About Content
                </Button>
              </CardContent>
            </Card>
          </div>
        )}

        {activeTab === "resume" && (
          <div className="space-y-4">
            <h2 className="text-lg font-semibold">Resume Content</h2>
            <Card>
              <CardContent className="pt-6 space-y-4">
                <div>
                  <label className="text-sm text-muted-foreground">Summary</label>
                  <Textarea value={resumeContent.summary} onChange={(e) => setResumeContent({ ...resumeContent, summary: e.target.value })} className="mt-1" />
                </div>
                <div>
                  <label className="text-sm text-muted-foreground">Focus</label>
                  <Input value={resumeContent.focus} onChange={(e) => setResumeContent({ ...resumeContent, focus: e.target.value })} className="mt-1" />
                </div>
                <Button onClick={() => saveSetting("resume_content", resumeContent)} disabled={isSaving}>
                  <Save className="w-4 h-4 mr-2" />
                  Save Resume Content
                </Button>
              </CardContent>
            </Card>
          </div>
        )}

        {activeTab === "cta" && (
          <div className="space-y-4">
            <h2 className="text-lg font-semibold">Connect CTA Section</h2>
            <Card>
              <CardContent className="pt-6 space-y-4">
                <div>
                  <label className="text-sm text-muted-foreground">Heading</label>
                  <Input value={ctaContent.heading} onChange={(e) => setCtaContent({ ...ctaContent, heading: e.target.value })} className="mt-1" />
                </div>
                <div>
                  <label className="text-sm text-muted-foreground">Description</label>
                  <Textarea value={ctaContent.description} onChange={(e) => setCtaContent({ ...ctaContent, description: e.target.value })} className="mt-1" />
                </div>
                <div>
                  <label className="text-sm text-muted-foreground">YouTube URL</label>
                  <Input value={ctaContent.youtube_url} onChange={(e) => setCtaContent({ ...ctaContent, youtube_url: e.target.value })} className="mt-1" />
                </div>
                <div>
                  <label className="text-sm text-muted-foreground">Email</label>
                  <Input value={ctaContent.email} onChange={(e) => setCtaContent({ ...ctaContent, email: e.target.value })} className="mt-1" />
                </div>
                <div className="space-y-3">
                  <label className="text-sm text-muted-foreground font-medium">Stats</label>
                  {ctaContent.stats.map((stat, i) => (
                    <div key={i} className="flex gap-2 items-end">
                      <div className="flex-1">
                        <label className="text-xs text-muted-foreground">Label</label>
                        <Input value={stat.label} onChange={(e) => {
                          const stats = [...ctaContent.stats];
                          stats[i] = { ...stats[i], label: e.target.value };
                          setCtaContent({ ...ctaContent, stats });
                        }} className="mt-1" />
                      </div>
                      <div className="w-24">
                        <label className="text-xs text-muted-foreground">Number</label>
                        <Input type="number" value={stat.target} onChange={(e) => {
                          const stats = [...ctaContent.stats];
                          stats[i] = { ...stats[i], target: parseInt(e.target.value) || 0 };
                          setCtaContent({ ...ctaContent, stats });
                        }} className="mt-1" />
                      </div>
                      <div className="w-16">
                        <label className="text-xs text-muted-foreground">Suffix</label>
                        <Input value={stat.suffix} onChange={(e) => {
                          const stats = [...ctaContent.stats];
                          stats[i] = { ...stats[i], suffix: e.target.value };
                          setCtaContent({ ...ctaContent, stats });
                        }} className="mt-1" />
                      </div>
                    </div>
                  ))}
                </div>
                <Button onClick={() => saveSetting("connect_cta", ctaContent)} disabled={isSaving}>
                  <Save className="w-4 h-4 mr-2" />
                  Save CTA Content
                </Button>
              </CardContent>
            </Card>
          </div>
        )}

        {activeTab === "conversations" && (
          <div className="space-y-4">
            <div className="flex justify-between items-center">
              <h2 className="text-lg font-semibold">Chat Conversations</h2>
              <Button onClick={loadConversations} size="sm" variant="outline" disabled={isLoadingConvos}>
                <RefreshCw className={`w-4 h-4 mr-2 ${isLoadingConvos ? "animate-spin" : ""}`} />
                Refresh
              </Button>
            </div>
            {conversations.length === 0 ? (
              <p className="text-muted-foreground text-center py-8">No conversations yet</p>
            ) : (
              conversations.map((conv) => (
                <Card key={conv.id}>
                  <CardHeader className="pb-2">
                    <div className="flex justify-between items-start">
                      <div>
                        <p className="text-xs text-muted-foreground">{new Date(conv.created_at).toLocaleString()}</p>
                        <p className="text-xs text-muted-foreground">{conv.messages.length} messages</p>
                      </div>
                      <Button size="sm" variant="ghost" onClick={() => deleteConversation(conv.id)}>
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-2 max-h-40 overflow-y-auto">
                      {conv.messages.slice(0, 4).map((msg, i) => (
                        <div key={i} className={`text-sm ${msg.role === "user" ? "text-foreground" : "text-muted-foreground"}`}>
                          <span className="font-medium">{msg.role === "user" ? "User" : "Bot"}:</span>{" "}
                          {msg.content.substring(0, 100)}...
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              ))
            )}
          </div>
        )}
      </main>
    </div>
  );
}
