import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { motion, useMotionValue, useSpring } from "framer-motion";
import { Github, Twitter, Linkedin, Instagram, Facebook, Youtube, Dribbble, Globe, Phone, Mail, MapPin, ArrowUpRight, Heart, Sparkles, Send } from "lucide-react";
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
  const [hoveredLink, setHoveredLink] = useState<string | null>(null);
  const { settings } = useAgencySettings();
  
  // Mouse follower for footer
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);
  const springX = useSpring(mouseX, { stiffness: 50, damping: 20 });
  const springY = useSpring(mouseY, { stiffness: 50, damping: 20 });

  const handleMouseMove = (e: React.MouseEvent) => {
    const rect = e.currentTarget.getBoundingClientRect();
    mouseX.set(e.clientX - rect.left);
    mouseY.set(e.clientY - rect.top);
  };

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

  const _services = [
    { label: "Web Development", href: "/services/web-development" },
    { label: "Mobile Apps", href: "/services/mobile-development" },
    { label: "AI Integration", href: "/services/ai-automation" },
    { label: "UI/UX Design", href: "/services/ui-ux-design" },
  ];

  return (
    <footer 
      className="relative overflow-hidden"
      onMouseMove={handleMouseMove}
    >
      {/* Animated top border */}
      <motion.div 
        className="h-px bg-gradient-to-r from-transparent via-primary/50 to-transparent"
        animate={{
          backgroundPosition: ["0% 50%", "100% 50%", "0% 50%"],
        }}
        transition={{ duration: 5, repeat: Infinity }}
      />
      
      {/* Background effects */}
      <div className="absolute inset-0">
        <div className="absolute inset-0 bg-gradient-to-b from-card/50 to-background" />
        
        {/* Animated glow that follows mouse */}
        <motion.div
          className="absolute w-[400px] h-[400px] rounded-full bg-primary/10 blur-[150px] pointer-events-none"
          style={{
            x: springX,
            y: springY,
            translateX: "-50%",
            translateY: "-50%",
          }}
        />
        
        {/* Static orbs */}
        <motion.div
          className="absolute bottom-0 left-1/4 w-[500px] h-[300px] bg-primary/5 rounded-full blur-[150px]"
          animate={{
            x: [0, 30, 0],
            scale: [1, 1.1, 1],
          }}
          transition={{ duration: 12, repeat: Infinity }}
        />
        <motion.div
          className="absolute top-0 right-1/4 w-[400px] h-[200px] bg-accent/5 rounded-full blur-[120px]"
          animate={{
            x: [0, -20, 0],
            scale: [1.1, 1, 1.1],
          }}
          transition={{ duration: 10, repeat: Infinity }}
        />
        
        {/* Floating particles */}
        {[...Array(12)].map((_, i) => (
          <motion.div
            key={i}
            className="absolute w-1 h-1 bg-primary/30 rounded-full"
            style={{
              left: `${8 + i * 8}%`,
              top: `${20 + (i % 3) * 25}%`,
            }}
            animate={{
              y: [0, -20, 0],
              opacity: [0.3, 0.8, 0.3],
            }}
            transition={{
              duration: 4 + i * 0.3,
              repeat: Infinity,
              delay: i * 0.2,
            }}
          />
        ))}
      </div>

      <div className="section-container relative z-10 pt-16 md:pt-24 pb-8">
        {/* Main footer content */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10 lg:gap-12 mb-14 md:mb-20">
          
          {/* Brand with enhanced styling */}
          <div className="lg:col-span-1 space-y-6">
            <Link to="/" className="inline-block group">
              <motion.h3 
                className="text-2xl md:text-3xl font-bold font-heading"
                whileHover={{ x: 5 }}
              >
                {settings?.agency_name || "Codaptive"}
                <motion.span 
                  className="text-primary"
                  animate={{ 
                    scale: [1, 1.2, 1],
                  }}
                  transition={{ duration: 2, repeat: Infinity }}
                >
                  .
                </motion.span>
              </motion.h3>
            </Link>
            <p className="text-muted-foreground text-sm leading-relaxed">
              Empowering businesses with scalable, enterprise-grade digital solutions.
              We turn complex problems into elegant code.
            </p>
            
            {/* Enhanced Social Icons */}
            <div className="flex gap-3 pt-2">
              {socialLinks.map((social, index) => {
                const Icon = iconMap[social.icon_name] || Globe;
                return (
                  <motion.a
                    key={social.id}
                    href={social.url}
                    target="_blank"
                    rel="noreferrer"
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.1 }}
                    whileHover={{ 
                      scale: 1.15, 
                      y: -5,
                      boxShadow: "0 10px 30px hsl(var(--primary) / 0.3)",
                    }}
                    whileTap={{ scale: 0.95 }}
                    className="w-11 h-11 rounded-xl bg-card/80 backdrop-blur-sm border border-border/50 flex items-center justify-center text-muted-foreground hover:text-primary hover:border-primary/50 transition-colors"
                  >
                    <Icon className="w-4 h-4" />
                  </motion.a>
                );
              })}
            </div>
          </div>

          {/* Quick Links with hover effects */}
          <div>
            <motion.h4 
              className="font-heading font-bold text-sm uppercase tracking-wider mb-6 flex items-center gap-2"
              initial={{ opacity: 0 }}
              whileInView={{ opacity: 1 }}
              viewport={{ once: true }}
            >
              <Sparkles className="w-4 h-4 text-primary" />
              Explore
            </motion.h4>
            <ul className="space-y-4">
              {quickLinks.map((link, index) => (
                <motion.li 
                  key={link.label}
                  initial={{ opacity: 0, x: -20 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: index * 0.1 }}
                >
                  <Link
                    to={link.href}
                    onMouseEnter={() => setHoveredLink(link.label)}
                    onMouseLeave={() => setHoveredLink(null)}
                    className="text-sm text-muted-foreground hover:text-primary transition-all duration-300 flex items-center gap-2 group"
                  >
                    <motion.span
                      animate={{ x: hoveredLink === link.label ? 5 : 0 }}
                      transition={{ duration: 0.2 }}
                    >
                      {link.label}
                    </motion.span>
                    <motion.div
                      initial={{ opacity: 0, x: -5 }}
                      animate={{ 
                        opacity: hoveredLink === link.label ? 1 : 0, 
                        x: hoveredLink === link.label ? 0 : -5 
                      }}
                      transition={{ duration: 0.2 }}
                    >
                      <ArrowUpRight className="w-3 h-3" />
                    </motion.div>
                  </Link>
                </motion.li>
              ))}
            </ul>
          </div>

          {/* Contact Info with icons */}
          <div>
            <motion.h4 
              className="font-heading font-bold text-sm uppercase tracking-wider mb-6 flex items-center gap-2"
              initial={{ opacity: 0 }}
              whileInView={{ opacity: 1 }}
              viewport={{ once: true }}
            >
              <Mail className="w-4 h-4 text-accent" />
              Contact
            </motion.h4>
            <ul className="space-y-5 text-sm text-muted-foreground">
              <motion.li 
                className="flex items-start gap-4"
                initial={{ opacity: 0, x: -20 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                whileHover={{ x: 3 }}
              >
                <div className="w-9 h-9 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
                  <MapPin className="w-4 h-4 text-primary" />
                </div>
                <span className="mt-1.5">Nagina, Uttar Pradesh, India</span>
              </motion.li>
              <motion.li 
                className="flex items-start gap-4"
                initial={{ opacity: 0, x: -20 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                transition={{ delay: 0.1 }}
                whileHover={{ x: 3 }}
              >
                <div className="w-9 h-9 rounded-lg bg-accent/10 flex items-center justify-center shrink-0">
                  <Phone className="w-4 h-4 text-accent" />
                </div>
                <div className="flex flex-col gap-1.5 mt-1.5">
                  <a href="https://wa.me/917409200341" className="hover:text-foreground transition-colors">+91 7409200341</a>
                  <a href="https://wa.me/919412361007" className="hover:text-foreground transition-colors">+91 9412361007</a>
                </div>
              </motion.li>
              <motion.li 
                className="flex items-start gap-4"
                initial={{ opacity: 0, x: -20 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                transition={{ delay: 0.2 }}
                whileHover={{ x: 3 }}
              >
                <div className="w-9 h-9 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
                  <Mail className="w-4 h-4 text-primary" />
                </div>
                <a href="mailto:codaptive@zohomail.in" className="hover:text-foreground transition-colors break-all mt-1.5">codaptive@zohomail.in</a>
              </motion.li>
            </ul>
          </div>

          {/* Newsletter with enhanced styling */}
          <div>
            <motion.h4 
              className="font-heading font-bold text-sm uppercase tracking-wider mb-6 flex items-center gap-2"
              initial={{ opacity: 0 }}
              whileInView={{ opacity: 1 }}
              viewport={{ once: true }}
            >
              <Send className="w-4 h-4 text-primary" />
              Stay Updated
            </motion.h4>
            <motion.p 
              className="text-xs text-muted-foreground mb-5"
              initial={{ opacity: 0 }}
              whileInView={{ opacity: 1 }}
              viewport={{ once: true }}
            >
              Join our newsletter for tech trends and agency updates.
            </motion.p>
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
            >
              <NewsletterForm variant="minimal" />
            </motion.div>
          </div>
        </div>

        {/* Enhanced Bottom Bar */}
        <motion.div 
          className="pt-8 border-t border-border/30"
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
        >
          <div className="flex flex-col md:flex-row justify-between items-center gap-4 text-xs text-muted-foreground">
            <motion.p 
              className="flex items-center gap-1"
              whileHover={{ scale: 1.02 }}
            >
              © {new Date().getFullYear()} {settings?.agency_name || "Codaptive Solutions"}. 
              <span className="hidden sm:inline">Made with</span>
              <motion.span
                animate={{ 
                  scale: [1, 1.2, 1],
                }}
                transition={{ duration: 1.5, repeat: Infinity }}
              >
                <Heart className="w-3.5 h-3.5 text-red-500 fill-red-500 mx-1" />
              </motion.span>
              <span className="hidden sm:inline">in India.</span>
            </motion.p>
            <div className="flex gap-6">
              {[
                { to: "/privacy", label: "Privacy Policy" },
                { to: "/terms", label: "Terms of Service" },
              ].map((link) => (
                <Link 
                  key={link.to}
                  to={link.to} 
                  className="hover:text-foreground transition-colors relative group"
                >
                  {link.label}
                  <motion.span
                    className="absolute -bottom-0.5 left-0 right-0 h-px bg-primary"
                    initial={{ scaleX: 0 }}
                    whileHover={{ scaleX: 1 }}
                    transition={{ duration: 0.2 }}
                  />
                </Link>
              ))}
            </div>
          </div>
        </motion.div>
      </div>
    </footer>
  );
};

export default Footer;