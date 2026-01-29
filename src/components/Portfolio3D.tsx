import { useEffect, useState, useRef } from "react";
import { motion, useScroll, useTransform, useSpring, AnimatePresence } from "framer-motion";
import { supabase } from "@/integrations/supabase/client";
import { ArrowUpRight, Sparkles, ExternalLink } from "lucide-react";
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

const Portfolio3D = () => {
  const [projects, setProjects] = useState<Project[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);
  const isMobile = useIsMobile();
  const targetRef = useRef<HTMLDivElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  // Viewport scroll + measured section range (avoids useScroll target-ref hydration crashes)
  const { scrollY } = useScroll();
  const [scrollRange, setScrollRange] = useState<{ start: number; end: number }>({
    start: 0,
    end: 1,
  });
  
  // Convert viewport scroll to section progress (0..1)
  const scrollYProgress = useTransform(
    scrollY,
    [scrollRange.start, scrollRange.end],
    [0, 1]
  );

  // Smoother spring physics for horizontal scroll
  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 80,
    damping: 30,
    restDelta: 0.001
  });

  // Calculate horizontal scroll based on content
  const x = useTransform(smoothProgress, [0, 1], ["0%", "-70%"]);
  
  // Background parallax
  const bgY = useTransform(scrollYProgress, [0, 1], ["0%", "20%"]);
  const bgScale = useTransform(scrollYProgress, [0, 0.5, 1], [1, 1.1, 1]);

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

  // Measure section position for desktop horizontal scroll mapping
  useEffect(() => {
    if (isMobile || isLoading) return;

    const measure = () => {
      const el = targetRef.current;
      if (!el) return;

      const rect = el.getBoundingClientRect();
      const top = rect.top + window.scrollY;
      const height = rect.height;
      const start = top;
      const end = Math.max(start + 1, top + height - window.innerHeight);
      setScrollRange({ start, end });
    };

    // Run now + on resize (and once after layout settles)
    measure();
    const t = window.setTimeout(measure, 50);
    window.addEventListener("resize", measure);
    return () => {
      window.clearTimeout(t);
      window.removeEventListener("resize", measure);
    };
  }, [isMobile, isLoading, projects.length]);

  // Loading state
  if (isLoading) {
    return (
      <section className="min-h-screen bg-slate-950 flex items-center justify-center">
        <motion.div 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="flex flex-col items-center gap-4"
        >
          <div className="w-12 h-12 border-2 border-primary border-t-transparent rounded-full animate-spin" />
          <span className="text-white/50 font-mono text-sm">Loading projects...</span>
        </motion.div>
      </section>
    );
  }

  // Empty state
  if (projects.length === 0) {
    return (
      <section className="min-h-screen bg-slate-950 flex items-center justify-center overflow-hidden">
        <div className="absolute inset-0">
          <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-primary/20 rounded-full blur-[120px] animate-pulse" />
          <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-accent/20 rounded-full blur-[120px] animate-pulse" style={{ animationDelay: "1s" }} />
        </div>
        
        <motion.div 
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          className="text-center px-6 relative z-10"
        >
          <span className="text-primary font-mono mb-4 block text-sm">// SELECTED WORK</span>
          <h2 className="text-fluid-2xl md:text-fluid-3xl font-black text-white leading-none mb-4">
            COMING SOON
          </h2>
          <p className="text-white/50 max-w-md mx-auto">
            We're curating our best work. Check back soon for stunning case studies.
          </p>
        </motion.div>
      </section>
    );
  }

  // Mobile: Cinematic vertical cards
  if (isMobile) {
    return (
      <section id="portfolio" className="section-spacing bg-slate-950 relative overflow-hidden">
        {/* Background */}
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[500px] h-[500px] bg-primary/10 rounded-full blur-[150px]" />
        </div>
        
        <div className="section-container relative z-10">
          {/* Header */}
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="mb-10"
          >
            <span className="inline-flex items-center gap-2 text-primary font-mono mb-4 text-xs">
              <Sparkles className="w-3.5 h-3.5" />
              SELECTED WORK
            </span>
            <h2 className="text-fluid-2xl font-black text-white leading-none">
              CASE <span className="text-gradient">STUDIES</span>
            </h2>
          </motion.div>

          {/* Mobile Cards */}
          <div className="space-y-6">
            {projects.map((project, index) => (
              <motion.div 
                key={project.id}
                initial={{ opacity: 0, y: 50 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-50px" }}
                transition={{ duration: 0.6, delay: index * 0.1 }}
                className="group relative aspect-[4/3] rounded-2xl overflow-hidden"
              >
                {/* Card glow */}
                <div className="absolute -inset-0.5 bg-gradient-to-r from-primary/40 via-cyan-500/40 to-primary/40 rounded-2xl blur-lg opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                
                {/* Card */}
                <div className="relative h-full bg-slate-900 rounded-2xl overflow-hidden border border-white/10">
                  <img 
                    src={project.image_url || "/placeholder.svg"} 
                    alt={project.title}
                    loading="lazy"
                    className="absolute inset-0 w-full h-full object-cover opacity-60 group-hover:opacity-40 group-hover:scale-105 transition-all duration-700"
                  />
                  
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/60 to-transparent" />
                  
                  <div className="absolute inset-0 p-5 flex flex-col justify-end">
                    <span className="inline-block self-start px-2 py-0.5 text-[10px] font-mono text-primary bg-primary/10 border border-primary/20 rounded-full mb-2">
                      {project.category}
                    </span>
                    <h3 className="text-xl font-bold text-white mb-2">{project.title}</h3>
                    
                    <div className="flex flex-wrap gap-1.5 mb-3">
                      {project.tech_stack?.slice(0, 3).map((tech) => (
                        <span key={tech} className="px-2 py-0.5 text-[10px] border border-white/20 rounded-full text-white/70">
                          {tech}
                        </span>
                      ))}
                    </div>
                    
                    {project.project_link && (
                      <a 
                        href={project.project_link} 
                        target="_blank" 
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-2 text-white text-sm group/link"
                      >
                        <span className="border-b border-white/30 group-hover/link:border-primary group-hover/link:text-primary transition-colors">
                          View Project
                        </span>
                        <ArrowUpRight className="w-4 h-4" />
                      </a>
                    )}
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>
    );
  }

  // Desktop: Horizontal cinematic scroll
  return (
    <section id="portfolio" ref={targetRef} className="relative h-[250vh] bg-slate-950 overflow-hidden">
      {/* Cinematic background */}
      <motion.div 
        style={{ y: bgY, scale: bgScale }}
        className="absolute inset-0 pointer-events-none"
      >
        <div className="absolute top-1/4 left-1/3 w-[600px] h-[600px] bg-primary/15 rounded-full blur-[150px]" />
        <div className="absolute bottom-1/4 right-1/3 w-[500px] h-[500px] bg-cyan-500/10 rounded-full blur-[120px]" />
        
        {/* Film grain overlay */}
        <div className="absolute inset-0 opacity-[0.03] mix-blend-overlay"
          style={{
            backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 400 400' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noiseFilter'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noiseFilter)'/%3E%3C/svg%3E")`
          }}
        />
      </motion.div>

      {/* Sticky container */}
      <div className="sticky top-0 h-screen flex items-center overflow-hidden">
        <motion.div 
          ref={containerRef}
          style={{ x }} 
          className="flex items-center gap-8 lg:gap-16 pl-8 lg:pl-20 pr-[30vw]"
        >
          {/* Intro panel */}
          <motion.div 
            initial={{ opacity: 0, x: -50 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.8, delay: 0.2 }}
            className="w-[45vw] lg:w-[35vw] shrink-0 flex flex-col justify-center pr-8"
          >
            <span className="inline-flex items-center gap-2 text-primary font-mono mb-6 text-sm">
              <Sparkles className="w-4 h-4" />
              SELECTED WORK
            </span>
            <h2 className="text-5xl lg:text-6xl xl:text-7xl font-black text-white leading-[0.95] mb-6">
              CASE<br/>
              <span className="text-gradient">STUDIES</span>
            </h2>
            <p className="text-white/50 max-w-sm text-base lg:text-lg leading-relaxed mb-8">
              Explore our portfolio of transformative digital experiences.
            </p>
            
            <motion.div 
              animate={{ x: [0, 10, 0] }}
              transition={{ duration: 2, repeat: Infinity }}
              className="flex items-center gap-3 text-white/30"
            >
              <span className="text-sm font-mono">Scroll to explore</span>
              <ArrowUpRight className="w-4 h-4 rotate-45" />
            </motion.div>
          </motion.div>

          {/* Project cards */}
          {projects.map((project, index) => (
            <motion.div 
              key={project.id}
              initial={{ opacity: 0, scale: 0.9 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true, margin: "-100px" }}
              transition={{ duration: 0.5 }}
              onMouseEnter={() => setHoveredIndex(index)}
              onMouseLeave={() => setHoveredIndex(null)}
              className="group relative h-[70vh] w-[50vw] lg:w-[40vw] shrink-0"
            >
              {/* Card glow */}
              <AnimatePresence>
                {hoveredIndex === index && (
                  <motion.div 
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="absolute -inset-4 bg-gradient-to-r from-primary/20 via-cyan-500/20 to-primary/20 rounded-3xl blur-2xl"
                  />
                )}
              </AnimatePresence>
              
              {/* Card */}
              <div className="relative h-full w-full bg-slate-900/90 backdrop-blur-sm rounded-2xl lg:rounded-3xl overflow-hidden border border-white/10 group-hover:border-primary/30 transition-colors duration-500 shadow-2xl">
                
                {/* Image */}
                <motion.div 
                  className="absolute inset-0"
                  animate={{ scale: hoveredIndex === index ? 1.05 : 1 }}
                  transition={{ duration: 0.6 }}
                >
                  <img 
                    src={project.image_url || "/placeholder.svg"} 
                    alt={project.title}
                    loading="lazy"
                    className="w-full h-full object-cover opacity-50 group-hover:opacity-30 transition-opacity duration-500"
                  />
                </motion.div>
                
                {/* Overlays */}
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/50 to-transparent" />
                <div className="absolute inset-0 bg-gradient-to-r from-slate-950/40 via-transparent to-slate-950/40" />
                
                {/* Top border glow */}
                <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-primary/40 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                
                {/* Project number */}
                <div className="absolute top-6 right-6 lg:top-8 lg:right-8">
                  <span className="font-mono text-5xl lg:text-6xl font-black text-white/5 group-hover:text-primary/10 transition-colors duration-500">
                    {String(index + 1).padStart(2, '0')}
                  </span>
                </div>
                
                {/* Content */}
                <div className="absolute inset-0 p-6 lg:p-10 flex flex-col justify-end">
                  {/* Category */}
                  <motion.span 
                    initial={{ opacity: 0, y: 10 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    className="inline-flex items-center gap-1.5 self-start px-3 py-1 text-xs font-mono text-primary bg-primary/10 border border-primary/20 rounded-full mb-4"
                  >
                    <span className="w-1.5 h-1.5 bg-primary rounded-full animate-pulse" />
                    {project.category}
                  </motion.span>
                  
                  {/* Title */}
                  <h3 className="text-2xl lg:text-3xl xl:text-4xl font-bold text-white mb-3 leading-tight">
                    {project.title}
                  </h3>
                  
                  {/* Description */}
                  {project.description && (
                    <p className="text-white/50 text-sm lg:text-base mb-5 line-clamp-2 max-w-lg">
                      {project.description}
                    </p>
                  )}
                  
                  {/* Tech stack */}
                  <div className="flex flex-wrap gap-2 mb-6">
                    {project.tech_stack?.map((tech, i) => (
                      <motion.span 
                        key={tech}
                        initial={{ opacity: 0, y: 10 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        transition={{ delay: i * 0.05 }}
                        className="px-3 py-1 text-xs border border-white/15 rounded-full text-white/70 backdrop-blur-sm hover:border-primary/40 hover:text-white transition-colors"
                      >
                        {tech}
                      </motion.span>
                    ))}
                  </div>
                  
                  {/* CTA */}
                  {project.project_link && (
                    <motion.a 
                      href={project.project_link} 
                      target="_blank" 
                      rel="noopener noreferrer"
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                      className="inline-flex items-center gap-3 self-start px-6 py-3 bg-white/10 hover:bg-primary text-white rounded-full border border-white/10 hover:border-primary transition-all duration-300 backdrop-blur-sm group/btn"
                    >
                      <span className="font-medium text-sm">View Project</span>
                      <ExternalLink className="w-4 h-4 group-hover/btn:translate-x-0.5 group-hover/btn:-translate-y-0.5 transition-transform" />
                    </motion.a>
                  )}
                </div>
              </div>
            </motion.div>
          ))}
          
          {/* End panel */}
          <motion.div 
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            transition={{ delay: 0.2 }}
            className="w-[35vw] lg:w-[30vw] shrink-0 flex flex-col justify-center items-center text-center px-8"
          >
            <Sparkles className="w-8 h-8 text-primary mb-6" />
            <h3 className="text-3xl lg:text-4xl font-bold text-white mb-4">
              Let's Build<br/>
              <span className="text-gradient">Together</span>
            </h3>
            <p className="text-white/50 mb-8 max-w-xs">
              Ready to transform your vision into reality?
            </p>
            <a 
              href="#contact"
              className="px-8 py-4 bg-primary text-white font-semibold rounded-full hover:bg-primary/90 transition-all hover:scale-105 shadow-lg shadow-primary/25"
            >
              Start a Project
            </a>
          </motion.div>
        </motion.div>
      </div>
    </section>
  );
};

export default Portfolio3D;
