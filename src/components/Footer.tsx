import { useEffect, useState } from "react";
import { Github, Twitter, Linkedin, Instagram, Facebook, Youtube, Dribbble, Globe } from "lucide-react";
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
  const displayLinks = socialLinks.length > 0 
    ? socialLinks 
    : [
        { id: "1", platform_name: "GitHub", url: "#", icon_name: "Github", is_active: true },
        { id: "2", platform_name: "LinkedIn", url: "#", icon_name: "Linkedin", is_active: true },
        { id: "3", platform_name: "Twitter", url: "#", icon_name: "Twitter", is_active: true },
      ];

  return (
    <footer className="py-8 bg-background border-t border-border/20">
      <div className="container mx-auto px-6">
        <div className="flex flex-col md:flex-row items-center justify-between gap-4">
          {/* Copyright */}
          <p className="text-muted-foreground text-sm font-mono">
            © 2026 Codaptive. All Systems Nominal.
          </p>

          {/* Social links */}
          <div className="flex items-center gap-4">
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
      </div>
    </footer>
  );
};

export default Footer;
