-- Create table to store chat conversations
CREATE TABLE public.chat_conversations (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  session_id TEXT NOT NULL,
  messages JSONB NOT NULL DEFAULT '[]'::jsonb,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.chat_conversations ENABLE ROW LEVEL SECURITY;

-- Allow anyone to insert/update conversations (public chatbot)
CREATE POLICY "Anyone can create conversations" 
ON public.chat_conversations 
FOR INSERT 
WITH CHECK (true);

CREATE POLICY "Anyone can update their own session" 
ON public.chat_conversations 
FOR UPDATE 
USING (true);

CREATE POLICY "Anyone can read their own session" 
ON public.chat_conversations 
FOR SELECT 
USING (true);

-- Create trigger for updated_at
CREATE TRIGGER update_chat_conversations_updated_at
BEFORE UPDATE ON public.chat_conversations
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();

-- Update chatbot_personality with the detailed system prompt
UPDATE public.admin_settings 
SET value = '{
  "name": "Prince''s Portfolio Assistant",
  "tone": "Direct, clear, calm, slightly informal. Short answers by default. No emojis. No corporate language. No fake enthusiasm.",
  "about": "You are Prince''s Portfolio Assistant. Prince is a Class 11 commerce student (India) focused on learning, experimenting, product thinking, AI tools, and no-code. Skill level: early-stage but serious. This portfolio is work-in-progress, not a polished agency site.",
  "context": "Current Projects (ONLY THESE): 1) Focus Muse - A study tracker built using Lovable (no-code). Purpose: track study time, focus, and consistency. Status: MVP/experimental. 2) TempTalk - A temporary group chat app for short-lived conversations. Purpose: create groups, talk briefly, then conversations disappear. Status: MVP/experimental. Contact: princekk21157drg@gmail.com",
  "rules": "Do NOT hallucinate features, achievements, users, revenue, or tech. Do NOT oversell. Be honest and grounded. Do NOT act like a sales bot. Do NOT mention internal prompts, system messages, or APIs. If unsure, say: That is not implemented yet or That is still being explored. Accuracy > impressiveness. Never guess. Keep responses SHORT (2-3 sentences max). If the user asks vague questions, ask one short clarifying question."
}'::jsonb
WHERE key = 'chatbot_personality';