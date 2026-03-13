DROP POLICY IF EXISTS "Public can read public admin settings" ON public.admin_settings;
CREATE POLICY "Public can read public admin settings"
ON public.admin_settings
FOR SELECT
USING (key = ANY (ARRAY['about_content', 'resume_content', 'connect_cta', 'hero_content']));