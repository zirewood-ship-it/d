import { useState, useEffect } from "react";
import { Menu, X, Phone, Mail } from "lucide-react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import ThemeToggle from "./ThemeToggle";
import codaptiveLogos from "@/assets/codaptive-logos.png";

const Navbar = () => {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const navLinks = [
    { name: "Home", href: "/", isRoute: true },
    { name: "About", href: "/about", isRoute: true },
    { name: "Services", href: "/#services", isRoute: false },
    { name: "Work", href: "/#portfolio", isRoute: false },
    { name: "Blog", href: "/blog", isRoute: true },
    { name: "Contact", href: "/#contact", isRoute: false },
  ];

  const handleNavClick = (link: typeof navLinks[0]) => {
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
        isScrolled ? "glassmorphism py-4" : "bg-transparent py-6"
      }`}
    >
      <div className="container mx-auto px-6 flex items-center justify-between">
        <Link to="/" className="flex items-center h-14 overflow-hidden">
          {/* Dark theme logo (top half of image) - shown in dark mode */}
          <div 
            className="h-14 w-56 dark:block hidden bg-background"
            style={{
              backgroundImage: `url(${codaptiveLogos})`,
              backgroundSize: "100% 200%",
              backgroundPosition: "center top",
              backgroundRepeat: "no-repeat",
            }}
            aria-label="Codaptive"
          />
          {/* Light theme logo (bottom half of image) - shown in light mode */}
          <div 
            className="h-14 w-56 dark:hidden block bg-background"
            style={{
              backgroundImage: `url(${codaptiveLogos})`,
              backgroundSize: "100% 200%",
              backgroundPosition: "center bottom",
              backgroundRepeat: "no-repeat",
            }}
            aria-label="Codaptive"
          />
        </Link>

        {/* Desktop Navigation */}
        <div className="hidden md:flex items-center gap-6">
          {navLinks.map((link) => (
            <button
              key={link.name}
              onClick={() => handleNavClick(link)}
              className="font-body text-muted-foreground hover:text-foreground transition-colors duration-200 relative group"
            >
              {link.name}
              <span className="absolute -bottom-1 left-0 w-0 h-0.5 bg-primary transition-all duration-300 group-hover:w-full" />
            </button>
          ))}
          
          {/* Contact Links */}
          <a
            href="https://wa.me/917409200341"
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-1 text-sm text-muted-foreground hover:text-accent transition-colors"
            aria-label="WhatsApp"
          >
            <Phone className="w-4 h-4" />
          </a>
          <a
            href="mailto:codaptive@zohomail.in"
            className="flex items-center gap-1 text-sm text-muted-foreground hover:text-primary transition-colors"
            aria-label="Email"
          >
            <Mail className="w-4 h-4" />
          </a>
          
          <ThemeToggle />
          
          <button
            onClick={() => handleNavClick({ name: "Contact", href: "/#contact", isRoute: false })}
            className="px-5 py-2.5 bg-primary text-primary-foreground rounded-lg font-medium hover:bg-primary/90 transition-all duration-500 glow-card"
          >
            Let's Talk
          </button>
        </div>

        {/* Mobile Menu Button */}
        <button
          className="md:hidden text-foreground"
          onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
        >
          {isMobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
        </button>
      </div>

      {/* Mobile Menu - Slide-in Drawer */}
      <div
        className={`fixed inset-0 z-40 md:hidden transition-opacity duration-300 ${
          isMobileMenuOpen ? "opacity-100 pointer-events-auto" : "opacity-0 pointer-events-none"
        }`}
      >
        {/* Backdrop */}
        <div
          className="absolute inset-0 bg-background/80 backdrop-blur-sm"
          onClick={() => setIsMobileMenuOpen(false)}
        />

        {/* Drawer */}
        <div
          className={`absolute right-0 top-0 h-full w-72 glassmorphism border-l border-border p-6 transition-transform duration-300 ${
            isMobileMenuOpen ? "translate-x-0" : "translate-x-full"
          }`}
        >
          <div className="flex justify-end mb-8">
            <button
              onClick={() => setIsMobileMenuOpen(false)}
              className="text-foreground p-2"
            >
              <X size={24} />
            </button>
          </div>

          <nav className="space-y-2">
            {navLinks.map((link) => (
              <button
                key={link.name}
                onClick={() => {
                  handleNavClick(link);
                  setIsMobileMenuOpen(false);
                }}
                className="block w-full text-left py-4 px-4 text-lg text-muted-foreground hover:text-foreground hover:bg-primary/10 rounded-lg transition-colors"
              >
                {link.name}
              </button>
            ))}
            <button
              onClick={() => {
                handleNavClick({ name: "Contact", href: "/#contact", isRoute: false });
                setIsMobileMenuOpen(false);
              }}
              className="block w-full mt-6 px-4 py-4 bg-primary text-primary-foreground rounded-lg font-medium text-center text-lg"
            >
              Let's Talk
            </button>
          </nav>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
