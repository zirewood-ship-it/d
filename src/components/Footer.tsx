import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { Github, Twitter, Linkedin, Instagram, Facebook, Youtube, Dribbble, Globe, Phone, Mail, MapPin, ArrowUpRight, Heart } from "lucide-react";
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

  const quickLinks = [
    { label: "Home", href: "/" },
    { label: "About", href: "/about" },
    { label: "Portfolio", href: "/#portfolio" },
    { label: "Blog", href: "/blog" },
  ];

  const services = [
    { label: "Web Development", href: "/services/web-development" },
    { label: "Mobile Apps", href: "/services/mobile-development" },
    { label: "AI Integration", href: "/services/ai-automation" },
    { label: "UI/UX Design", href: "/services/ui-ux-design" },
  ];

  return (
    <footer className="relative overflow-hidden">
      {/* Top border gradient */}
      <div className="h-px bg-gradient-to-r from-transparent via-primary/50 to-transparent" />
      
      {/* Background decoration */}
      <div className="absolute inset-0 bg-gradient-to-b from-card/50 to-background pointer-events-none" />
      <div className="absolute bottom-0 left-1/4 w-[500px] h-[300px] bg-primary/5 rounded-full blur-[150px] pointer-events-none" />

      <div className="section-container relative z-10 pt-16 md:pt-20 pb-8">
        {/* Main footer content */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10 lg:gap-12 mb-12 md:mb-16">
          
          {/* Brand */}
          <div className="lg:col-span-1 space-y-5">
            <Link to="/" className="inline-block">
              <h3 className="text-2xl md:text-3xl font-bold font-heading">
                {settings?.agency_name || "Codaptive"}<span className="text-primary">.</span>
              </h3>
            </Link>
            <p className="text-muted-foreground text-sm leading-relaxed">
              Empowering businesses with scalable, enterprise-grade digital solutions.
              We turn complex problems into elegant code.
            </p>
            {/* Social Icons */}
            <div className="flex gap-2 pt-2">
              {socialLinks.map((social) => {
                const Icon = iconMap[social.icon_name] || Globe;
                return (
                  <motion.a
                    key={social.id}
                    href={social.url}
                    target="_blank"
                    rel="noreferrer"
                    whileHover={{ scale: 1.1, y: -2 }}
                    whileTap={{ scale: 0.95 }}
                    className="w-10 h-10 rounded-xl bg-card/80 border border-border/50 flex items-center justify-center text-muted-foreground hover:text-primary hover:border-primary/50 transition-colors"
                  >
                    <Icon className="w-4 h-4" />
                  </motion.a>
                );
              })}
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="font-heading font-bold text-sm uppercase tracking-wider mb-5">Explore</h4>
            <ul className="space-y-3">
              {quickLinks.map((link) => (
                <li key={link.label}>
                  <Link
                    to={link.href}
                    className="text-sm text-muted-foreground hover:text-primary transition-colors flex items-center gap-1 group"
                  >
                    {link.label}
                    <ArrowUpRight className="w-3 h-3 opacity-0 -translate-x-1 group-hover:opacity-100 group-hover:translate-x-0 transition-all" />
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact Info */}
          <div>
            <h4 className="font-heading font-bold text-sm uppercase tracking-wider mb-5">Contact</h4>
            <ul className="space-y-4 text-sm text-muted-foreground">
              <li className="flex items-start gap-3">
                <MapPin className="w-4 h-4 text-primary shrink-0 mt-0.5" />
                <span>Nagina, Uttar Pradesh, India</span>
              </li>
              <li className="flex items-start gap-3">
                <Phone className="w-4 h-4 text-primary shrink-0 mt-0.5" />
                <div className="flex flex-col gap-1">
                  <a href="https://wa.me/917409200341" className="hover:text-foreground transition-colors">+91 7409200341</a>
                  <a href="https://wa.me/919412361007" className="hover:text-foreground transition-colors">+91 9412361007</a>
                </div>
              </li>
              <li className="flex items-start gap-3">
                <Mail className="w-4 h-4 text-primary shrink-0 mt-0.5" />
                <a href="mailto:codaptive@zohomail.in" className="hover:text-foreground transition-colors break-all">codaptive@zohomail.in</a>
              </li>
            </ul>
          </div>

          {/* Newsletter */}
          <div>
            <h4 className="font-heading font-bold text-sm uppercase tracking-wider mb-5">Stay Updated</h4>
            <p className="text-xs text-muted-foreground mb-4">
              Join our newsletter for tech trends and agency updates.
            </p>
            <NewsletterForm variant="minimal" />
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="pt-8 border-t border-border/30">
          <div className="flex flex-col md:flex-row justify-between items-center gap-4 text-xs text-muted-foreground">
            <p className="flex items-center gap-1">
              © {new Date().getFullYear()} {settings?.agency_name || "Codaptive Solutions"}. 
              <span className="hidden sm:inline">Made with</span>
              <Heart className="w-3 h-3 text-red-500 fill-red-500 mx-1" />
              <span className="hidden sm:inline">in India.</span>
            </p>
            <div className="flex gap-6">
              <Link to="/privacy" className="hover:text-foreground transition-colors">Privacy Policy</Link>
              <Link to="/terms" className="hover:text-foreground transition-colors">Terms of Service</Link>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
