-- Create page_seo table for managing SEO metadata across all pages
CREATE TABLE IF NOT EXISTS public.page_seo (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  route TEXT NOT NULL UNIQUE,
  page_name TEXT NOT NULL,
  title TEXT NOT NULL,
  meta_description TEXT,
  keywords TEXT[] DEFAULT '{}',
  og_image TEXT,
  og_image_alt TEXT,
  canonical TEXT,
  author TEXT,
  robots_meta TEXT DEFAULT 'index, follow',
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS on page_seo (if not already enabled)
ALTER TABLE public.page_seo ENABLE ROW LEVEL SECURITY;

-- Drop existing policies if they exist (manual cleanup needed if migrating)
-- Anyone can view page SEO data
DO $$ 
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies 
    WHERE tablename = 'page_seo' AND policyname = 'Anyone can view page SEO'
  ) THEN
    CREATE POLICY "Anyone can view page SEO"
    ON public.page_seo
    FOR SELECT
    USING (true);
  END IF;
END $$;

-- Admins can insert page SEO
DO $$ 
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies 
    WHERE tablename = 'page_seo' AND policyname = 'Admins can insert page SEO'
  ) THEN
    CREATE POLICY "Admins can insert page SEO"
    ON public.page_seo
    FOR INSERT
    WITH CHECK (has_role(auth.uid(), 'admin'::app_role));
  END IF;
END $$;

-- Admins can update page SEO
DO $$ 
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies 
    WHERE tablename = 'page_seo' AND policyname = 'Admins can update page SEO'
  ) THEN
    CREATE POLICY "Admins can update page SEO"
    ON public.page_seo
    FOR UPDATE
    USING (has_role(auth.uid(), 'admin'::app_role));
  END IF;
END $$;

-- Admins can delete page SEO
DO $$ 
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies 
    WHERE tablename = 'page_seo' AND policyname = 'Admins can delete page SEO'
  ) THEN
    CREATE POLICY "Admins can delete page SEO"
    ON public.page_seo
    FOR DELETE
    USING (has_role(auth.uid(), 'admin'::app_role));
  END IF;
END $$;

-- Trigger for updated_at (if not already created)
-- This will be created by the table creation if it doesn't exist

-- Note: Seed data is managed through application seeding, not migrations
