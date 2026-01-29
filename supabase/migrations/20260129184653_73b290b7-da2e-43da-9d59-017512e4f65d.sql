-- 1. Create agency_settings table (single row for agency info)
CREATE TABLE public.agency_settings (
  id SERIAL PRIMARY KEY,
  agency_name TEXT NOT NULL DEFAULT 'Codaptive Solutions',
  logo_url TEXT,
  contact_email TEXT,
  phone_number TEXT,
  address TEXT,
  social_links JSONB DEFAULT '{}',
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

ALTER TABLE public.agency_settings ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view agency settings" ON public.agency_settings FOR SELECT USING (true);
CREATE POLICY "Admins can update agency settings" ON public.agency_settings FOR UPDATE USING (has_role(auth.uid(), 'admin'));
CREATE POLICY "Admins can insert agency settings" ON public.agency_settings FOR INSERT WITH CHECK (has_role(auth.uid(), 'admin'));

-- Insert default row
INSERT INTO public.agency_settings (agency_name, contact_email) VALUES ('Codaptive Solutions', 'hello@codaptive.online');

-- 2. Create site_settings table (key-value store)
CREATE TABLE public.site_settings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  key TEXT UNIQUE NOT NULL,
  value TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

ALTER TABLE public.site_settings ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view site settings" ON public.site_settings FOR SELECT USING (true);
CREATE POLICY "Admins can manage site settings" ON public.site_settings FOR ALL USING (has_role(auth.uid(), 'admin'));

-- 3. Create page_seo table
CREATE TABLE public.page_seo (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  route TEXT UNIQUE NOT NULL,
  page_name TEXT NOT NULL,
  title TEXT NOT NULL,
  meta_description TEXT,
  keywords TEXT[],
  og_image TEXT,
  og_image_alt TEXT,
  canonical TEXT,
  author TEXT DEFAULT 'Codaptive Team',
  robots_meta TEXT DEFAULT 'index, follow',
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

ALTER TABLE public.page_seo ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view page seo" ON public.page_seo FOR SELECT USING (true);
CREATE POLICY "Admins can manage page seo" ON public.page_seo FOR ALL USING (has_role(auth.uid(), 'admin'));

-- 4. Create site_scripts table
CREATE TABLE public.site_scripts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  script_content TEXT NOT NULL,
  location TEXT NOT NULL DEFAULT 'head',
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

ALTER TABLE public.site_scripts ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view active scripts" ON public.site_scripts FOR SELECT USING (is_active = true);
CREATE POLICY "Admins can view all scripts" ON public.site_scripts FOR SELECT USING (has_role(auth.uid(), 'admin'));
CREATE POLICY "Admins can manage scripts" ON public.site_scripts FOR ALL USING (has_role(auth.uid(), 'admin'));

-- 5. Create subscribers table
CREATE TABLE public.subscribers (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email TEXT UNIQUE NOT NULL,
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

ALTER TABLE public.subscribers ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can subscribe" ON public.subscribers FOR INSERT WITH CHECK (true);
CREATE POLICY "Admins can view subscribers" ON public.subscribers FOR SELECT USING (has_role(auth.uid(), 'admin'));
CREATE POLICY "Admins can manage subscribers" ON public.subscribers FOR ALL USING (has_role(auth.uid(), 'admin'));

-- 6. Create faqs table
CREATE TABLE public.faqs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  question TEXT NOT NULL,
  answer TEXT NOT NULL,
  category TEXT,
  sort_order INTEGER DEFAULT 0,
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

ALTER TABLE public.faqs ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view active faqs" ON public.faqs FOR SELECT USING (is_active = true);
CREATE POLICY "Admins can view all faqs" ON public.faqs FOR SELECT USING (has_role(auth.uid(), 'admin'));
CREATE POLICY "Admins can manage faqs" ON public.faqs FOR ALL USING (has_role(auth.uid(), 'admin'));

-- 7. Create topic_queue table (for auto-blogger)
CREATE TABLE public.topic_queue (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  keyword TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'pending',
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

ALTER TABLE public.topic_queue ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Admins can manage topic queue" ON public.topic_queue FOR ALL USING (has_role(auth.uid(), 'admin'));

-- Add updated_at triggers
CREATE TRIGGER update_agency_settings_updated_at BEFORE UPDATE ON public.agency_settings FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
CREATE TRIGGER update_site_settings_updated_at BEFORE UPDATE ON public.site_settings FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
CREATE TRIGGER update_page_seo_updated_at BEFORE UPDATE ON public.page_seo FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
CREATE TRIGGER update_site_scripts_updated_at BEFORE UPDATE ON public.site_scripts FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
CREATE TRIGGER update_faqs_updated_at BEFORE UPDATE ON public.faqs FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
CREATE TRIGGER update_topic_queue_updated_at BEFORE UPDATE ON public.topic_queue FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();