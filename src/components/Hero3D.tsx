import { useEffect, useState, useRef } from "react";
import { motion, AnimatePresence, useInView, useScroll, useTransform, type Easing } from "framer-motion";
import { ArrowRight, Sparkles, Zap, Globe, Code2 } from "lucide-react";

interface Hero3DProps {
  isLoaded?: boolean;
}

const Hero3D = ({ isLoaded = true }: Hero3DProps) => {
  const [headlineText, setHeadlineText] = useState("DIGITAL REALITIES");
  const [textIndex, setTextIndex] = useState(0);
  const [mousePosition, setMousePosition] = useState({ x: 0, y: 0 });
  const words = ["SCALABLE SYSTEMS", "SECURE PLATFORMS", "DIGITAL REALITIES"];
  
  const sectionRef = useRef<HTMLElement>(null);
  const isInView = useInView(sectionRef, { once: true, amount: 0.3 });
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start start", "end start"]
  });
  
  const backgroundY = useTransform(scrollYProgress, [0, 1], ["0%", "30%"]);
  const contentOpacity = useTransform(scrollYProgress, [0, 0.5], [1, 0]);
  const contentY = useTransform(scrollYProgress, [0, 0.5], [0, 100]);

  // Smooth text transition
  useEffect(() => {
    const interval = setInterval(() => {
      setTextIndex((prev) => (prev + 1) % words.length);
    }, 3500);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    setHeadlineText(words[textIndex]);
  }, [textIndex]);

  const handleMouseMove = (e: React.MouseEvent) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width - 0.5;
    const y = (e.clientY - rect.top) / rect.height - 0.5;
    setMousePosition({ x, y });
  };

  // Floating particles data
  const particles = Array.from({ length: 20 }, (_, i) => ({
    id: i,
    size: Math.random() * 4 + 2,
    x: Math.random() * 100,
    y: Math.random() * 100,
    duration: Math.random() * 20 + 15,
    delay: Math.random() * 5,
  }));

  const easeOut: Easing = "easeOut";

  // Reveal animation variants
  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.15,
        delayChildren: 0.2,
      }
    }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 60, filter: "blur(10px)" },
    visible: { 
      opacity: 1, 
      y: 0, 
      filter: "blur(0px)",
      transition: { duration: 0.8, ease: easeOut }
    }
  };

  const scaleVariants = {
    hidden: { opacity: 0, scale: 0.8 },
    visible: { 
      opacity: 1, 
      scale: 1,
      transition: { duration: 0.6, ease: easeOut }
    }
  };

  return (
    <section
      ref={sectionRef}
      onMouseMove={handleMouseMove}
      className={`min-h-[100svh] flex items-center justify-center relative overflow-hidden
        pt-20 pb-8 sm:pt-24 sm:pb-12 md:pt-28 lg:pt-32
        ${isLoaded ? "opacity-100" : "opacity-0 transition-opacity duration-1000"}`}
    >
      {/* Layered Background with parallax */}
      <motion.div className="absolute inset-0 z-0" style={{ y: backgroundY }}>
        {/* Base gradient */}
        <div className="absolute inset-0 bg-gradient-to-br from-background via-background to-slate-950/80" />
        
        {/* Animated mesh gradient */}
        <div 
          className="absolute inset-0 opacity-30"
          style={{
            background: `
              radial-gradient(ellipse at ${50 + mousePosition.x * 20}% ${50 + mousePosition.y * 20}%, hsl(var(--primary) / 0.3) 0%, transparent 50%),
              radial-gradient(ellipse at ${30 - mousePosition.x * 10}% ${70 - mousePosition.y * 10}%, hsl(var(--accent) / 0.2) 0%, transparent 40%)
            `,
          }}
        />

        {/* Floating particles */}
        {particles.map((particle) => (
          <motion.div
            key={particle.id}
            className="absolute rounded-full bg-primary/20"
            style={{
              width: particle.size,
              height: particle.size,
              left: `${particle.x}%`,
              top: `${particle.y}%`,
            }}
            animate={{
              y: [0, -30, 0],
              opacity: [0.2, 0.6, 0.2],
            }}
            transition={{
              duration: particle.duration,
              delay: particle.delay,
              repeat: Infinity,
              ease: "easeInOut",
            }}
          />
        ))}

        {/* Grid pattern overlay */}
        <div 
          className="absolute inset-0 opacity-[0.03]"
          style={{
            backgroundImage: `
              linear-gradient(rgba(255,255,255,0.1) 1px, transparent 1px),
              linear-gradient(90deg, rgba(255,255,255,0.1) 1px, transparent 1px)
            `,
            backgroundSize: '80px 80px',
          }}
        />

        {/* Diagonal lines effect */}
        <svg className="absolute inset-0 w-full h-full opacity-[0.02]" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <pattern id="diagonals" width="40" height="40" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
              <line x1="0" y1="0" x2="0" y2="40" stroke="white" strokeWidth="1" />
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill="url(#diagonals)" />
        </svg>

        {/* Vignette */}
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,transparent_0%,rgba(0,0,0,0.5)_100%)]" />
        
        {/* Reveal curtain effect */}
        <motion.div
          initial={{ scaleY: 1 }}
          animate={isInView ? { scaleY: 0 } : { scaleY: 1 }}
          transition={{ duration: 1, ease: [0.22, 1, 0.36, 1], delay: 0.1 }}
          className="absolute inset-0 bg-background origin-top z-10"
        />
      </motion.div>

      {/* Main Content with reveal animations */}
      <motion.div 
        className="section-container relative z-10 flex flex-col items-center text-center w-full"
        style={{ opacity: contentOpacity, y: contentY }}
        variants={containerVariants}
        initial="hidden"
        animate={isInView ? "visible" : "hidden"}
      >
        {/* Animated badge */}
        <motion.div
          variants={scaleVariants}
          className="mb-8 md:mb-12"
        >
          <motion.span 
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full border border-primary/30 bg-primary/5 backdrop-blur-md text-primary text-xs sm:text-sm font-mono"
            whileHover={{ scale: 1.05, boxShadow: "0 0 20px hsl(var(--primary) / 0.3)" }}
          >
            <motion.span
              animate={{ rotate: 360 }}
              transition={{ duration: 4, repeat: Infinity, ease: "linear" }}
            >
              <Sparkles className="w-4 h-4" />
            </motion.span>
            Digital Ecosystem Architects
          </motion.span>
        </motion.div>

        {/* Headline with morphing text */}
        <motion.div
          variants={itemVariants}
          className="w-full max-w-5xl mx-auto px-4 mb-8"
        >
          <h1 className="font-heading font-black leading-[0.9] tracking-tight">
            <span className="block text-foreground text-fluid-hero mb-2">
              ARCHITECTING
            </span>
            <AnimatePresence mode="wait">
              <motion.span
                key={headlineText}
                initial={{ opacity: 0, y: 40, rotateX: -90 }}
                animate={{ opacity: 1, y: 0, rotateX: 0 }}
                exit={{ opacity: 0, y: -40, rotateX: 90 }}
                transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
                className="block text-fluid-hero bg-gradient-to-r from-primary via-cyan-400 to-accent bg-clip-text text-transparent bg-300% animate-gradient"
              >
                {headlineText}
              </motion.span>
            </AnimatePresence>
          </h1>
        </motion.div>

        {/* Tagline */}
        <motion.p
          variants={itemVariants}
          className="text-fluid-base text-muted-foreground max-w-2xl mx-auto mb-10 md:mb-14 font-light leading-relaxed px-6"
        >
          We don't use templates. We architect bespoke digital infrastructure
          that scales with your ambition and transcends conventional limits.
        </motion.p>

        {/* Feature pills */}
        <motion.div
          variants={itemVariants}
          className="flex flex-wrap justify-center gap-3 mb-10 md:mb-14 px-4"
        >
          {[
            { icon: Zap, label: "10x Velocity", color: "text-yellow-400" },
            { icon: Globe, label: "Global Scale", color: "text-cyan-400" },
            { icon: Code2, label: "Clean Architecture", color: "text-primary" },
          ].map((item, i) => (
            <motion.div
              key={item.label}
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.7 + i * 0.1 }}
              whileHover={{ scale: 1.05, y: -2 }}
              className="flex items-center gap-2 px-4 py-2 rounded-full bg-card/50 border border-border/50 backdrop-blur-sm"
            >
              <item.icon className={`w-4 h-4 ${item.color}`} />
              <span className="text-xs sm:text-sm font-medium text-foreground/80">{item.label}</span>
            </motion.div>
          ))}
        </motion.div>

        {/* CTA Buttons */}
        <motion.div
          variants={itemVariants}
          className="flex flex-col sm:flex-row gap-4 justify-center px-4"
        >
          <motion.a
            href="#services"
            whileHover={{ scale: 1.03, y: -3 }}
            whileTap={{ scale: 0.98 }}
            className="group relative px-8 py-4 bg-primary text-primary-foreground rounded-full font-semibold 
              overflow-hidden flex items-center justify-center gap-2 text-sm sm:text-base
              shadow-[0_0_40px_hsl(var(--primary)/0.4)]"
          >
            {/* Shine effect */}
            <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/25 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-700" />
            <span className="relative z-10">Explore Solutions</span>
            <ArrowRight className="w-4 h-4 relative z-10 group-hover:translate-x-1 transition-transform" />
          </motion.a>

          <motion.a
            href="#portfolio"
            whileHover={{ scale: 1.03, y: -3 }}
            whileTap={{ scale: 0.98 }}
            className="group px-8 py-4 border border-white/20 rounded-full font-medium 
              backdrop-blur-md hover:bg-white/5 hover:border-primary/50 transition-all 
              flex items-center justify-center text-sm sm:text-base"
          >
            View Case Studies
          </motion.a>
        </motion.div>
      </motion.div>

      {/* Animated scroll indicator */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={isInView ? { opacity: 1, y: 0 } : { opacity: 0, y: 20 }}
        transition={{ delay: 1.2, duration: 0.6 }}
        className="absolute bottom-8 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2"
      >
        <span className="text-xs text-muted-foreground/50 font-mono uppercase tracking-widest">Scroll</span>
        <motion.div
          animate={{ y: [0, 8, 0] }}
          transition={{ duration: 1.5, repeat: Infinity, ease: "easeInOut" }}
          className="w-6 h-10 border-2 border-white/20 rounded-full flex items-start justify-center p-2"
        >
          <motion.div
            animate={{ opacity: [1, 0.3, 1], scaleY: [1, 0.5, 1] }}
            transition={{ duration: 1.5, repeat: Infinity, ease: "easeInOut" }}
            className="w-1 h-2 bg-primary rounded-full"
          />
        </motion.div>
      </motion.div>
    </section>
  );
};

export default Hero3D;
