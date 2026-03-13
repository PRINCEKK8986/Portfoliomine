-- Create admin settings table for chatbot personality and portfolio content
CREATE TABLE public.admin_settings (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  key TEXT NOT NULL UNIQUE,
  value JSONB NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create projects table for dynamic project management
CREATE TABLE public.portfolio_projects (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  description TEXT NOT NULL,
  purpose TEXT[] NOT NULL DEFAULT '{}',
  tech_stack TEXT[] NOT NULL DEFAULT '{}',
  live_url TEXT NOT NULL,
  featured BOOLEAN DEFAULT false,
  sort_order INTEGER DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS on both tables
ALTER TABLE public.admin_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.portfolio_projects ENABLE ROW LEVEL SECURITY;

-- Public read access for admin_settings (for chatbot personality)
CREATE POLICY "Anyone can read admin settings" 
ON public.admin_settings 
FOR SELECT 
USING (true);

-- Public read access for portfolio projects
CREATE POLICY "Anyone can read portfolio projects" 
ON public.portfolio_projects 
FOR SELECT 
USING (true);

-- Insert default chatbot personality
INSERT INTO public.admin_settings (key, value) VALUES 
('chatbot_personality', '{
  "name": "Prince''s AI Assistant",
  "tone": "Casual confidence, slightly Gen-Z, smart, direct, slightly sarcastic. Helpful but not salesy.",
  "about": "You represent Prince, a Class 11 commerce student who builds products. You sound like him - no corporate language, no emoji spam, short replies.",
  "context": "Prince builds study tools and utility apps. He is interested in business, systems, and creating useful things. Contact: princekk21157drg@gmail.com",
  "rules": "No images. Text-only. Be witty. Keep responses brief. If asked about work, mention Focus Muse and TempTalk."
}'),
('about_content', '{
  "headline": "Builder. Thinker. Student.",
  "intro": "I''m Prince — a Class 11 commerce student who builds products instead of just studying about them.",
  "what_i_build": "Study tools, utility apps, and systems that solve real problems. No fluff.",
  "why_i_build": "Because talking about ideas is easy. Shipping them is harder. I prefer the harder part.",
  "whats_next": "Currently exploring product design, no-code tools, and how businesses actually work."
}'),
('resume_content', '{
  "summary": "Class 11 commerce student with a builder mindset. I learn by doing — creating products, breaking things, and figuring out how systems work.",
  "skills": {
    "Building": ["Product Design", "No-Code Tools", "Web Development", "Lovable"],
    "Thinking": ["Systems Design", "Problem Solving", "Business Strategy"],
    "Learning": ["Commerce", "Economics", "Digital Marketing"]
  },
  "focus": "Currently focused on building useful products while studying commerce. Learning how business, design, and tech intersect."
}');

-- Insert default projects
INSERT INTO public.portfolio_projects (name, description, purpose, tech_stack, live_url, featured, sort_order) VALUES
('Focus Muse', 'A study-tracking web app focused on discipline and focus. Built using Lovable vibe-coding. Product structure and idea designed by me.', ARRAY['Track study sessions', 'Improve focus consistency', 'Simple, distraction-free UI'], ARRAY['React', 'TypeScript', 'Lovable'], 'https://focus-muse-27422.lovable.app/', true, 1),
('TempTalk', 'A temporary group chat app for quick conversations without permanence. Focused on simplicity and short-term interaction.', ARRAY['Create instant groups', 'Talk temporarily', 'No long-term data storage'], ARRAY['React', 'Real-time', 'Lovable'], 'https://temp-talk-spark.lovable.app/', true, 2);

-- Create function to update timestamps
CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SET search_path = public;

-- Create triggers for automatic timestamp updates
CREATE TRIGGER update_admin_settings_updated_at
BEFORE UPDATE ON public.admin_settings
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_portfolio_projects_updated_at
BEFORE UPDATE ON public.portfolio_projects
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();