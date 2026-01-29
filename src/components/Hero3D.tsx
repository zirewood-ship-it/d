import { useEffect, useState, useRef } from "react";
import { motion, useMotionValue, useSpring, useTransform, useScroll, AnimatePresence } from "framer-motion";
import { ArrowRight, Code2, Palette, Target, Sparkles } from "lucide-react";

interface Hero3DProps {
  isLoaded?: boolean;
}

const Hero3D = ({ isLoaded = true }: Hero3DProps) => {
  const [headlineText, setHeadlineText] = useState("DIGITAL REALITIES");
  const [textIndex, setTextIndex] = useState(0);
  const words = ["SCALABLE SYSTEMS", "SECURE PLATFORMS", "DIGITAL REALITIES"];
  const sectionRef = useRef<HTMLElement>(null);
  
  // Scroll-based parallax
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start start", "end start"]
  });
  
  const heroY = useTransform(scrollYProgress, [0, 1], [0, 150]);
  const heroOpacity = useTransform(scrollYProgress, [0, 0.5], [1, 0]);
  const heroScale = useTransform(scrollYProgress, [0, 0.5], [1, 0.95]);
  
  // Mouse Physics with smoother spring
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const mouseX = useSpring(x, { stiffness: 30, damping: 25 });
  const mouseY = useSpring(y, { stiffness: 30, damping: 25 });

  // Subtle tilt effect
  const rotateX = useTransform(mouseY, [-0.5, 0.5], [8, -8]);
  const rotateY = useTransform(mouseX, [-0.5, 0.5], [-8, 8]);

  const handleMouseMove = (e: React.MouseEvent) => {
    const { clientX, clientY, currentTarget } = e;
    const { width, height, left, top } = currentTarget.getBoundingClientRect();
    const xPct = (clientX - left) / width - 0.5;
    const yPct = (clientY - top) / height - 0.5;
    x.set(xPct);
    y.set(yPct);
  };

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

  const cards = [
    { icon: Code2, label: "Engineering", subtitle: "Systems", color: "#3B82F6", delay: 0.3 },
    { icon: Palette, label: "Design", subtitle: "Experience", color: "#06b6d4", delay: 0.4 },
    { icon: Target, label: "Strategy", subtitle: "Growth", color: "#f97316", delay: 0.5 },
  ];

  // Cinematic stagger variants
  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.15,
        delayChildren: 0.2
      }
    }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 40, filter: "blur(10px)" },
    visible: { 
      opacity: 1, 
      y: 0, 
      filter: "blur(0px)",
      transition: { 
        duration: 0.8, 
        ease: "easeOut" as const
      }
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
      {/* Cinematic Background Layers */}
      <div className="absolute inset-0 z-0">
        {/* Gradient base */}
        <div className="absolute inset-0 bg-gradient-to-b from-background via-background to-slate-950/50" />
        
        {/* Animated orbs with parallax */}
        <motion.div 
          style={{ 
            y: useTransform(scrollYProgress, [0, 1], [0, 100]),
            translateX: useTransform(mouseX, [-0.5, 0.5], [30, -30]), 
            translateY: useTransform(mouseY, [-0.5, 0.5], [30, -30]) 
          }}
          className="absolute inset-0"
        >
          <div className="absolute top-1/4 left-1/4 w-[300px] sm:w-[400px] md:w-[500px] lg:w-[600px] aspect-square bg-primary/15 rounded-full blur-[100px] md:blur-[120px] animate-pulse" />
          <div className="absolute bottom-1/4 right-1/4 w-[300px] sm:w-[400px] md:w-[500px] lg:w-[600px] aspect-square bg-cyan-500/10 rounded-full blur-[100px] md:blur-[120px] animate-pulse" style={{ animationDelay: "1s" }} />
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[200px] md:w-[300px] aspect-square bg-accent/5 rounded-full blur-[80px]" />
        </motion.div>
        
        {/* Grid overlay for cinematic feel */}
        <div 
          className="absolute inset-0 opacity-[0.03]"
          style={{
            backgroundImage: `linear-gradient(rgba(255,255,255,0.1) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.1) 1px, transparent 1px)`,
            backgroundSize: '60px 60px'
          }}
        />
        
        {/* Vignette effect */}
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,transparent_0%,rgba(0,0,0,0.4)_100%)]" />
      </div>

      {/* Main Content with scroll fade */}
      <motion.div 
        style={{ y: heroY, opacity: heroOpacity, scale: heroScale }}
        className="section-container relative z-10 flex flex-col items-center text-center w-full"
      >
        <motion.div
          variants={containerVariants}
          initial="hidden"
          animate="visible"
          className="w-full"
        >
          {/* Floating badge */}
          <motion.div variants={itemVariants} className="mb-8 md:mb-10">
            <span className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-primary/20 bg-primary/5 backdrop-blur-sm text-primary text-xs sm:text-sm font-mono">
              <Sparkles className="w-3.5 h-3.5 animate-pulse" />
              Digital Ecosystem Architects
            </span>
          </motion.div>
          
          {/* 3D Card Deck - Enhanced cinematic style */}
          <motion.div 
            variants={itemVariants}
            style={{ rotateX, rotateY, transformStyle: "preserve-3d" }}
            className="relative h-36 sm:h-44 md:h-52 lg:h-60 w-full max-w-xs sm:max-w-md lg:max-w-xl mx-auto mb-10 md:mb-14"
          >
            {cards.map((card, i) => {
              const xOffset = (i - 1) * (typeof window !== 'undefined' && window.innerWidth < 640 ? 80 : 140);
              const zOffset = i === 1 ? 60 : 0;
              const rotation = (i - 1) * 5;
              
              return (
                <motion.div
                  key={card.label}
                  initial={{ opacity: 0, y: 80, rotateZ: rotation * 2 }}
                  animate={{ opacity: 1, y: 0, rotateZ: rotation }}
                  transition={{ 
                    delay: card.delay, 
                    duration: 0.9, 
                    ease: "easeOut"
                  }}
                  whileHover={{ 
                    y: -10, 
                    scale: 1.05,
                    transition: { duration: 0.3 }
                  }}
                  className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2
                    w-20 h-28 sm:w-26 sm:h-36 md:w-32 md:h-44 lg:w-36 lg:h-48
                    rounded-2xl md:rounded-3xl flex flex-col items-center justify-center gap-2 md:gap-3 
                    cursor-pointer group"
                  style={{
                    x: xOffset,
                    z: zOffset,
                    background: "linear-gradient(135deg, rgba(255,255,255,0.08) 0%, rgba(255,255,255,0.02) 100%)",
                    backdropFilter: "blur(20px)",
                    border: "1px solid rgba(255,255,255,0.1)",
                    boxShadow: `0 25px 50px -12px rgba(0,0,0,0.5), 0 0 60px ${card.color}15`,
                    transformStyle: "preserve-3d",
                  }}
                >
                  {/* Card glow on hover */}
                  <div 
                    className="absolute inset-0 rounded-2xl md:rounded-3xl opacity-0 group-hover:opacity-100 transition-opacity duration-500"
                    style={{ 
                      background: `radial-gradient(circle at center, ${card.color}20 0%, transparent 70%)`,
                    }}
                  />
                  
                  {/* Icon with glow */}
                  <div className="relative">
                    <card.icon 
                      className="w-6 h-6 sm:w-7 sm:h-7 md:w-8 md:h-8 lg:w-10 lg:h-10 transition-transform duration-300 group-hover:scale-110" 
                      style={{ 
                        color: card.color, 
                        filter: `drop-shadow(0 0 20px ${card.color})` 
                      }} 
                    />
                  </div>
                  
                  <div className="text-center">
                    <span className="font-semibold text-xs sm:text-sm text-white/90 block">
                      {card.label}
                    </span>
                    <span className="font-mono text-[9px] sm:text-[10px] text-white/40 uppercase tracking-widest">
                      {card.subtitle}
                    </span>
                  </div>
                </motion.div>
              );
            })}
          </motion.div>

          {/* Headline with cinematic reveal */}
          <motion.div variants={itemVariants} className="w-full max-w-4xl mx-auto px-4">
            <h1 className="font-heading text-fluid-hero font-black leading-[1] mb-6 md:mb-8 tracking-tight">
              <span className="block text-foreground">ARCHITECTING</span>
              <AnimatePresence mode="wait">
                <motion.span 
                  key={headlineText}
                  initial={{ opacity: 0, y: 20, filter: "blur(8px)" }}
                  animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                  exit={{ opacity: 0, y: -20, filter: "blur(8px)" }}
                  transition={{ duration: 0.5, ease: "easeOut" }}
                  className="block text-transparent bg-clip-text bg-gradient-to-r from-primary via-cyan-400 to-primary bg-300% animate-gradient"
                >
                  {headlineText}
                </motion.span>
              </AnimatePresence>
            </h1>
          </motion.div>
          
          <motion.p 
            variants={itemVariants}
            className="text-fluid-base text-muted-foreground max-w-xl mx-auto mb-10 md:mb-12 font-light leading-relaxed px-6"
          >
            We don't use templates. We architect bespoke digital infrastructure that scales with your ambition.
          </motion.p>
          
          {/* CTA Buttons with enhanced styling */}
          <motion.div 
            variants={itemVariants}
            className="flex flex-col sm:flex-row gap-4 justify-center px-4"
          >
            <motion.a 
              href="#services"
              whileHover={{ scale: 1.03, y: -2 }}
              whileTap={{ scale: 0.98 }}
              className="group relative px-8 py-4 bg-primary text-primary-foreground rounded-full font-semibold 
                overflow-hidden flex items-center justify-center gap-2 text-sm sm:text-base
                shadow-[0_0_40px_rgba(59,130,246,0.3)]"
            >
              {/* Button shine effect */}
              <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-700" />
              <span className="relative z-10">Explore Solutions</span>
              <ArrowRight className="w-4 h-4 relative z-10 group-hover:translate-x-1 transition-transform" />
            </motion.a>
            
            <motion.a 
              href="#portfolio"
              whileHover={{ scale: 1.03, y: -2 }}
              whileTap={{ scale: 0.98 }}
              className="group px-8 py-4 border border-white/20 rounded-full font-medium 
                backdrop-blur-sm hover:bg-white/5 hover:border-primary/50 transition-all 
                flex items-center justify-center text-sm sm:text-base"
            >
              View Case Studies
            </motion.a>
          </motion.div>
        </motion.div>
      </motion.div>
      
      {/* Scroll indicator */}
      <motion.div 
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1.5 }}
        className="absolute bottom-8 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2"
      >
        <span className="text-xs text-muted-foreground/50 font-mono">Scroll</span>
        <motion.div 
          animate={{ y: [0, 8, 0] }}
          transition={{ duration: 1.5, repeat: Infinity, ease: "easeInOut" }}
          className="w-5 h-8 border border-white/20 rounded-full flex items-start justify-center p-1.5"
        >
          <div className="w-1 h-2 bg-primary rounded-full" />
        </motion.div>
      </motion.div>
    </section>
  );
};

export default Hero3D;
