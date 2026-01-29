import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Github, Twitter, Linkedin, Instagram, Facebook, Youtube, Dribbble, Globe, Phone, Mail, MapPin } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useAgencySettings } from "@/hooks/useAgencySettings";
import NewsletterForm from "@/components/NewsletterForm";

interface SocialLink {
  id: string;
  platform_name: string;
  url: string;
  icon_name: string;
  is_active: boolean;
}

const iconMap: Record<string, React.ElementType> = {
  Github, Linkedin, Twitter, Instagram, Facebook, Youtube, Dribbble, Globe,
};

const Footer = () => {
  const [socialLinks, setSocialLinks] = useState<SocialLink[]>([]);
  const { settings } = useAgencySettings();

  useEffect(() => {
    const fetchSocialLinks = async () => {
      const { data } = await supabase
        .from("social_links")
        .select("*")
        .eq("is_active", true)
        .order("created_at", { ascending: true });
      if (data) setSocialLinks(data);
    };
    fetchSocialLinks();
  }, []);

  return (
    <footer className="bg-card border-t pt-16 pb-8 mt-20">
      <div className="container mx-auto px-6">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12 mb-16">
          
          {/* 1. Brand & Description */}
          <div className="space-y-4">
            <h3 className="text-2xl font-bold font-heading">
              {settings?.agency_name || "Codaptive"}<span className="text-primary">.</span>
            </h3>
            <p className="text-muted-foreground leading-relaxed text-sm">
              Empowering businesses with scalable, enterprise-grade software solutions. 
              We turn complex problems into elegant code.
            </p>
            {/* Social Icons (Dynamic) */}
            <div className="flex gap-4 pt-2">
              {socialLinks.map((social) => {
                const Icon = iconMap[social.icon_name] || Globe;
                return (
                  <a
                    key={social.id}
                    href={social.url}
                    target="_blank"
                    rel="noreferrer"
                    className="p-2 bg-background border rounded-lg hover:border-primary hover:text-primary transition-all"
                  >
                    <Icon className="w-4 h-4" />
                  </a>
                );
              })}
            </div>
          </div>

          {/* 2. Quick Links */}
          <div>
            <h4 className="font-bold mb-6">Explore</h4>
            <ul className="space-y-3 text-sm text-muted-foreground">
              <li><Link to="/" className="hover:text-primary transition-colors">Home</Link></li>
              <li><Link to="/about" className="hover:text-primary transition-colors">About Agency</Link></li>
              <li><Link to="/#portfolio" className="hover:text-primary transition-colors">Our Work</Link></li>
              <li><Link to="/blog" className="hover:text-primary transition-colors">Latest Insights</Link></li>
            </ul>
          </div>

          {/* 3. Contact Info (Your Data) */}
          <div>
            <h4 className="font-bold mb-6">Contact</h4>
            <ul className="space-y-4 text-sm text-muted-foreground">
              <li className="flex items-start gap-3">
                <MapPin className="w-5 h-5 text-primary shrink-0" />
                <span>Nagina, Uttar Pradesh, India</span>
              </li>
              <li className="flex items-center gap-3">
                <Phone className="w-5 h-5 text-primary shrink-0" />
                <div className="flex flex-col">
                  <a href="https://wa.me/917409200341" className="hover:text-foreground">+91 7409200341</a>
                  <a href="https://wa.me/919412361007" className="hover:text-foreground">+91 9412361007</a>
                </div>
              </li>
              <li className="flex items-center gap-3">
                <Mail className="w-5 h-5 text-primary shrink-0" />
                <a href="mailto:codaptive@zohomail.in" className="hover:text-foreground">codaptive@zohomail.in</a>
              </li>
            </ul>
          </div>

          {/* 4. Newsletter (Your Component) */}
          <div>
            <h4 className="font-bold mb-6">Stay Updated</h4>
            <p className="text-xs text-muted-foreground mb-4">
              Join our newsletter for tech trends and agency updates.
            </p>
            <NewsletterForm variant="minimal" />
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="border-t pt-8 flex flex-col md:flex-row justify-between items-center text-xs text-muted-foreground">
          <p>© {new Date().getFullYear()} {settings?.agency_name || "Codaptive Solutions"}. All rights reserved.</p>
          <div className="flex gap-6 mt-4 md:mt-0">
            <Link to="/privacy" className="hover:text-foreground">Privacy Policy</Link>
            <Link to="/terms" className="hover:text-foreground">Terms of Service</Link>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;