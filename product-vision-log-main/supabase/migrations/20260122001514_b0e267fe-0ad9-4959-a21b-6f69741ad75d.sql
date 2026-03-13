-- Create table for OTP storage (hashed)
CREATE TABLE public.admin_otp (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email TEXT NOT NULL,
  otp_hash TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  expires_at TIMESTAMP WITH TIME ZONE NOT NULL,
  used BOOLEAN NOT NULL DEFAULT false,
  attempts INTEGER NOT NULL DEFAULT 0
);

-- Create index for faster lookups
CREATE INDEX idx_admin_otp_email ON public.admin_otp(email);
CREATE INDEX idx_admin_otp_expires ON public.admin_otp(expires_at);

-- Create table for rate limiting
CREATE TABLE public.otp_rate_limits (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email TEXT NOT NULL,
  attempt_type TEXT NOT NULL, -- 'request' or 'verify'
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

CREATE INDEX idx_rate_limits_email ON public.otp_rate_limits(email, created_at);

-- Create admin sessions table
CREATE TABLE public.admin_sessions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email TEXT NOT NULL,
  session_token TEXT NOT NULL UNIQUE,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  expires_at TIMESTAMP WITH TIME ZONE NOT NULL,
  is_valid BOOLEAN NOT NULL DEFAULT true
);

CREATE INDEX idx_admin_sessions_token ON public.admin_sessions(session_token);

-- Enable RLS
ALTER TABLE public.admin_otp ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.otp_rate_limits ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.admin_sessions ENABLE ROW LEVEL SECURITY;

-- Only allow service role access (edge functions)
CREATE POLICY "Service role only for admin_otp" ON public.admin_otp
  FOR ALL USING (false);

CREATE POLICY "Service role only for rate_limits" ON public.otp_rate_limits
  FOR ALL USING (false);

CREATE POLICY "Service role only for admin_sessions" ON public.admin_sessions
  FOR ALL USING (false);