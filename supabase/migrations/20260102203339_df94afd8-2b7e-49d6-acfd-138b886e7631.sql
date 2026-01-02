-- Add new columns to services table for enhanced service catalog
ALTER TABLE public.services 
ADD COLUMN IF NOT EXISTS features text[] DEFAULT '{}',
ADD COLUMN IF NOT EXISTS focus_text text;