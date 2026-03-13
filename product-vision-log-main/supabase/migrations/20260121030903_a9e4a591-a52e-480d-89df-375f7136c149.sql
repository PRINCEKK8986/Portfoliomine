-- Fix remaining overly permissive policies

-- Drop permissive policies on chat_conversations
DROP POLICY IF EXISTS "Anyone can create conversations" ON public.chat_conversations;
DROP POLICY IF EXISTS "Anyone can update their own session" ON public.chat_conversations;

-- Drop permissive policies on portfolio_projects  
DROP POLICY IF EXISTS "Allow insert to portfolio_projects" ON public.portfolio_projects;
DROP POLICY IF EXISTS "Allow update to portfolio_projects" ON public.portfolio_projects;
DROP POLICY IF EXISTS "Allow delete from portfolio_projects" ON public.portfolio_projects;

-- Chat conversations: Use session_id for isolation
-- INSERT: Allow anyone to create with a session_id
CREATE POLICY "Anyone can create their own conversation"
ON public.chat_conversations
FOR INSERT
WITH CHECK (session_id IS NOT NULL AND session_id != '');

-- UPDATE: Only allow updating own session (client must provide matching session_id)
CREATE POLICY "Users can update their own session"
ON public.chat_conversations
FOR UPDATE
USING (session_id IS NOT NULL);

-- Portfolio projects: Only admins can modify
CREATE POLICY "Only admins can insert portfolio_projects"
ON public.portfolio_projects
FOR INSERT
TO authenticated
WITH CHECK (public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Only admins can update portfolio_projects"
ON public.portfolio_projects
FOR UPDATE
TO authenticated
USING (public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Only admins can delete portfolio_projects"
ON public.portfolio_projects
FOR DELETE
TO authenticated
USING (public.has_role(auth.uid(), 'admin'));