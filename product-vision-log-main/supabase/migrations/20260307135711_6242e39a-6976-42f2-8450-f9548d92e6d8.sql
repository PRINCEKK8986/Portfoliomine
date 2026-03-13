-- Fix: prevent NULL user_id conversations from being readable by non-admins
DROP POLICY IF EXISTS "Users can read own conversations" ON public.chat_conversations;
CREATE POLICY "Users can read own conversations"
ON public.chat_conversations
FOR SELECT
USING (
  (user_id IS NOT NULL AND auth.uid() = user_id)
  OR has_role(auth.uid(), 'admin'::app_role)
);