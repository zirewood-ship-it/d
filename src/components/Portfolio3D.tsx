import { useEffect, useState, useCallback, useRef } from "react";
import { motion, AnimatePresence, useMotionValue, useSpring, useTransform } from "framer-motion";
import { supabase } from "@/integrations/supabase/client";
import { Sparkles, ExternalLink, ChevronLeft, ChevronRight, Play, Pause, Layers, Eye } from "lucide-react";

interface Project {
  id: string;
  title: string;
  category: string;
  description: string | null;
  image_url: string | null;
  project_link: string | null;
  tech_stack: string[] | null;
}

const AUTOPLAY_INTERVAL = 5000;

// 3D Thumbnail Card Component
const Thumbnail3D = ({ 
  project, 
  index, 
  isActive, 
  isHovered,
  onClick,
  onHover,
  onLeave,
}: { 
  project: Project;
  index: number;
  isActive: boolean;
  isHovered: boolean;
  onClick: () => void;
  onHover: () => void;
  onLeave: () => void;
}) => {
  const ref = useRef<HTMLButtonElement>(null);
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  
  const mouseXSpring = useSpring(x, { stiffness: 200, damping: 20 });
  const mouseYSpring = useSpring(y, { stiffness: 200, damping: 20 });
  
  const rotateX = useTransform(mouseYSpring, [-0.5, 0.5], ["15deg", "-15deg"]);
  const rotateY = useTransform(mouseXSpring, [-0.5, 0.5], ["-15deg", "15deg"]);

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!ref.current) return;
    const rect = ref.current.getBoundingClientRect();
    const xPct = (e.clientX - rect.left) / rect.width - 0.5;
    const yPct = (e.clientY - rect.top) / rect.height - 0.5;
    x.set(xPct);
    y.set(yPct);
  };

  const handleMouseLeave = () => {
    x.set(0);
    y.set(0);
    onLeave();
  };

  return (
    <motion.button
      ref={ref}
      onClick={onClick}
      onMouseMove={handleMouseMove}
      onMouseEnter={onHover}
      onMouseLeave={handleMouseLeave}
      initial={{ opacity: 0, y: 30, rotateX: -20 }}
      whileInView={{ opacity: 1, y: 0, rotateX: 0 }}
      viewport={{ once: true }}
      transition={{ delay: index * 0.05, type: "spring", stiffness: 100 }}
      style={{
        rotateX: isHovered ? rotateX : 0,
        rotateY: isHovered ? rotateY : 0,
        transformStyle: "preserve-3d",
        transformPerspective: "800px",
      }}
      className={`relative aspect-[4/3] rounded-xl overflow-hidden cursor-pointer transition-all duration-300 ${
        isActive ? 'ring-2 ring-primary ring-offset-2 ring-offset-slate-950' : ''
      }`}
    >
      {/* Thumbnail image */}
      <motion.img 
        src={project.image_url || "/placeholder.svg"} 
        alt={project.title}
        className="absolute inset-0 w-full h-full object-cover"
        animate={{
          scale: isHovered ? 1.2 : 1,
          filter: isHovered ? "brightness(0.7) saturate(1.2)" : "brightness(0.5) saturate(0.8)",
        }}
        transition={{ duration: 0.5, ease: "easeOut" }}
      />
      
      {/* Gradient overlay */}
      <motion.div 
        className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/40 to-transparent"
        animate={{ opacity: isHovered ? 0.85 : 0.7 }}
      />
      
      {/* Multi-layer shimmer effect */}
      <motion.div
        className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent"
        initial={{ x: "-100%", skewX: "-15deg" }}
        animate={{ x: isHovered ? "200%" : "-100%" }}
        transition={{ duration: 0.7, ease: "easeInOut" }}
      />
      <motion.div
        className="absolute inset-0 bg-gradient-to-r from-transparent via-primary/10 to-transparent"
        initial={{ x: "-100%", skewX: "-15deg" }}
        animate={{ x: isHovered ? "200%" : "-100%" }}
        transition={{ duration: 0.7, ease: "easeInOut", delay: 0.1 }}
      />
      
      {/* Active ring with glow */}
      {isActive && (
        <motion.div 
          layoutId="activeIndicator"
          className="absolute inset-0 border-2 border-primary rounded-xl shadow-[0_0_20px_hsl(var(--primary)/0.4)]"
          transition={{ type: "spring", stiffness: 300, damping: 30 }}
        />
      )}
      
      {/* Corner glow */}
      <AnimatePresence>
        {isHovered && (
          <>
            <motion.div
              initial={{ opacity: 0, scale: 0 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0 }}
              className="absolute -top-4 -right-4 w-20 h-20 bg-primary/40 rounded-full blur-2xl"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0 }}
              animate={{ opacity: 0.5, scale: 1 }}
              exit={{ opacity: 0, scale: 0 }}
              transition={{ delay: 0.1 }}
              className="absolute -bottom-4 -left-4 w-16 h-16 bg-cyan-500/30 rounded-full blur-xl"
            />
          </>
        )}
      </AnimatePresence>
      
      {/* Content with 3D transform */}
      <div 
        className="absolute inset-0 p-3 flex flex-col justify-end"
        style={{ transform: "translateZ(30px)" }}
      >
        <motion.span 
          className="text-[10px] font-mono text-primary/80 mb-1 truncate"
          animate={{ x: isHovered ? 6 : 0, opacity: isHovered ? 1 : 0.7 }}
        >
          {project.category}
        </motion.span>
        <motion.h4 
          className="text-xs sm:text-sm font-semibold leading-tight line-clamp-2"
          animate={{
            x: isHovered ? 6 : 0,
            color: isHovered ? "hsl(var(--primary))" : "#ffffff",
          }}
          transition={{ duration: 0.2 }}
        >
          {project.title}
        </motion.h4>
        
        {/* View indicator */}
        <motion.div
          className="flex items-center gap-1 mt-2 text-primary"
          initial={{ opacity: 0, y: 10 }}
          animate={{ 
            opacity: isHovered ? 1 : 0, 
            y: isHovered ? 0 : 10,
            x: isHovered ? 6 : 0,
          }}
          transition={{ duration: 0.2 }}
        >
          <Eye className="w-3 h-3" />
          <span className="text-[10px] font-mono">View</span>
        </motion.div>
      </div>
      
      {/* Number badge */}
      <motion.div
        className="absolute top-2 left-2 w-6 h-6 rounded-md bg-black/40 backdrop-blur-sm flex items-center justify-center"
        animate={{ 
          backgroundColor: isHovered ? "hsl(var(--primary) / 0.3)" : "rgba(0,0,0,0.4)",
          scale: isHovered ? 1.1 : 1,
        }}
      >
        <span className="text-[10px] font-mono text-white/80">{String(index + 1).padStart(2, '0')}</span>
      </motion.div>
    </motion.button>
  );
};

const Portfolio3D = () => {
  const [projects, setProjects] = useState<Project[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [activeIndex, setActiveIndex] = useState(0);
  const [hoveredCard, setHoveredCard] = useState<number | null>(null);
  const [isAutoPlaying, setIsAutoPlaying] = useState(true);
  const [progress, setProgress] = useState(0);
  const [direction, setDirection] = useState(1);

  useEffect(() => {
    const fetchProjects = async () => {
      const { data } = await supabase
        .from("projects")
        .select("*")
        .order("created_at", { ascending: false });
      if (data) setProjects(data);
      setIsLoading(false);
    };
    fetchProjects();
  }, []);

  // Autoplay functionality
  useEffect(() => {
    if (!isAutoPlaying || projects.length === 0) {
      setProgress(0);
      return;
    }

    const progressInterval = setInterval(() => {
      setProgress((prev) => {
        if (prev >= 100) {
          setDirection(1);
          setActiveIndex((current) => (current + 1) % projects.length);
          return 0;
        }
        return prev + (100 / (AUTOPLAY_INTERVAL / 50));
      });
    }, 50);

    return () => clearInterval(progressInterval);
  }, [isAutoPlaying, projects.length, activeIndex]);

  const nextProject = useCallback(() => {
    setDirection(1);
    setActiveIndex((prev) => (prev + 1) % projects.length);
    setProgress(0);
  }, [projects.length]);

  const prevProject = useCallback(() => {
    setDirection(-1);
    setActiveIndex((prev) => (prev - 1 + projects.length) % projects.length);
    setProgress(0);
  }, [projects.length]);

  const goToProject = useCallback((index: number) => {
    setDirection(index > activeIndex ? 1 : -1);
    setActiveIndex(index);
    setProgress(0);
  }, [activeIndex]);

  // Slide animation variants
  const slideVariants = {
    enter: (direction: number) => ({
      x: direction > 0 ? 300 : -300,
      opacity: 0,
      scale: 0.9,
      rotateY: direction > 0 ? 15 : -15,
    }),
    center: {
      x: 0,
      opacity: 1,
      scale: 1,
      rotateY: 0,
    },
    exit: (direction: number) => ({
      x: direction < 0 ? 300 : -300,
      opacity: 0,
      scale: 0.9,
      rotateY: direction < 0 ? 15 : -15,
    }),
  };

  // Loading state
  if (isLoading) {
    return (
      <section id="portfolio" className="section-spacing bg-slate-950 relative overflow-hidden">
        <div className="section-container flex items-center justify-center min-h-[60vh]">
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="flex flex-col items-center gap-4"
          >
            <motion.div 
              className="w-16 h-16 border-2 border-primary border-t-transparent rounded-full"
              animate={{ rotate: 360 }}
              transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
            />
            <motion.span 
              className="text-white/50 font-mono text-sm"
              animate={{ opacity: [0.5, 1, 0.5] }}
              transition={{ duration: 1.5, repeat: Infinity }}
            >
              Loading projects...
            </motion.span>
          </motion.div>
        </div>
      </section>
    );
  }

  // Empty state
  if (projects.length === 0) {
    return (
      <section id="portfolio" className="section-spacing bg-slate-950 relative overflow-hidden">
        <div className="absolute inset-0">
          <motion.div 
            animate={{ scale: [1, 1.2, 1], opacity: [0.2, 0.4, 0.2] }}
            transition={{ duration: 4, repeat: Infinity }}
            className="absolute top-1/4 left-1/4 w-96 h-96 bg-primary/20 rounded-full blur-[120px]" 
          />
          <motion.div 
            animate={{ scale: [1.2, 1, 1.2], opacity: [0.2, 0.4, 0.2] }}
            transition={{ duration: 4, repeat: Infinity, delay: 2 }}
            className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-cyan-500/20 rounded-full blur-[120px]" 
          />
        </div>
        
        <div className="section-container relative z-10 text-center">
          <span className="text-primary font-mono mb-4 block text-sm">// SELECTED WORK</span>
          <h2 className="text-fluid-2xl md:text-fluid-3xl font-black text-white leading-none mb-4">
            COMING SOON
          </h2>
          <p className="text-white/50 max-w-md mx-auto">
            We're curating our best work. Check back soon.
          </p>
        </div>
      </section>
    );
  }

  const activeProject = projects[activeIndex];

  return (
    <section id="portfolio" className="section-spacing bg-slate-950 relative overflow-hidden">
      {/* Living Aurora Background */}
      <div className="absolute inset-0 pointer-events-none">
        {/* Primary aurora orb with breathing animation */}
        <motion.div 
          animate={{ 
            x: [0, 80, 0], 
            y: [0, -50, 0],
            scale: [1, 1.3, 1],
          }}
          transition={{ duration: 20, repeat: Infinity, ease: "easeInOut" }}
          className="absolute top-1/4 left-1/4 w-[500px] md:w-[700px] aspect-square bg-primary/15 rounded-full blur-[180px]" 
        />
        
        {/* Secondary aurora orb */}
        <motion.div 
          animate={{ 
            x: [0, -60, 0], 
            y: [0, 80, 0],
            scale: [1.2, 1, 1.2],
          }}
          transition={{ duration: 15, repeat: Infinity, ease: "easeInOut" }}
          className="absolute bottom-1/4 right-1/4 w-[400px] md:w-[600px] aspect-square bg-cyan-500/12 rounded-full blur-[150px]" 
        />
        
        {/* Third floating aurora */}
        <motion.div 
          animate={{ 
            x: [0, 50, 0], 
            y: [0, -40, 0],
          }}
          transition={{ duration: 18, repeat: Infinity, ease: "easeInOut" }}
          className="absolute top-1/2 right-1/3 w-[350px] aspect-square bg-violet-500/10 rounded-full blur-[120px]" 
        />
        
        {/* Fourth accent orb */}
        <motion.div 
          animate={{ 
            scale: [1, 1.4, 1],
            opacity: [0.3, 0.6, 0.3],
          }}
          transition={{ duration: 8, repeat: Infinity, ease: "easeInOut" }}
          className="absolute bottom-0 left-1/2 w-[300px] aspect-square bg-accent/10 rounded-full blur-[100px]" 
        />
        
        {/* Grid pattern overlay */}
        <svg className="absolute inset-0 w-full h-full opacity-[0.06]" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <pattern id="portfolio-grid-living" width="60" height="60" patternUnits="userSpaceOnUse">
              <path d="M 60 0 L 0 0 0 60" fill="none" stroke="white" strokeWidth="0.5" />
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill="url(#portfolio-grid-living)" />
        </svg>
        
        {/* Floating particles with breathing effect */}
        {[...Array(18)].map((_, i) => (
          <motion.div
            key={i}
            className="absolute rounded-full"
            style={{
              left: `${3 + i * 5}%`,
              top: `${10 + (i % 5) * 18}%`,
              width: `${2 + (i % 4)}px`,
              height: `${2 + (i % 4)}px`,
              background: i % 3 === 0 ? "hsl(var(--primary) / 0.5)" : i % 3 === 1 ? "hsl(217 91% 60% / 0.4)" : "hsl(var(--accent) / 0.4)",
            }}
            animate={{
              y: [0, -40, 0],
              opacity: [0.2, 0.9, 0.2],
              scale: [1, 1.8, 1],
            }}
            transition={{
              duration: 5 + i * 0.3,
              repeat: Infinity,
              delay: i * 0.2,
            }}
          />
        ))}
        
        {/* Horizontal scan line */}
        <motion.div
          className="absolute left-0 right-0 h-px bg-gradient-to-r from-transparent via-primary/30 to-transparent"
          animate={{ 
            top: ["0%", "100%", "0%"],
          }}
          transition={{ duration: 12, repeat: Infinity, ease: "linear" }}
        />
      </div>

      <div className="section-container relative z-10">
        {/* Header with living animation */}
        <motion.div 
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-12 md:mb-16"
        >
          {/* Badge with aurora glow */}
          <motion.div
            className="inline-flex items-center gap-2 text-primary font-mono mb-4 text-xs sm:text-sm px-4 py-2 rounded-full bg-primary/10 backdrop-blur-sm border border-primary/20 shadow-[0_0_30px_hsl(var(--primary)/0.2)]"
            animate={{ 
              boxShadow: [
                "0 0 20px hsl(var(--primary) / 0.2)",
                "0 0 40px hsl(var(--primary) / 0.4)",
                "0 0 20px hsl(var(--primary) / 0.2)",
              ],
            }}
            transition={{ duration: 3, repeat: Infinity }}
          >
            <motion.span
              animate={{ rotate: 360, scale: [1, 1.2, 1] }}
              transition={{ rotate: { duration: 8, repeat: Infinity, ease: "linear" }, scale: { duration: 2, repeat: Infinity } }}
            >
              <Sparkles className="w-4 h-4" />
            </motion.span>
            SELECTED WORK
          </motion.div>
          
          <h2 className="text-fluid-2xl md:text-fluid-3xl font-black text-white leading-none mb-4">
            CASE <motion.span 
              className="text-gradient"
              animate={{
                backgroundPosition: ["0% 50%", "100% 50%", "0% 50%"],
              }}
              transition={{ duration: 5, repeat: Infinity }}
              style={{ backgroundSize: "200% auto" }}
            >
              STUDIES
            </motion.span>
          </h2>
          
          <motion.p 
            className="text-white/50 max-w-lg mx-auto text-sm md:text-base"
            animate={{ opacity: [0.5, 0.8, 0.5] }}
            transition={{ duration: 4, repeat: Infinity }}
          >
            Transformative digital experiences crafted with precision
          </motion.p>
        </motion.div>

        {/* Autoplay Controls + Navigation */}
        <div className="relative mb-12" style={{ perspective: "1200px" }}>
          {/* Autoplay toggle with enhanced styling */}
          <div className="flex justify-center mb-6">
            <motion.button
              whileHover={{ scale: 1.05, boxShadow: "0 0 20px hsl(var(--primary) / 0.3)" }}
              whileTap={{ scale: 0.95 }}
              onClick={() => setIsAutoPlaying(!isAutoPlaying)}
              className={`flex items-center gap-2 px-5 py-2.5 rounded-full border transition-all ${
                isAutoPlaying 
                  ? 'bg-primary/10 border-primary/30 text-primary shadow-[0_0_15px_hsl(var(--primary)/0.2)]' 
                  : 'bg-white/5 border-white/10 text-white/60 hover:text-white hover:border-white/20'
              }`}
            >
              <motion.div
                animate={isAutoPlaying ? { rotate: 360 } : {}}
                transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
              >
                {isAutoPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
              </motion.div>
              <span className="text-xs font-mono">{isAutoPlaying ? "Auto-playing" : "Play slideshow"}</span>
              {isAutoPlaying && (
                <motion.div 
                  className="w-2 h-2 rounded-full bg-primary"
                  animate={{ scale: [1, 1.3, 1], opacity: [1, 0.5, 1] }}
                  transition={{ duration: 1, repeat: Infinity }}
                />
              )}
            </motion.button>
          </div>

          {/* Navigation Arrows - Desktop */}
          <div className="hidden md:flex absolute -left-4 lg:-left-8 top-1/2 -translate-y-1/2 z-20">
            <motion.button
              whileHover={{ scale: 1.15, x: -3 }}
              whileTap={{ scale: 0.9 }}
              onClick={prevProject}
              className="p-3 rounded-full bg-white/5 border border-white/10 hover:bg-white/10 hover:border-primary/50 hover:shadow-[0_0_20px_hsl(var(--primary)/0.3)] transition-all"
            >
              <ChevronLeft className="w-5 h-5 text-white" />
            </motion.button>
          </div>
          <div className="hidden md:flex absolute -right-4 lg:-right-8 top-1/2 -translate-y-1/2 z-20">
            <motion.button
              whileHover={{ scale: 1.15, x: 3 }}
              whileTap={{ scale: 0.9 }}
              onClick={nextProject}
              className="p-3 rounded-full bg-white/5 border border-white/10 hover:bg-white/10 hover:border-primary/50 hover:shadow-[0_0_20px_hsl(var(--primary)/0.3)] transition-all"
            >
              <ChevronRight className="w-5 h-5 text-white" />
            </motion.button>
          </div>

          {/* Featured Card with 3D Animation */}
          <AnimatePresence mode="wait" custom={direction}>
            <motion.div
              key={activeProject.id}
              custom={direction}
              variants={slideVariants}
              initial="enter"
              animate="center"
              exit="exit"
              transition={{ 
                type: "spring", 
                stiffness: 80, 
                damping: 20,
                opacity: { duration: 0.3 },
              }}
              style={{ transformStyle: "preserve-3d" }}
              className="relative aspect-[16/9] md:aspect-[21/9] rounded-2xl md:rounded-3xl overflow-hidden group"
            >
              {/* Living aurora glow effect behind card */}
              <motion.div 
                className="absolute -inset-2 rounded-3xl blur-xl"
                animate={{ 
                  background: [
                    "linear-gradient(45deg, hsl(var(--primary) / 0.3), hsl(217 91% 60% / 0.3), hsl(var(--primary) / 0.3))",
                    "linear-gradient(90deg, hsl(217 91% 60% / 0.3), hsl(var(--primary) / 0.3), hsl(var(--accent) / 0.3))",
                    "linear-gradient(135deg, hsl(var(--primary) / 0.3), hsl(var(--accent) / 0.3), hsl(var(--primary) / 0.3))",
                    "linear-gradient(45deg, hsl(var(--primary) / 0.3), hsl(217 91% 60% / 0.3), hsl(var(--primary) / 0.3))",
                  ],
                  opacity: [0.5, 0.8, 0.5],
                  scale: [1, 1.03, 1],
                }}
                transition={{ duration: 6, repeat: Infinity }}
              />
              
              {/* Card container with living border */}
              <div className="relative h-full rounded-2xl md:rounded-3xl overflow-hidden">
                {/* Animated border */}
                <motion.div
                  className="absolute inset-0 rounded-2xl md:rounded-3xl"
                  style={{
                    background: "linear-gradient(90deg, hsl(var(--primary) / 0.4), hsl(217 91% 60% / 0.4), hsl(var(--primary) / 0.4))",
                    backgroundSize: "200% 100%",
                  }}
                  animate={{
                    backgroundPosition: ["0% 0%", "200% 0%"],
                  }}
                  transition={{ duration: 3, repeat: Infinity, ease: "linear" }}
                />
                
                {/* Inner card */}
                <div className="absolute inset-px bg-slate-900/90 backdrop-blur-xl rounded-2xl md:rounded-3xl overflow-hidden">
                  {/* Image with parallax effect */}
                  <motion.img 
                    src={activeProject.image_url || "/placeholder.svg"} 
                    alt={activeProject.title}
                    className="absolute inset-0 w-full h-full object-cover"
                    initial={{ scale: 1.15 }}
                    animate={{ scale: 1.05 }}
                    transition={{ duration: 0.8 }}
                    style={{ filter: "brightness(0.35) saturate(1.2)" }}
                  />
                  
                  {/* Aurora overlay gradient */}
                  <motion.div 
                    className="absolute inset-0"
                    animate={{ 
                      background: [
                        "linear-gradient(180deg, transparent 0%, hsl(var(--background) / 0.6) 50%, hsl(var(--background)) 100%)",
                        "linear-gradient(180deg, hsl(var(--primary) / 0.05) 0%, hsl(var(--background) / 0.7) 50%, hsl(var(--background)) 100%)",
                        "linear-gradient(180deg, transparent 0%, hsl(var(--background) / 0.6) 50%, hsl(var(--background)) 100%)",
                      ],
                    }}
                    transition={{ duration: 4, repeat: Infinity }}
                  />
                  <div className="absolute inset-0 bg-gradient-to-r from-slate-950/80 via-transparent to-slate-950/80" />
                  
                  {/* Scan line effect */}
                  <motion.div
                    className="absolute inset-0 bg-gradient-to-b from-transparent via-primary/5 to-transparent h-[2px]"
                    animate={{ y: ["0%", "100%", "0%"] }}
                    transition={{ duration: 8, repeat: Infinity, ease: "linear" }}
                  />
                
                {/* Project number with animation */}
                <div className="absolute top-4 right-4 md:top-8 md:right-8">
                  <motion.span 
                    className="font-mono text-4xl md:text-7xl font-black text-white/5"
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.3 }}
                  >
                    {String(activeIndex + 1).padStart(2, '0')}
                  </motion.span>
                </div>
                
                {/* Layers icon */}
                <motion.div
                  className="absolute top-4 left-4 md:top-8 md:left-8"
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.4 }}
                >
                  <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/5 border border-white/10">
                    <Layers className="w-3 h-3 text-primary" />
                    <span className="text-[10px] font-mono text-white/60">{projects.length} Projects</span>
                  </div>
                </motion.div>
                
                {/* Content */}
                <div className="absolute inset-0 p-6 md:p-10 lg:p-14 flex flex-col justify-end">
                  <motion.div
                    initial={{ opacity: 0, y: 30 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.2, duration: 0.5 }}
                  >
                    {/* Category badge */}
                    <motion.span 
                      className="inline-flex items-center gap-1.5 px-3 py-1 text-xs font-mono text-primary bg-primary/10 border border-primary/20 rounded-full mb-4"
                      initial={{ scale: 0.9, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                      transition={{ delay: 0.3 }}
                    >
                      <motion.span 
                        className="w-1.5 h-1.5 bg-primary rounded-full"
                        animate={{ scale: [1, 1.5, 1], opacity: [1, 0.5, 1] }}
                        transition={{ duration: 1.5, repeat: Infinity }}
                      />
                      {activeProject.category}
                    </motion.span>
                    
                    {/* Title with stagger */}
                    <motion.h3 
                      className="text-2xl md:text-4xl lg:text-5xl font-bold text-white mb-4 leading-tight"
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.35 }}
                    >
                      {activeProject.title}
                    </motion.h3>
                    
                    {activeProject.description && (
                      <motion.p 
                        className="text-white/60 text-sm md:text-base mb-6 max-w-2xl line-clamp-2"
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.4 }}
                      >
                        {activeProject.description}
                      </motion.p>
                    )}
                    
                    {/* Tech stack with stagger animation */}
                    {activeProject.tech_stack && activeProject.tech_stack.length > 0 && (
                      <motion.div 
                        className="flex flex-wrap gap-2 mb-6"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ delay: 0.45 }}
                      >
                        {activeProject.tech_stack.slice(0, 5).map((tech, i) => (
                          <motion.span 
                            key={tech}
                            className="px-3 py-1 text-xs border border-white/15 rounded-full text-white/70 backdrop-blur-sm hover:border-primary/40 hover:text-primary transition-colors"
                            initial={{ opacity: 0, scale: 0.8 }}
                            animate={{ opacity: 1, scale: 1 }}
                            transition={{ delay: 0.5 + i * 0.05 }}
                            whileHover={{ scale: 1.05 }}
                          >
                            {tech}
                          </motion.span>
                        ))}
                      </motion.div>
                    )}
                    
                    {/* CTA Button */}
                    {activeProject.project_link && (
                      <motion.a 
                        href={activeProject.project_link} 
                        target={activeProject.project_link.startsWith('http') ? "_blank" : "_self"}
                        rel="noopener noreferrer"
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.55 }}
                        whileHover={{ scale: 1.03, boxShadow: "0 0 30px hsl(var(--primary) / 0.4)" }}
                        whileTap={{ scale: 0.98 }}
                        className="inline-flex items-center gap-3 px-6 py-3 bg-primary hover:bg-primary/90 text-white rounded-full transition-all shadow-lg shadow-primary/25"
                      >
                        <span className="font-semibold text-sm">View Project</span>
                        <motion.div
                          animate={{ x: [0, 3, 0] }}
                          transition={{ duration: 1.5, repeat: Infinity }}
                        >
                          <ExternalLink className="w-4 h-4" />
                        </motion.div>
                      </motion.a>
                    )}
                  </motion.div>
                </div>
                </div>
              </div>
            </motion.div>
          </AnimatePresence>

          {/* Mobile Navigation */}
          <div className="flex md:hidden justify-center gap-4 mt-6">
            <motion.button
              whileTap={{ scale: 0.9 }}
              onClick={prevProject}
              className="p-3 rounded-full bg-white/5 border border-white/10 active:bg-primary/20"
            >
              <ChevronLeft className="w-5 h-5 text-white" />
            </motion.button>
            <motion.button
              whileTap={{ scale: 0.9 }}
              onClick={nextProject}
              className="p-3 rounded-full bg-white/5 border border-white/10 active:bg-primary/20"
            >
              <ChevronRight className="w-5 h-5 text-white" />
            </motion.button>
          </div>
        </div>

        {/* Project Thumbnails Grid with 3D Cards */}
        <motion.div 
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3 md:gap-4"
          style={{ perspective: "1000px" }}
        >
          {projects.map((project, index) => (
            <Thumbnail3D
              key={project.id}
              project={project}
              index={index}
              isActive={activeIndex === index}
              isHovered={hoveredCard === index}
              onClick={() => goToProject(index)}
              onHover={() => setHoveredCard(index)}
              onLeave={() => setHoveredCard(null)}
            />
          ))}
        </motion.div>

        {/* Progress indicators with animated bar */}
        <div className="flex justify-center gap-2 mt-8">
          {projects.map((_, index) => (
            <motion.button
              key={index}
              onClick={() => goToProject(index)}
              className="relative h-1.5 rounded-full overflow-hidden transition-all duration-300"
              style={{ width: activeIndex === index ? 40 : 8 }}
              whileHover={{ scale: 1.2 }}
            >
              <div className={`absolute inset-0 ${
                activeIndex === index ? 'bg-white/20' : 'bg-white/20 hover:bg-white/40'
              }`} />
              {activeIndex === index && isAutoPlaying && (
                <motion.div
                  className="absolute inset-y-0 left-0 bg-gradient-to-r from-primary to-cyan-400"
                  style={{ width: `${progress}%` }}
                />
              )}
              {activeIndex === index && !isAutoPlaying && (
                <div className="absolute inset-0 bg-gradient-to-r from-primary to-cyan-400" />
              )}
            </motion.button>
          ))}
        </div>
      </div>
    </section>
  );
};

export default Portfolio3D;
