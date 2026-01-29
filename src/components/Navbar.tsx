import { useState, useEffect } from "react";
import { Menu, X, Phone, Mail, ChevronRight } from "lucide-react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import ThemeToggle from "./ThemeToggle";
import NetworkStatusIndicator from "./NetworkStatusIndicator";
import { useAgencySettings } from "@/hooks/useAgencySettings";
import { Button } from "@/components/ui/button";
import logoDark from "@/assets/logo-dark.png";
import logoLight from "@/assets/logo-light.png";

const Navbar = () => {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();
  const { settings } = useAgencySettings();

  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 20);
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  // Lock body scroll when mobile menu is open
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
      const [path, hash] = link.href.split("#");
      if (location.pathname !== "/") {
        navigate("/", { state: { scrollTo: hash } });
      } else {
        document.getElementById(hash)?.scrollIntoView({ behavior: "smooth" });
      }
    }
  };

  return (
    <nav
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        isScrolled 
          ? "bg-background/80 backdrop-blur-md border-b shadow-sm py-2 sm:py-3" 
          : "bg-transparent py-3 sm:py-4 md:py-5"
      }`}
    >
      <div className="section-container flex items-center justify-between">
        
        {/* Logo Area */}
        <Link to="/" className="flex items-center gap-1.5 sm:gap-2 z-50" aria-label="Home">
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
          <span className="font-heading font-bold text-lg sm:text-xl tracking-tight hidden sm:block">
            {settings?.agency_name || "Codaptive"}
          </span>
        </Link>

        {/* Desktop Navigation */}
        <div className="hidden md:flex items-center gap-8">
          {navLinks.map((link) => (
            <button
              key={link.name}
              onClick={() => handleNavClick(link)}
              className="text-sm font-medium text-muted-foreground hover:text-primary transition-colors"
            >
              {link.name}
            </button>
          ))}

          <div className="h-4 w-px bg-border/50" />
          
          <NetworkStatusIndicator />
          <ThemeToggle />
          
          <Button 
            onClick={() => handleNavClick({ name: "Contact", href: "/#contact", isRoute: false })}
            className="bg-primary hover:bg-primary/90 text-white shadow-lg shadow-primary/20 rounded-full px-6"
          >
            Let's Talk
          </Button>
        </div>

        {/* Mobile Toggle */}
        <div className="md:hidden flex items-center gap-2 sm:gap-4 z-50">
          <ThemeToggle />
          <button
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            className="p-1.5 sm:p-2 text-foreground"
            aria-label="Toggle menu"
          >
            {isMobileMenuOpen ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>
      </div>

      {/* Mobile Full Screen Menu */}
      <AnimatePresence>
        {isMobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="fixed inset-0 bg-background/95 backdrop-blur-xl z-40 flex flex-col pt-20 sm:pt-24 px-4 sm:px-6"
          >
            <div className="flex flex-col space-y-1 sm:space-y-2">
              {navLinks.map((link, idx) => (
                <motion.button
                  key={link.name}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: idx * 0.1 }}
                  onClick={() => handleNavClick(link)}
                  className="flex items-center justify-between p-3 sm:p-4 text-xl sm:text-2xl font-bold text-left border-b border-border/10 hover:text-primary transition-colors"
                >
                  {link.name}
                  <ChevronRight className="w-4 h-4 sm:w-5 sm:h-5 opacity-50" />
                </motion.button>
              ))}
            </div>

            <div className="mt-6 sm:mt-8 space-y-3 sm:space-y-4">
              <Button 
                onClick={() => handleNavClick({ name: "Contact", href: "/#contact", isRoute: false })}
                className="w-full text-base sm:text-lg py-5 sm:py-6 rounded-xl"
              >
                Start a Project
              </Button>
              
              <div className="flex justify-center gap-6 sm:gap-8 pt-6 sm:pt-8 text-muted-foreground">
                <a href="mailto:codaptive@zohomail.in" className="flex flex-col items-center gap-1.5 sm:gap-2">
                  <Mail className="w-5 h-5 sm:w-6 sm:h-6" /> <span className="text-[10px] sm:text-xs">Email</span>
                </a>
                <a href="https://wa.me/917409200341" className="flex flex-col items-center gap-1.5 sm:gap-2">
                  <Phone className="w-5 h-5 sm:w-6 sm:h-6" /> <span className="text-[10px] sm:text-xs">WhatsApp</span>
                </a>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  );
};

export default Navbar;