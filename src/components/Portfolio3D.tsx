import { useEffect, useState, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { supabase } from "@/integrations/supabase/client";
import { ArrowUpRight, Sparkles, ExternalLink, ChevronLeft, ChevronRight, Play, Pause } from "lucide-react";
import { useIsMobile } from "@/hooks/use-mobile";

interface Project {
  id: string;
  title: string;
  category: string;
  description: string | null;
  image_url: string | null;
  project_link: string | null;
  tech_stack: string[] | null;
}

const AUTOPLAY_INTERVAL = 5000; // 5 seconds

const Portfolio3D = () => {
  const [projects, setProjects] = useState<Project[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [activeIndex, setActiveIndex] = useState(0);
  const [hoveredCard, setHoveredCard] = useState<number | null>(null);
  const [isAutoPlaying, setIsAutoPlaying] = useState(true);
  const [progress, setProgress] = useState(0);
  const isMobile = useIsMobile();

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
          setActiveIndex((current) => (current + 1) % projects.length);
          return 0;
        }
        return prev + (100 / (AUTOPLAY_INTERVAL / 50));
      });
    }, 50);

    return () => clearInterval(progressInterval);
  }, [isAutoPlaying, projects.length, activeIndex]);

  const nextProject = useCallback(() => {
    setActiveIndex((prev) => (prev + 1) % projects.length);
    setProgress(0);
  }, [projects.length]);

  const prevProject = useCallback(() => {
    setActiveIndex((prev) => (prev - 1 + projects.length) % projects.length);
    setProgress(0);
  }, [projects.length]);

  const goToProject = useCallback((index: number) => {
    setActiveIndex(index);
    setProgress(0);
  }, []);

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
            <div className="w-12 h-12 border-2 border-primary border-t-transparent rounded-full animate-spin" />
            <span className="text-white/50 font-mono text-sm">Loading projects...</span>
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
          <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-primary/20 rounded-full blur-[120px] animate-pulse" />
          <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-cyan-500/20 rounded-full blur-[120px] animate-pulse" style={{ animationDelay: "1s" }} />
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
      {/* Artistic Background */}
      <div className="absolute inset-0 pointer-events-none">
        {/* Gradient orbs */}
        <motion.div 
          animate={{ 
            x: [0, 30, 0], 
            y: [0, -20, 0],
          }}
          transition={{ duration: 15, repeat: Infinity, ease: "easeInOut" }}
          className="absolute top-1/4 left-1/4 w-[400px] md:w-[600px] aspect-square bg-primary/20 rounded-full blur-[150px]" 
        />
        <motion.div 
          animate={{ 
            x: [0, -20, 0], 
            y: [0, 30, 0],
          }}
          transition={{ duration: 12, repeat: Infinity, ease: "easeInOut" }}
          className="absolute bottom-1/4 right-1/4 w-[300px] md:w-[500px] aspect-square bg-cyan-500/15 rounded-full blur-[120px]" 
        />
        
        {/* Artistic lines */}
        <svg className="absolute inset-0 w-full h-full opacity-10" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <pattern id="grid" width="60" height="60" patternUnits="userSpaceOnUse">
              <path d="M 60 0 L 0 0 0 60" fill="none" stroke="white" strokeWidth="0.5" />
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill="url(#grid)" />
        </svg>
      </div>

      <div className="section-container relative z-10">
        {/* Header */}
        <motion.div 
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-12 md:mb-16"
        >
          <span className="inline-flex items-center gap-2 text-primary font-mono mb-4 text-xs sm:text-sm">
            <Sparkles className="w-4 h-4" />
            SELECTED WORK
          </span>
          <h2 className="text-fluid-2xl md:text-fluid-3xl font-black text-white leading-none mb-4">
            CASE <span className="text-gradient">STUDIES</span>
          </h2>
          <p className="text-white/50 max-w-lg mx-auto text-sm md:text-base">
            Transformative digital experiences crafted with precision
          </p>
        </motion.div>

        {/* Autoplay Controls + Navigation */}
        <div className="relative mb-12">
          {/* Autoplay toggle */}
          <div className="flex justify-center mb-6">
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => setIsAutoPlaying(!isAutoPlaying)}
              className={`flex items-center gap-2 px-4 py-2 rounded-full border transition-all ${
                isAutoPlaying 
                  ? 'bg-primary/10 border-primary/30 text-primary' 
                  : 'bg-white/5 border-white/10 text-white/60 hover:text-white'
              }`}
            >
              {isAutoPlaying ? (
                <>
                  <Pause className="w-4 h-4" />
                  <span className="text-xs font-mono">Auto-playing</span>
                </>
              ) : (
                <>
                  <Play className="w-4 h-4" />
                  <span className="text-xs font-mono">Play slideshow</span>
                </>
              )}
            </motion.button>
          </div>

          {/* Navigation Arrows - Desktop */}
          <div className="hidden md:flex absolute -left-4 lg:-left-8 top-1/2 -translate-y-1/2 z-20">
            <motion.button
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.95 }}
              onClick={prevProject}
              className="p-3 rounded-full bg-white/5 border border-white/10 hover:bg-white/10 hover:border-primary/50 transition-all"
            >
              <ChevronLeft className="w-5 h-5 text-white" />
            </motion.button>
          </div>
          <div className="hidden md:flex absolute -right-4 lg:-right-8 top-1/2 -translate-y-1/2 z-20">
            <motion.button
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.95 }}
              onClick={nextProject}
              className="p-3 rounded-full bg-white/5 border border-white/10 hover:bg-white/10 hover:border-primary/50 transition-all"
            >
              <ChevronRight className="w-5 h-5 text-white" />
            </motion.button>
          </div>

          {/* Featured Card */}
          <AnimatePresence mode="wait">
            <motion.div
              key={activeProject.id}
              initial={{ opacity: 0, y: 20, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -20, scale: 0.98 }}
              transition={{ duration: 0.5, ease: "easeOut" }}
              className="relative aspect-[16/9] md:aspect-[21/9] rounded-2xl md:rounded-3xl overflow-hidden group"
            >
              {/* Glow effect */}
              <div className="absolute -inset-1 bg-gradient-to-r from-primary/30 via-cyan-500/30 to-primary/30 rounded-3xl blur-xl opacity-50 group-hover:opacity-80 transition-opacity duration-500" />
              
              {/* Card */}
              <div className="relative h-full bg-slate-900/80 backdrop-blur-sm rounded-2xl md:rounded-3xl overflow-hidden border border-white/10 group-hover:border-primary/30 transition-all duration-500">
                {/* Image */}
                <img 
                  src={activeProject.image_url || "/placeholder.svg"} 
                  alt={activeProject.title}
                  className="absolute inset-0 w-full h-full object-cover opacity-40 group-hover:opacity-30 group-hover:scale-105 transition-all duration-700"
                />
                
                {/* Overlays */}
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/60 to-transparent" />
                <div className="absolute inset-0 bg-gradient-to-r from-slate-950/80 via-transparent to-slate-950/80" />
                
                {/* Project number */}
                <div className="absolute top-4 right-4 md:top-8 md:right-8">
                  <span className="font-mono text-4xl md:text-6xl font-black text-white/5 group-hover:text-primary/10 transition-colors">
                    {String(activeIndex + 1).padStart(2, '0')}
                  </span>
                </div>
                
                {/* Content */}
                <div className="absolute inset-0 p-6 md:p-10 lg:p-14 flex flex-col justify-end">
                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.2 }}
                  >
                    <span className="inline-flex items-center gap-1.5 px-3 py-1 text-xs font-mono text-primary bg-primary/10 border border-primary/20 rounded-full mb-4">
                      <span className="w-1.5 h-1.5 bg-primary rounded-full animate-pulse" />
                      {activeProject.category}
                    </span>
                    
                    <h3 className="text-2xl md:text-4xl lg:text-5xl font-bold text-white mb-4 leading-tight">
                      {activeProject.title}
                    </h3>
                    
                    {activeProject.description && (
                      <p className="text-white/60 text-sm md:text-base mb-6 max-w-2xl line-clamp-2">
                        {activeProject.description}
                      </p>
                    )}
                    
                    {activeProject.tech_stack && activeProject.tech_stack.length > 0 && (
                      <div className="flex flex-wrap gap-2 mb-6">
                        {activeProject.tech_stack.slice(0, 5).map((tech) => (
                          <span 
                            key={tech}
                            className="px-3 py-1 text-xs border border-white/15 rounded-full text-white/70 backdrop-blur-sm"
                          >
                            {tech}
                          </span>
                        ))}
                      </div>
                    )}
                    
                    {activeProject.project_link && (
                      <motion.a 
                        href={activeProject.project_link} 
                        target={activeProject.project_link.startsWith('http') ? "_blank" : "_self"}
                        rel="noopener noreferrer"
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.98 }}
                        className="inline-flex items-center gap-3 px-6 py-3 bg-primary hover:bg-primary/90 text-white rounded-full transition-all shadow-lg shadow-primary/25"
                      >
                        <span className="font-semibold text-sm">View Project</span>
                        <ExternalLink className="w-4 h-4" />
                      </motion.a>
                    )}
                  </motion.div>
                </div>
              </div>
            </motion.div>
          </AnimatePresence>

          {/* Mobile Navigation */}
          <div className="flex md:hidden justify-center gap-4 mt-6">
            <motion.button
              whileTap={{ scale: 0.95 }}
              onClick={prevProject}
              className="p-3 rounded-full bg-white/5 border border-white/10"
            >
              <ChevronLeft className="w-5 h-5 text-white" />
            </motion.button>
            <motion.button
              whileTap={{ scale: 0.95 }}
              onClick={nextProject}
              className="p-3 rounded-full bg-white/5 border border-white/10"
            >
              <ChevronRight className="w-5 h-5 text-white" />
            </motion.button>
          </div>
        </div>

        {/* Project Thumbnails Grid */}
        <motion.div 
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3 md:gap-4"
        >
          {projects.map((project, index) => (
            <motion.button
              key={project.id}
              onClick={() => goToProject(index)}
              onMouseEnter={() => setHoveredCard(index)}
              onMouseLeave={() => setHoveredCard(null)}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: index * 0.05 }}
              whileHover={{ 
                y: -8, 
                scale: 1.02,
                transition: { duration: 0.3, ease: "easeOut" }
              }}
              whileTap={{ scale: 0.98 }}
              className={`relative aspect-[4/3] rounded-xl overflow-hidden group cursor-pointer transition-all duration-300 ${
                activeIndex === index 
                  ? 'ring-2 ring-primary ring-offset-2 ring-offset-slate-950' 
                  : ''
              }`}
            >
              {/* Thumbnail image with enhanced hover */}
              <motion.img 
                src={project.image_url || "/placeholder.svg"} 
                alt={project.title}
                className="absolute inset-0 w-full h-full object-cover"
                animate={{
                  scale: hoveredCard === index ? 1.15 : 1,
                  filter: hoveredCard === index ? "brightness(0.8)" : "brightness(0.6)",
                }}
                transition={{ duration: 0.5, ease: "easeOut" }}
              />
              
              {/* Animated gradient overlay on hover */}
              <motion.div 
                className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/50 to-transparent"
                animate={{
                  opacity: hoveredCard === index ? 0.9 : 0.7,
                }}
              />
              
              {/* Shimmer effect on hover */}
              <motion.div
                className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent"
                initial={{ x: "-100%" }}
                animate={{ x: hoveredCard === index ? "100%" : "-100%" }}
                transition={{ duration: 0.6, ease: "easeInOut" }}
              />
              
              {/* Active indicator with animation */}
              {activeIndex === index && (
                <motion.div 
                  layoutId="activeIndicator"
                  className="absolute inset-0 border-2 border-primary rounded-xl"
                  transition={{ type: "spring", stiffness: 300, damping: 30 }}
                />
              )}
              
              {/* Pulsing corner glow on hover */}
              <AnimatePresence>
                {hoveredCard === index && (
                  <motion.div
                    initial={{ opacity: 0, scale: 0.5 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.5 }}
                    className="absolute -top-2 -right-2 w-16 h-16 bg-primary/30 rounded-full blur-xl"
                  />
                )}
              </AnimatePresence>
              
              {/* Content */}
              <div className="absolute inset-0 p-3 flex flex-col justify-end">
                <motion.span 
                  className="text-[10px] font-mono text-primary/80 mb-1 truncate"
                  animate={{
                    x: hoveredCard === index ? 4 : 0,
                  }}
                >
                  {project.category}
                </motion.span>
                <motion.h4 
                  className="text-xs sm:text-sm font-semibold text-white leading-tight line-clamp-2"
                  animate={{
                    x: hoveredCard === index ? 4 : 0,
                    color: hoveredCard === index ? "hsl(var(--primary))" : "#ffffff",
                  }}
                  transition={{ duration: 0.2 }}
                >
                  {project.title}
                </motion.h4>
                
                {/* View indicator on hover */}
                <motion.div
                  className="flex items-center gap-1 mt-2 text-primary"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ 
                    opacity: hoveredCard === index ? 1 : 0, 
                    y: hoveredCard === index ? 0 : 10 
                  }}
                  transition={{ duration: 0.2 }}
                >
                  <span className="text-[10px] font-mono">View</span>
                  <ArrowUpRight className="w-3 h-3" />
                </motion.div>
              </div>
            </motion.button>
          ))}
        </motion.div>

        {/* Progress indicators with autoplay bar */}
        <div className="flex justify-center gap-2 mt-8">
          {projects.map((_, index) => (
            <button
              key={index}
              onClick={() => goToProject(index)}
              className="relative h-1.5 rounded-full overflow-hidden transition-all duration-300"
              style={{ width: activeIndex === index ? 32 : 6 }}
            >
              <div className={`absolute inset-0 ${
                activeIndex === index ? 'bg-white/20' : 'bg-white/20 hover:bg-white/40'
              }`} />
              {activeIndex === index && isAutoPlaying && (
                <motion.div
                  className="absolute inset-y-0 left-0 bg-primary"
                  style={{ width: `${progress}%` }}
                />
              )}
              {activeIndex === index && !isAutoPlaying && (
                <div className="absolute inset-0 bg-primary" />
              )}
            </button>
          ))}
        </div>
      </div>
    </section>
  );
};

export default Portfolio3D;
