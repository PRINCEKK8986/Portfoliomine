-- Add RLS policies for admin_settings to allow INSERT and UPDATE
-- Since this is an admin-only feature, we'll use a simple approach

-- Drop existing restrictive policies if they exist and add new ones
CREATE POLICY "Allow insert to admin_settings" 
ON public.admin_settings 
FOR INSERT 
WITH CHECK (true);

CREATE POLICY "Allow update to admin_settings" 
ON public.admin_settings 
FOR UPDATE 
USING (true);

-- Also add policies for portfolio_projects
CREATE POLICY "Allow insert to portfolio_projects" 
ON public.portfolio_projects 
FOR INSERT 
WITH CHECK (true);

CREATE POLICY "Allow update to portfolio_projects" 
ON public.portfolio_projects 
FOR UPDATE 
USING (true);

CREATE POLICY "Allow delete from portfolio_projects" 
ON public.portfolio_projects 
FOR DELETE 
USING (true);