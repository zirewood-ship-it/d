import { useEffect, useState, useRef } from "react";
import { motion, AnimatePresence, useInView, useScroll, useTransform, useMotionValue, useSpring } from "framer-motion";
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
  const isInView = useInView(sectionRef, { once: true, amount: 0.2 });
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start start", "end start"]
  });
  
  // Parallax transforms
  const backgroundY = useTransform(scrollYProgress, [0, 1], ["0%", "40%"]);
  const backgroundScale = useTransform(scrollYProgress, [0, 1], [1, 1.2]);
  const contentOpacity = useTransform(scrollYProgress, [0, 0.4], [1, 0]);
  const contentY = useTransform(scrollYProgress, [0, 0.4], [0, 150]);
  const contentScale = useTransform(scrollYProgress, [0, 0.4], [1, 0.95]);

  // Mouse parallax
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);
  const springX = useSpring(mouseX, { stiffness: 50, damping: 20 });
  const springY = useSpring(mouseY, { stiffness: 50, damping: 20 });

  // Text rotation effect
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
    mouseX.set(x * 30);
    mouseY.set(y * 30);
  };

  // Floating particles
  const particles = Array.from({ length: 40 }, (_, i) => ({
    id: i,
    size: Math.random() * 6 + 2,
    x: Math.random() * 100,
    y: Math.random() * 100,
    duration: Math.random() * 20 + 15,
    delay: Math.random() * 5,
    opacity: Math.random() * 0.5 + 0.1,
  }));

  // Floating orbs for 4D depth
  const orbs = [
    { x: 20, y: 30, size: 400, color: "primary", delay: 0 },
    { x: 70, y: 60, size: 300, color: "accent", delay: 2 },
    { x: 50, y: 80, size: 350, color: "violet", delay: 4 },
  ];

  // Animation variants with proper easing type
  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.12,
        delayChildren: 0.3,
      }
    }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 80, filter: "blur(20px)" },
    visible: { 
      opacity: 1, 
      y: 0, 
      filter: "blur(0px)",
      transition: { duration: 1, ease: "easeOut" as const }
    }
  };

  const scaleVariants = {
    hidden: { opacity: 0, scale: 0.8, rotate: -5 },
    visible: { 
      opacity: 1, 
      scale: 1,
      rotate: 0,
      transition: { duration: 0.8, ease: "easeOut" as const }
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
      {/* Layered 4D Background */}
      <motion.div 
        className="absolute inset-0 z-0" 
        style={{ y: backgroundY, scale: backgroundScale }}
      >
        {/* Base gradient with depth */}
        <div className="absolute inset-0 bg-gradient-to-br from-background via-background to-slate-950/80" />
        
        {/* Animated mesh gradient - 4D effect */}
        <motion.div 
          className="absolute inset-0 opacity-40"
          style={{
            x: springX,
            y: springY,
            background: `
              radial-gradient(ellipse at ${50 + mousePosition.x * 30}% ${50 + mousePosition.y * 30}%, hsl(var(--primary) / 0.4) 0%, transparent 50%),
              radial-gradient(ellipse at ${30 - mousePosition.x * 15}% ${70 - mousePosition.y * 15}%, hsl(var(--accent) / 0.3) 0%, transparent 40%),
              radial-gradient(ellipse at ${70 + mousePosition.x * 10}% ${30 - mousePosition.y * 10}%, hsl(267 83% 60% / 0.2) 0%, transparent 45%)
            `,
          }}
        />

        {/* Animated orbs with 4D depth */}
        {orbs.map((orb, i) => (
          <motion.div
            key={i}
            className="absolute rounded-full"
            style={{
              left: `${orb.x}%`,
              top: `${orb.y}%`,
              width: orb.size,
              height: orb.size,
              background: orb.color === "primary" 
                ? "radial-gradient(circle, hsl(var(--primary) / 0.3), transparent 70%)"
                : orb.color === "accent"
                ? "radial-gradient(circle, hsl(var(--accent) / 0.25), transparent 70%)"
                : "radial-gradient(circle, hsl(267 83% 60% / 0.2), transparent 70%)",
              filter: "blur(60px)",
            }}
            animate={{
              x: [0, 50, -30, 0],
              y: [0, -40, 30, 0],
              scale: [1, 1.2, 0.9, 1],
            }}
            transition={{
              duration: 20 + i * 5,
              delay: orb.delay,
              repeat: Infinity,
              ease: "easeInOut",
            }}
          />
        ))}

        {/* Floating particles with depth */}
        {particles.map((particle) => (
          <motion.div
            key={particle.id}
            className="absolute rounded-full"
            style={{
              width: particle.size,
              height: particle.size,
              left: `${particle.x}%`,
              top: `${particle.y}%`,
              background: particle.id % 3 === 0 
                ? "hsl(var(--primary) / 0.4)"
                : particle.id % 3 === 1
                ? "hsl(var(--accent) / 0.3)"
                : "hsl(267 83% 60% / 0.3)",
            }}
            animate={{
              y: [0, -50, 0],
              x: [0, Math.random() * 20 - 10, 0],
              opacity: [particle.opacity, particle.opacity + 0.3, particle.opacity],
              scale: [1, 1.5, 1],
            }}
            transition={{
              duration: particle.duration,
              delay: particle.delay,
              repeat: Infinity,
              ease: "easeInOut",
            }}
          />
        ))}

        {/* Premium grid pattern */}
        <div 
          className="absolute inset-0 opacity-[0.04]"
          style={{
            backgroundImage: `
              linear-gradient(rgba(255,255,255,0.15) 1px, transparent 1px),
              linear-gradient(90deg, rgba(255,255,255,0.15) 1px, transparent 1px)
            `,
            backgroundSize: '100px 100px',
          }}
        />

        {/* Diagonal lines */}
        <svg className="absolute inset-0 w-full h-full opacity-[0.02]" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <pattern id="diagonals" width="40" height="40" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
              <line x1="0" y1="0" x2="0" y2="40" stroke="white" strokeWidth="0.5" />
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill="url(#diagonals)" />
        </svg>

        {/* Vignette effect */}
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,transparent_0%,rgba(0,0,0,0.6)_100%)]" />
        
        {/* Reveal curtain */}
        <motion.div
          initial={{ scaleY: 1 }}
          animate={isInView ? { scaleY: 0 } : { scaleY: 1 }}
          transition={{ duration: 1.2, ease: [0.22, 1, 0.36, 1], delay: 0.1 }}
          className="absolute inset-0 bg-background origin-top z-10"
        />
      </motion.div>

      {/* Main Content */}
      <motion.div 
        className="section-container relative z-10 flex flex-col items-center text-center w-full"
        style={{ opacity: contentOpacity, y: contentY, scale: contentScale }}
        variants={containerVariants}
        initial="hidden"
        animate={isInView ? "visible" : "hidden"}
      >
        {/* Animated badge */}
        <motion.div variants={scaleVariants} className="mb-8 md:mb-12">
          <motion.span 
            className="inline-flex items-center gap-3 px-6 py-3 rounded-full border border-primary/40 bg-primary/10 backdrop-blur-xl text-primary text-xs sm:text-sm font-mono"
            whileHover={{ 
              scale: 1.05, 
              boxShadow: "0 0 40px hsl(var(--primary) / 0.4)",
              borderColor: "hsl(var(--primary) / 0.6)"
            }}
            transition={{ type: "spring", stiffness: 300 }}
          >
            <motion.span
              animate={{ rotate: 360 }}
              transition={{ duration: 4, repeat: Infinity, ease: "linear" }}
            >
              <Sparkles className="w-4 h-4" />
            </motion.span>
            <span>Digital Ecosystem Architects</span>
            <motion.span
              className="w-2 h-2 rounded-full bg-primary"
              animate={{ scale: [1, 1.5, 1], opacity: [1, 0.5, 1] }}
              transition={{ duration: 2, repeat: Infinity }}
            />
          </motion.span>
        </motion.div>

        {/* Premium Headline */}
        <motion.div variants={itemVariants} className="w-full max-w-6xl mx-auto px-4 mb-8">
          <h1 className="font-heading font-black leading-[0.95] tracking-premium">
            <motion.span 
              className="block text-foreground text-fluid-hero mb-2"
              initial={{ opacity: 0, x: -50 }}
              animate={isInView ? { opacity: 1, x: 0 } : {}}
              transition={{ duration: 0.8, delay: 0.4 }}
            >
              ARCHITECTING
            </motion.span>
            <AnimatePresence mode="wait">
              <motion.span
                key={headlineText}
                initial={{ opacity: 0, y: 60, rotateX: -90, filter: "blur(20px)" }}
                animate={{ opacity: 1, y: 0, rotateX: 0, filter: "blur(0px)" }}
                exit={{ opacity: 0, y: -60, rotateX: 90, filter: "blur(20px)" }}
                transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
                className="block text-fluid-hero text-gradient-vibrant"
                style={{ backgroundSize: "300% 300%" }}
              >
                {headlineText}
              </motion.span>
            </AnimatePresence>
          </h1>
        </motion.div>

        {/* Tagline with premium styling */}
        <motion.p
          variants={itemVariants}
          className="text-fluid-base text-muted-foreground max-w-2xl mx-auto mb-10 md:mb-14 font-light leading-relaxed px-6"
          style={{ fontFamily: "'Outfit', sans-serif" }}
        >
          We don't use templates. We architect bespoke digital infrastructure
          that scales with your ambition and transcends conventional limits.
        </motion.p>

        {/* Feature pills with glow */}
        <motion.div
          variants={itemVariants}
          className="flex flex-wrap justify-center gap-3 md:gap-4 mb-10 md:mb-14 px-4"
        >
          {[
            { icon: Zap, label: "10x Velocity", color: "text-yellow-400", glow: "shadow-yellow-400/20" },
            { icon: Globe, label: "Global Scale", color: "text-cyan-400", glow: "shadow-cyan-400/20" },
            { icon: Code2, label: "Clean Architecture", color: "text-primary", glow: "shadow-primary/20" },
          ].map((item, i) => (
            <motion.div
              key={item.label}
              initial={{ opacity: 0, scale: 0.8, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              transition={{ delay: 0.8 + i * 0.1 }}
              whileHover={{ 
                scale: 1.08, 
                y: -4,
                boxShadow: `0 10px 40px hsl(var(--primary) / 0.2)`,
              }}
              className={`flex items-center gap-2 px-5 py-2.5 rounded-full bg-card/60 border border-border/50 backdrop-blur-xl
                transition-all duration-300 cursor-default`}
            >
              <item.icon className={`w-4 h-4 ${item.color}`} />
              <span className="text-xs sm:text-sm font-medium text-foreground/90">{item.label}</span>
            </motion.div>
          ))}
        </motion.div>

        {/* Premium CTA Buttons */}
        <motion.div
          variants={itemVariants}
          className="flex flex-col sm:flex-row gap-4 justify-center px-4"
        >
          <motion.a
            href="#services"
            whileHover={{ scale: 1.05, y: -4 }}
            whileTap={{ scale: 0.98 }}
            className="group relative px-10 py-4 bg-gradient-to-r from-primary to-primary/90 text-primary-foreground rounded-full font-semibold 
              overflow-hidden flex items-center justify-center gap-2 text-sm sm:text-base
              shadow-[0_0_50px_hsl(var(--primary)/0.5)]"
          >
            {/* Animated shine */}
            <motion.div 
              className="absolute inset-0 bg-gradient-to-r from-transparent via-white/30 to-transparent"
              initial={{ x: "-100%" }}
              whileHover={{ x: "100%" }}
              transition={{ duration: 0.6 }}
            />
            {/* Glow ring */}
            <motion.div
              className="absolute inset-0 rounded-full"
              animate={{ boxShadow: ["0 0 20px hsl(var(--primary) / 0.3)", "0 0 40px hsl(var(--primary) / 0.5)", "0 0 20px hsl(var(--primary) / 0.3)"] }}
              transition={{ duration: 2, repeat: Infinity }}
            />
            <span className="relative z-10">Explore Solutions</span>
            <ArrowRight className="w-4 h-4 relative z-10 group-hover:translate-x-1 transition-transform" />
          </motion.a>

          <motion.a
            href="#portfolio"
            whileHover={{ scale: 1.05, y: -4, borderColor: "hsl(var(--primary))" }}
            whileTap={{ scale: 0.98 }}
            className="group px-10 py-4 border-2 border-white/20 rounded-full font-medium 
              backdrop-blur-xl hover:bg-white/5 transition-all duration-300
              flex items-center justify-center text-sm sm:text-base"
          >
            <span>View Case Studies</span>
          </motion.a>
        </motion.div>
      </motion.div>

      {/* Premium scroll indicator */}
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={isInView ? { opacity: 1, y: 0 } : { opacity: 0, y: 30 }}
        transition={{ delay: 1.5, duration: 0.8 }}
        className="absolute bottom-8 left-1/2 -translate-x-1/2 flex flex-col items-center gap-3"
      >
        <motion.span 
          className="text-xs text-muted-foreground/60 font-mono uppercase tracking-[0.3em]"
          animate={{ opacity: [0.4, 0.8, 0.4] }}
          transition={{ duration: 2, repeat: Infinity }}
        >
          Scroll
        </motion.span>
        <motion.div
          animate={{ y: [0, 10, 0] }}
          transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
          className="w-8 h-12 border-2 border-white/20 rounded-full flex items-start justify-center p-2 backdrop-blur-sm"
        >
          <motion.div
            animate={{ 
              y: [0, 16, 0],
              opacity: [1, 0.3, 1], 
              scaleY: [1, 0.5, 1] 
            }}
            transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
            className="w-1.5 h-3 bg-gradient-to-b from-primary to-accent rounded-full"
          />
        </motion.div>
      </motion.div>
    </section>
  );
};

export default Hero3D;
