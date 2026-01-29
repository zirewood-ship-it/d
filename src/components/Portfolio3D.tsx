import { useEffect, useState, useRef } from "react";
import { motion, useScroll, useTransform, useSpring, useMotionValue } from "framer-motion";
import { supabase } from "@/integrations/supabase/client";
import { ArrowUpRight, Sparkles } from "lucide-react";

const Portfolio3D = () => {
  const [projects, setProjects] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isMobile, setIsMobile] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);
  const targetRef = useRef<HTMLDivElement>(null);
  
  // Check for mobile viewport
  useEffect(() => {
    const checkMobile = () => setIsMobile(window.innerWidth < 768);
    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  // Track scroll progress of the section
  const { scrollYProgress } = useScroll({
    target: targetRef,
    offset: ["start start", "end end"]
  });

  // Smoother spring physics for horizontal scroll
  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 100,
    damping: 30,
    restDelta: 0.001
  });

  // Map vertical scroll to horizontal movement (percentage of container width)
  const x = useTransform(smoothProgress, [0, 1], ["0%", "-75%"]);
  
  // Background parallax effect
  const bgY = useTransform(scrollYProgress, [0, 1], ["0%", "30%"]);
  const bgOpacity = useTransform(scrollYProgress, [0, 0.5, 1], [0.3, 0.6, 0.3]);

  useEffect(() => {
    const fetchProjects = async () => {
      const { data } = await supabase.from("projects").select("*").order("created_at", { ascending: false });
      if (data) setProjects(data);
      setIsLoading(false);
    };
    fetchProjects();
  }, []);

  // Update active index based on scroll
  useEffect(() => {
    const unsubscribe = scrollYProgress.on("change", (latest) => {
      const index = Math.floor(latest * (projects.length + 1));
      setActiveIndex(Math.min(index, projects.length));
    });
    return () => unsubscribe();
  }, [scrollYProgress, projects.length]);

  if (isLoading) {
    return (
      <section ref={targetRef} className="relative min-h-screen bg-slate-950 flex items-center justify-center">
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

  if (projects.length === 0) {
    return (
      <section ref={targetRef} className="relative min-h-screen bg-slate-950 flex items-center justify-center overflow-hidden">
        {/* Animated background */}
        <div className="absolute inset-0">
          <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-primary/20 rounded-full blur-[120px] animate-pulse" />
          <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-accent/20 rounded-full blur-[120px] animate-pulse delay-1000" />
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

  // Mobile: Vertical scroll layout with enhanced cards
  if (isMobile) {
    return (
      <section id="portfolio" className="section-spacing bg-slate-950 relative overflow-hidden">
        {/* Background Effects */}
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[600px] h-[600px] bg-primary/10 rounded-full blur-[150px]" />
        </div>
        
        <div className="section-container relative z-10">
          {/* Section Header */}
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="mb-8 sm:mb-12"
          >
            <span className="inline-flex items-center gap-2 text-primary font-mono mb-3 text-xs sm:text-sm">
              <Sparkles className="w-3.5 h-3.5" />
              SELECTED WORK
            </span>
            <h2 className="text-fluid-2xl font-black text-white leading-none">
              CASE <span className="text-gradient">STUDIES</span>
            </h2>
          </motion.div>

          {/* Vertical Project Cards */}
          <div className="space-y-6">
            {projects.map((project, index) => (
              <motion.div 
                key={project.id}
                initial={{ opacity: 0, y: 40, scale: 0.95 }}
                whileInView={{ opacity: 1, y: 0, scale: 1 }}
                viewport={{ once: true, margin: "-50px" }}
                transition={{ duration: 0.6, delay: index * 0.1 }}
                className="group relative aspect-[4/3] sm:aspect-video rounded-2xl overflow-hidden"
              >
                {/* Glow Effect */}
                <div className="absolute -inset-1 bg-gradient-to-r from-primary/30 via-accent/30 to-primary/30 rounded-2xl blur-xl opacity-0 group-hover:opacity-60 transition-opacity duration-500" />
                
                {/* Card Container */}
                <div className="relative h-full bg-slate-900 rounded-2xl overflow-hidden border border-white/10 group-hover:border-primary/30 transition-colors duration-500">
                  {/* Image */}
                  <img 
                    src={project.image_url || "/placeholder.svg"} 
                    alt={project.title}
                    loading="lazy"
                    className="absolute inset-0 w-full h-full object-cover opacity-70 group-hover:opacity-50 group-hover:scale-110 transition-all duration-700"
                  />
                  
                  {/* Gradient Overlay */}
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/60 to-transparent" />
                  
                  {/* Animated Border */}
                  <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500">
                    <div className="absolute top-0 left-0 w-full h-px bg-gradient-to-r from-transparent via-primary to-transparent" />
                    <div className="absolute bottom-0 left-0 w-full h-px bg-gradient-to-r from-transparent via-accent to-transparent" />
                  </div>
                  
                  {/* Content */}
                  <div className="absolute inset-0 p-5 sm:p-6 flex flex-col justify-end">
                    <motion.div
                      initial={{ y: 10, opacity: 0 }}
                      whileInView={{ y: 0, opacity: 1 }}
                      transition={{ delay: 0.2 }}
                    >
                      <span className="inline-block px-2 py-0.5 text-[10px] sm:text-xs font-mono text-primary bg-primary/10 border border-primary/20 rounded-full mb-2">
                        {project.category}
                      </span>
                      <h3 className="text-xl sm:text-2xl font-bold text-white mb-3">{project.title}</h3>
                      
                      <div className="flex flex-wrap gap-1.5 mb-4">
                        {project.tech_stack?.slice(0, 4).map((tech: string, i: number) => (
                          <motion.span 
                            key={tech} 
                            initial={{ opacity: 0, x: -10 }}
                            whileInView={{ opacity: 1, x: 0 }}
                            transition={{ delay: 0.3 + i * 0.05 }}
                            className="px-2 py-0.5 text-[10px] sm:text-xs border border-white/20 rounded-full text-white/80 backdrop-blur-sm"
                          >
                            {tech}
                          </motion.span>
                        ))}
                      </div>
                      
                      {project.project_link && (
                        <a 
                          href={project.project_link} 
                          target="_blank" 
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-2 text-white text-sm group/link"
                        >
                          <span className="border-b border-white/50 group-hover/link:border-primary group-hover/link:text-primary transition-colors">
                            View Project
                          </span>
                          <ArrowUpRight className="w-4 h-4 group-hover/link:translate-x-0.5 group-hover/link:-translate-y-0.5 transition-transform" />
                        </a>
                      )}
                    </motion.div>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>
    );
  }

  // Desktop: Enhanced Horizontal scroll layout
  return (
    <section id="portfolio" ref={targetRef} className="relative h-[300vh] bg-slate-950 overflow-hidden">
      {/* Animated Background Elements */}
      <motion.div 
        style={{ y: bgY, opacity: bgOpacity }}
        className="absolute inset-0 pointer-events-none"
      >
        <div className="absolute top-1/4 left-1/4 w-[600px] h-[600px] bg-primary/20 rounded-full blur-[150px]" />
        <div className="absolute bottom-1/4 right-1/3 w-[500px] h-[500px] bg-accent/15 rounded-full blur-[120px]" />
        <div className="absolute top-1/2 right-1/4 w-[400px] h-[400px] bg-primary/10 rounded-full blur-[100px]" />
      </motion.div>
      
      {/* Floating particles */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        {[...Array(20)].map((_, i) => (
          <motion.div
            key={i}
            className="absolute w-1 h-1 bg-white/20 rounded-full"
            style={{
              left: `${Math.random() * 100}%`,
              top: `${Math.random() * 100}%`,
            }}
            animate={{
              y: [0, -100, 0],
              opacity: [0, 1, 0],
            }}
            transition={{
              duration: 5 + Math.random() * 5,
              repeat: Infinity,
              delay: Math.random() * 5,
            }}
          />
        ))}
      </div>

      {/* Progress Indicator */}
      <div className="fixed top-1/2 right-8 -translate-y-1/2 z-50 hidden lg:flex flex-col gap-2">
        {[...Array(projects.length + 1)].map((_, i) => (
          <motion.div
            key={i}
            className={`w-2 h-2 rounded-full transition-all duration-300 ${
              activeIndex === i ? 'bg-primary scale-150' : 'bg-white/20'
            }`}
          />
        ))}
      </div>

      {/* Sticky Container */}
      <div className="sticky top-0 flex h-screen items-center overflow-hidden">
        {/* Horizontal Moving Layer */}
        <motion.div style={{ x }} className="flex gap-12 lg:gap-20 px-8 lg:px-16">
          
          {/* Intro Card */}
          <motion.div 
            className="w-[40vw] lg:w-[35vw] shrink-0 flex flex-col justify-center relative"
            initial={{ opacity: 0, x: -50 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.8 }}
          >
            {/* Decorative elements */}
            <div className="absolute -left-8 top-1/2 -translate-y-1/2 w-px h-32 bg-gradient-to-b from-transparent via-primary to-transparent" />
            
            <span className="inline-flex items-center gap-2 text-primary font-mono mb-6 text-sm">
              <Sparkles className="w-4 h-4" />
              SELECTED WORK
            </span>
            <h2 className="text-6xl lg:text-7xl xl:text-8xl font-black text-white leading-[0.9] mb-6">
              CASE<br/>
              <span className="text-gradient">STUDIES</span>
            </h2>
            <p className="text-white/50 max-w-md text-lg leading-relaxed">
              Explore our portfolio of transformative digital experiences and innovative solutions.
            </p>
            
            {/* Scroll indicator */}
            <motion.div 
              className="mt-12 flex items-center gap-3 text-white/40"
              animate={{ x: [0, 10, 0] }}
              transition={{ duration: 2, repeat: Infinity }}
            >
              <span className="text-sm font-mono">Scroll to explore</span>
              <ArrowUpRight className="w-4 h-4 rotate-45" />
            </motion.div>
          </motion.div>

          {/* Project Cards */}
          {projects.map((project, index) => (
            <motion.div 
              key={project.id}
              className="group relative h-[65vh] lg:h-[75vh] w-[70vw] md:w-[55vw] lg:w-[45vw] shrink-0"
              initial={{ opacity: 0, scale: 0.9 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true, margin: "-100px" }}
              transition={{ duration: 0.6 }}
            >
              {/* Card Glow Effect */}
              <div className="absolute -inset-4 bg-gradient-to-r from-primary/20 via-accent/20 to-primary/20 rounded-3xl blur-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-700" />
              
              {/* Card Container */}
              <div className="relative h-full w-full bg-slate-900/80 backdrop-blur-sm rounded-2xl lg:rounded-3xl overflow-hidden border border-white/10 group-hover:border-primary/40 transition-all duration-500 shadow-2xl">
                
                {/* Image with parallax effect */}
                <motion.img 
                  src={project.image_url || "/placeholder.svg"} 
                  alt={project.title}
                  loading="lazy"
                  className="absolute inset-0 w-full h-full object-cover transition-all duration-700 group-hover:scale-110"
                  style={{ opacity: 0.6 }}
                  whileHover={{ opacity: 0.4 }}
                />
                
                {/* Gradient Overlays */}
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/40 to-transparent" />
                <div className="absolute inset-0 bg-gradient-to-r from-slate-950/30 via-transparent to-slate-950/30 opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                
                {/* Top decorative line */}
                <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-primary/50 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                
                {/* Project Number */}
                <div className="absolute top-6 right-6 lg:top-8 lg:right-8">
                  <span className="font-mono text-6xl lg:text-7xl font-black text-white/5 group-hover:text-primary/10 transition-colors duration-500">
                    {String(index + 1).padStart(2, '0')}
                  </span>
                </div>
                
                {/* Content */}
                <div className="absolute inset-0 p-6 md:p-8 lg:p-10 flex flex-col justify-end">
                  <motion.div 
                    className="transform"
                    initial={{ y: 20, opacity: 0 }}
                    whileInView={{ y: 0, opacity: 1 }}
                    transition={{ delay: 0.2 }}
                  >
                    {/* Category Badge */}
                    <span className="inline-flex items-center gap-1.5 px-3 py-1 text-xs font-mono text-primary bg-primary/10 border border-primary/20 rounded-full mb-4 backdrop-blur-sm">
                      <span className="w-1.5 h-1.5 bg-primary rounded-full animate-pulse" />
                      {project.category}
                    </span>
                    
                    {/* Title */}
                    <h3 className="text-2xl md:text-3xl lg:text-4xl xl:text-5xl font-bold text-white mb-4 leading-tight">
                      {project.title}
                    </h3>
                    
                    {/* Description (if available) */}
                    {project.description && (
                      <p className="text-white/60 text-sm lg:text-base mb-6 max-w-lg line-clamp-2 opacity-0 group-hover:opacity-100 transition-opacity duration-500">
                        {project.description}
                      </p>
                    )}
                    
                    {/* Tech Stack */}
                    <div className="flex flex-wrap gap-2 mb-6 lg:mb-8">
                      {project.tech_stack?.map((tech: string, i: number) => (
                        <motion.span 
                          key={tech} 
                          initial={{ opacity: 0, y: 10 }}
                          whileInView={{ opacity: 1, y: 0 }}
                          transition={{ delay: 0.3 + i * 0.05 }}
                          className="px-3 py-1 text-xs border border-white/20 rounded-full text-white/80 backdrop-blur-sm hover:border-primary/50 hover:text-primary transition-colors"
                        >
                          {tech}
                        </motion.span>
                      ))}
                    </div>
                    
                    {/* CTA Button */}
                    {project.project_link && (
                      <motion.a 
                        href={project.project_link} 
                        target="_blank" 
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-3 px-5 py-2.5 bg-white/10 hover:bg-primary text-white rounded-full border border-white/20 hover:border-primary transition-all duration-300 group/btn backdrop-blur-sm"
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.98 }}
                      >
                        <span className="font-medium">View Live Project</span>
                        <ArrowUpRight className="w-4 h-4 group-hover/btn:translate-x-0.5 group-hover/btn:-translate-y-0.5 transition-transform" />
                      </motion.a>
                    )}
                  </motion.div>
                </div>
              </div>
            </motion.div>
          ))}
          
          {/* End Card */}
          <motion.div 
            className="w-[35vw] lg:w-[30vw] shrink-0 flex flex-col justify-center items-center text-center"
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            transition={{ delay: 0.3 }}
          >
            <Sparkles className="w-8 h-8 text-primary mb-6" />
            <h3 className="text-3xl lg:text-4xl font-bold text-white mb-4">
              Let's Build Something<br />
              <span className="text-gradient">Amazing</span>
            </h3>
            <p className="text-white/50 mb-8 max-w-sm">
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
