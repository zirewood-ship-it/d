-- Create or update services table to ensure all columns exist
ALTER TABLE public.services 
ADD COLUMN IF NOT EXISTS slug TEXT UNIQUE,
ADD COLUMN IF NOT EXISTS short_description TEXT,
ADD COLUMN IF NOT EXISTS features TEXT[] DEFAULT '{}';

-- Create agency_settings table (singleton - only 1 row)
CREATE TABLE IF NOT EXISTS public.agency_settings (
    id INTEGER PRIMARY KEY DEFAULT 1,
    agency_name TEXT NOT NULL DEFAULT 'Codaptive Solutions',
    logo_url TEXT,
    contact_email TEXT,
    phone_number TEXT,
    address TEXT,
    social_links JSONB DEFAULT '{"linkedin": "", "twitter": "", "instagram": ""}'::jsonb,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
    CONSTRAINT only_one_row CHECK (id = 1)
);

-- Enable RLS on agency_settings
ALTER TABLE public.agency_settings ENABLE ROW LEVEL SECURITY;

-- Drop existing policies if they exist
DROP POLICY IF EXISTS "Anyone can view agency settings" ON public.agency_settings;
DROP POLICY IF EXISTS "Admins can update agency settings" ON public.agency_settings;

-- RLS Policies for agency_settings (public read, admin write)
CREATE POLICY "Anyone can view agency settings"
ON public.agency_settings FOR SELECT
USING (true);

CREATE POLICY "Admins can update agency settings"
ON public.agency_settings FOR UPDATE
USING (has_role(auth.uid(), 'admin'::app_role));

-- Insert default row if it doesn't exist
INSERT INTO public.agency_settings (id, agency_name, logo_url, contact_email, phone_number, address, social_links)
VALUES (
    1,
    'Codaptive Solutions',
    NULL,
    'contact@codaptive.dev',
    '+1-800-CODAPTIVE',
    '123 Tech Street, San Francisco, CA 94102',
    '{"linkedin": "https://linkedin.com/company/codaptive", "twitter": "https://twitter.com/codaptive", "instagram": "https://instagram.com/codaptive"}'::jsonb
)
ON CONFLICT (id) DO NOTHING;

-- Drop existing delete policy if it exists
DROP POLICY IF EXISTS "Admins can delete services" ON public.services;

-- Create delete policy for services
CREATE POLICY "Admins can delete services"
ON public.services FOR DELETE
USING (has_role(auth.uid(), 'admin'::app_role));
