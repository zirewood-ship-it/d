import { useEffect, useState } from "react";
import { Github, Twitter, Linkedin, Instagram, Facebook, Youtube, Dribbble, Globe, Phone, Mail } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";

interface SocialLink {
  id: string;
  platform_name: string;
  url: string;
  icon_name: string;
  is_active: boolean;
}

const iconMap: Record<string, React.ElementType> = {
  Github,
  Linkedin,
  Twitter,
  Instagram,
  Facebook,
  Youtube,
  Dribbble,
  Globe,
};

const Footer = () => {
  const [socialLinks, setSocialLinks] = useState<SocialLink[]>([]);

  useEffect(() => {
    const fetchSocialLinks = async () => {
      const { data } = await supabase
        .from("social_links")
        .select("*")
        .eq("is_active", true)
        .order("created_at", { ascending: true });

      if (data) {
        setSocialLinks(data);
      }
    };

    fetchSocialLinks();
  }, []);

  // Fallback if no social links in DB
  const displayLinks =
    socialLinks.length > 0
      ? socialLinks
      : [
          { id: "1", platform_name: "GitHub", url: "#", icon_name: "Github", is_active: true },
          { id: "2", platform_name: "LinkedIn", url: "#", icon_name: "Linkedin", is_active: true },
          { id: "3", platform_name: "Twitter", url: "#", icon_name: "Twitter", is_active: true },
        ];

  return (
    <footer className="py-12 bg-background border-t border-border/20">
      <div className="container mx-auto px-6">
        <div className="flex flex-col md:flex-row items-center justify-between gap-6 mb-8">
          {/* Contact Info */}
          <div className="flex flex-col sm:flex-row items-center gap-4 text-sm">
            <a
              href="https://wa.me/917409200341"
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-2 text-muted-foreground hover:text-accent transition-colors"
            >
              <Phone className="w-4 h-4" />
              <span>+91 7409200341</span>
            </a>
            <span className="hidden sm:inline text-border">|</span>
            <a
              href="https://wa.me/919412361007"
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-2 text-muted-foreground hover:text-accent transition-colors"
            >
              <Phone className="w-4 h-4" />
              <span>+91 9412361007</span>
            </a>
            <span className="hidden sm:inline text-border">|</span>
            <a
              href="https://wa.me/917017320729"
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-2 text-muted-foreground hover:text-accent transition-colors"
            >
              <Phone className="w-4 h-4" />
              <span>+91 7017320729</span>
            </a>
            <span className="hidden sm:inline text-border">|</span>
            <a
              href="mailto:codaptive@zohomail.in"
              className="flex items-center gap-2 text-muted-foreground hover:text-primary transition-colors"
            >
              <Mail className="w-4 h-4" />
              <span>codaptive@zohomail.in</span>
            </a>
          </div>

          {/* Copyright */}
          <p className="text-muted-foreground text-sm font-mono order-3 md:order-2">
            © 2026 Codaptive. All Systems Nominal.
          </p>

          {/* Social links */}
          <div className="flex items-center gap-4 order-2 md:order-3">
            {displayLinks.map((social) => {
              const Icon = iconMap[social.icon_name] || Globe;
              return (
                <a
                  key={social.id}
                  href={social.url}
                  aria-label={social.platform_name}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-muted-foreground hover:text-primary transition-colors duration-200"
                >
                  <Icon className="w-5 h-5" />
                </a>
              );
            })}
          </div>
        </div>

        {/* Legal Links */}
        <div className="flex items-center justify-center gap-6 text-sm text-muted-foreground">
          <a href="/privacy" className="hover:text-primary transition-colors">
            Privacy Policy
          </a>
          <span>|</span>
          <a href="/terms" className="hover:text-primary transition-colors">
            Terms of Service
          </a>
          <span>|</span>
          <a href="/blog" className="hover:text-primary transition-colors">
            Blog
          </a>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
