import { useState, useEffect } from "react";
import { Menu, X, Phone, Mail, ChevronRight, Sparkles } from "lucide-react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { motion, AnimatePresence, useScroll, useTransform } from "framer-motion";
import ThemeToggle from "./ThemeToggle";
import NetworkStatusIndicator from "./NetworkStatusIndicator";
import { useAgencySettings } from "@/hooks/useAgencySettings";
import { Button } from "@/components/ui/button";
import logoDark from "@/assets/logo-dark.png";
import logoLight from "@/assets/logo-light.png";

const Navbar = () => {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [hoveredLink, setHoveredLink] = useState<string | null>(null);
  const navigate = useNavigate();
  const location = useLocation();
  const { settings } = useAgencySettings();
  
  const { scrollY } = useScroll();
  const _navOpacity = useTransform(scrollY, [0, 100], [0.6, 0.95]);

  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 20);
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => {
    document.body.style.overflow = isMobileMenuOpen ? "hidden" : "";
    return () => { document.body.style.overflow = ""; };
  }, [isMobileMenuOpen]);

  const navLinks = [
    { name: "Home", href: "/", isRoute: true },
    { name: "Services", href: "/#services", isRoute: false },
    { name: "Work", href: "/#portfolio", isRoute: false },
    { name: "Blog", href: "/blog", isRoute: true },
  ];

  const handleNavClick = (link: { name: string; href: string; isRoute: boolean }) => {
    setIsMobileMenuOpen(false);
    if (link.isRoute) {
      navigate(link.href);
    } else {
      const [, hash] = link.href.split("#");
      if (location.pathname !== "/") {
        navigate("/", { state: { scrollTo: hash } });
      } else {
        document.getElementById(hash)?.scrollIntoView({ behavior: "smooth" });
      }
    }
  };

  return (
    <motion.nav
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-500 ${
        isScrolled 
          ? "border-b border-border/30 py-2 sm:py-3" 
          : "border-b border-transparent py-3 sm:py-4 md:py-5"
      }`}
      style={{
        backgroundColor: isScrolled ? `hsl(var(--background) / 0.85)` : "transparent",
        backdropFilter: isScrolled ? `blur(20px) saturate(180%)` : "none",
      }}
    >
      {/* Animated top border */}
      <motion.div
        className="absolute top-0 left-0 right-0 h-px"
        style={{
          background: isScrolled 
            ? "linear-gradient(90deg, transparent, hsl(var(--primary) / 0.3), transparent)"
            : "transparent",
        }}
        initial={{ scaleX: 0 }}
        animate={{ scaleX: isScrolled ? 1 : 0 }}
        transition={{ duration: 0.5 }}
      />
      
      <div className="section-container flex items-center justify-between">
        {/* Logo with hover effect */}
        <Link to="/" className="flex items-center gap-1.5 sm:gap-2 z-50 group" aria-label="Home">
          <motion.div
            whileHover={{ scale: 1.05, rotate: [0, -2, 2, 0] }}
            transition={{ duration: 0.3 }}
          >
            <img
              src={settings?.logo_url || logoDark}
              alt="Logo"
              className="h-8 sm:h-9 md:h-10 w-auto dark:block hidden object-contain"
            />
            <img
              src={settings?.logo_url || logoLight}
              alt="Logo"
              className="h-8 sm:h-9 md:h-10 w-auto dark:hidden block object-contain"
            />
          </motion.div>
          <motion.span 
            className="font-heading font-bold text-lg sm:text-xl tracking-tight hidden sm:block"
            whileHover={{ x: 2 }}
          >
            {settings?.agency_name || "Codaptive"}
            <span className="text-primary">.</span>
          </motion.span>
        </Link>

        {/* Desktop Navigation with magnetic hover effects */}
        <div className="hidden md:flex items-center gap-1">
          {navLinks.map((link, index) => (
            <motion.button
              key={link.name}
              onClick={() => handleNavClick(link)}
              onHoverStart={() => setHoveredLink(link.name)}
              onHoverEnd={() => setHoveredLink(null)}
              className="relative px-4 py-2 text-sm font-medium text-muted-foreground hover:text-foreground transition-colors"
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
            >
              {/* Hover background */}
              <AnimatePresence>
                {hoveredLink === link.name && (
                  <motion.div
                    className="absolute inset-0 rounded-lg bg-primary/10"
                    layoutId="navHover"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ type: "spring", stiffness: 400, damping: 30 }}
                  />
                )}
              </AnimatePresence>
              
              {/* Text with underline effect */}
              <span className="relative z-10">
                {link.name}
                <motion.span
                  className="absolute -bottom-0.5 left-0 right-0 h-0.5 bg-gradient-to-r from-primary to-accent rounded-full"
                  initial={{ scaleX: 0 }}
                  animate={{ scaleX: hoveredLink === link.name ? 1 : 0 }}
                  transition={{ duration: 0.2 }}
                />
              </span>
            </motion.button>
          ))}

          <div className="h-6 w-px bg-border/50 mx-2" />
          
          <motion.div whileHover={{ scale: 1.05 }} className="flex items-center gap-2">
            <NetworkStatusIndicator />
            <ThemeToggle />
          </motion.div>
          
          <motion.div
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
          >
            <Button 
              onClick={() => handleNavClick({ name: "Contact", href: "/#contact", isRoute: false })}
              className="ml-3 bg-gradient-to-r from-primary to-primary/90 hover:from-primary/90 hover:to-primary text-white shadow-lg shadow-primary/25 rounded-full px-6 group overflow-hidden relative"
            >
              {/* Shimmer effect */}
              <motion.div
                className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent"
                initial={{ x: "-100%" }}
                whileHover={{ x: "100%" }}
                transition={{ duration: 0.6 }}
              />
              <span className="relative flex items-center gap-2">
                <Sparkles className="w-4 h-4" />
                Let's Talk
              </span>
            </Button>
          </motion.div>
        </div>

        {/* Mobile Toggle with animation */}
        <div className="md:hidden flex items-center gap-2 sm:gap-4 z-50">
          <ThemeToggle />
          <motion.button
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            className="p-1.5 sm:p-2 text-foreground relative"
            aria-label="Toggle menu"
            whileTap={{ scale: 0.9 }}
          >
            <AnimatePresence mode="wait">
              {isMobileMenuOpen ? (
                <motion.div
                  key="close"
                  initial={{ rotate: -90, opacity: 0 }}
                  animate={{ rotate: 0, opacity: 1 }}
                  exit={{ rotate: 90, opacity: 0 }}
                  transition={{ duration: 0.2 }}
                >
                  <X size={22} />
                </motion.div>
              ) : (
                <motion.div
                  key="menu"
                  initial={{ rotate: 90, opacity: 0 }}
                  animate={{ rotate: 0, opacity: 1 }}
                  exit={{ rotate: -90, opacity: 0 }}
                  transition={{ duration: 0.2 }}
                >
                  <Menu size={22} />
                </motion.div>
              )}
            </AnimatePresence>
          </motion.button>
        </div>
      </div>

      {/* Mobile Full Screen Menu with enhanced animations */}
      <AnimatePresence>
        {isMobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-background/98 backdrop-blur-2xl z-40 flex flex-col pt-20 sm:pt-24 px-4 sm:px-6 overflow-hidden"
          >
            {/* Background decoration */}
            <motion.div
              className="absolute top-1/4 right-0 w-[400px] h-[400px] bg-primary/10 rounded-full blur-[120px]"
              animate={{
                x: [0, 30, 0],
                y: [0, -20, 0],
              }}
              transition={{ duration: 8, repeat: Infinity }}
            />
            <motion.div
              className="absolute bottom-1/4 left-0 w-[300px] h-[300px] bg-accent/10 rounded-full blur-[100px]"
              animate={{
                x: [0, -20, 0],
                y: [0, 30, 0],
              }}
              transition={{ duration: 6, repeat: Infinity }}
            />
            
            <div className="flex flex-col space-y-1 sm:space-y-2 relative z-10">
              {navLinks.map((link, idx) => (
                <motion.button
                  key={link.name}
                  initial={{ opacity: 0, x: -50 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 50 }}
                  transition={{ delay: idx * 0.1, type: "spring", stiffness: 100 }}
                  onClick={() => handleNavClick(link)}
                  className="flex items-center justify-between p-4 sm:p-5 text-2xl sm:text-3xl font-bold text-left border-b border-border/10 hover:text-primary transition-colors group"
                >
                  <motion.span
                    whileHover={{ x: 10 }}
                    transition={{ type: "spring", stiffness: 300 }}
                  >
                    {link.name}
                  </motion.span>
                  <motion.div
                    initial={{ x: 0 }}
                    whileHover={{ x: 5 }}
                    className="text-primary opacity-50 group-hover:opacity-100 transition-opacity"
                  >
                    <ChevronRight className="w-5 h-5 sm:w-6 sm:h-6" />
                  </motion.div>
                </motion.button>
              ))}
            </div>

            <motion.div 
              className="mt-8 sm:mt-10 space-y-4 sm:space-y-5 relative z-10"
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4 }}
            >
              <Button 
                onClick={() => handleNavClick({ name: "Contact", href: "/#contact", isRoute: false })}
                className="w-full text-base sm:text-lg py-6 sm:py-7 rounded-xl bg-gradient-to-r from-primary to-primary/90 shadow-lg shadow-primary/25"
              >
                <Sparkles className="w-5 h-5 mr-2" />
                Start a Project
              </Button>
              
              <div className="flex justify-center gap-8 sm:gap-10 pt-8 sm:pt-10 text-muted-foreground">
                <motion.a 
                  href="mailto:codaptive@zohomail.in" 
                  className="flex flex-col items-center gap-2 sm:gap-3 hover:text-primary transition-colors"
                  whileHover={{ y: -5 }}
                >
                  <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center">
                    <Mail className="w-5 h-5 sm:w-6 sm:h-6" />
                  </div>
                  <span className="text-xs sm:text-sm">Email</span>
                </motion.a>
                <motion.a 
                  href="https://wa.me/917409200341" 
                  className="flex flex-col items-center gap-2 sm:gap-3 hover:text-accent transition-colors"
                  whileHover={{ y: -5 }}
                >
                  <div className="w-12 h-12 rounded-xl bg-accent/10 flex items-center justify-center">
                    <Phone className="w-5 h-5 sm:w-6 sm:h-6" />
                  </div>
                  <span className="text-xs sm:text-sm">WhatsApp</span>
                </motion.a>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.nav>
  );
};

export default Navbar;