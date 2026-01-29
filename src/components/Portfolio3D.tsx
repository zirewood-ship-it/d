import { useEffect, useState, useRef } from "react";
import { motion, useScroll, useTransform } from "framer-motion";
import { supabase } from "@/integrations/supabase/client";
import { ArrowUpRight } from "lucide-react";

const Portfolio3D = () => {
  const [projects, setProjects] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isMobile, setIsMobile] = useState(false);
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

  // Map vertical scroll to horizontal movement
  const x = useTransform(scrollYProgress, [0, 1], ["1%", "-95%"]);

  useEffect(() => {
    const fetchProjects = async () => {
      const { data } = await supabase.from("projects").select("*").order("created_at", { ascending: false });
      if (data) setProjects(data);
      setIsLoading(false);
    };
    fetchProjects();
  }, []);

  if (isLoading) {
    return (
      <section ref={targetRef} className="relative min-h-screen bg-slate-950 flex items-center justify-center">
        <div className="text-white/50">Loading projects...</div>
      </section>
    );
  }

  if (projects.length === 0) {
    return (
      <section ref={targetRef} className="relative min-h-screen bg-slate-950 flex items-center justify-center">
        <div className="text-center px-6">
          <span className="text-primary font-mono mb-4 block text-sm">// SELECTED WORK</span>
          <h2 className="text-fluid-2xl md:text-fluid-3xl font-black text-white leading-none">
            COMING SOON
          </h2>
        </div>
      </section>
    );
  }

  // Mobile: Vertical scroll layout
  if (isMobile) {
    return (
      <section id="portfolio" className="section-spacing bg-slate-950">
        <div className="section-container">
          {/* Section Header */}
          <div className="mb-8 sm:mb-12">
            <span className="text-primary font-mono mb-2 block text-xs sm:text-sm">// SELECTED WORK</span>
            <h2 className="text-fluid-2xl font-black text-white leading-none">
              CASE STUDIES
            </h2>
          </div>

          {/* Vertical Project Cards */}
          <div className="space-y-6">
            {projects.map((project) => (
              <motion.div 
                key={project.id}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                className="group relative aspect-[4/3] sm:aspect-video bg-slate-900 rounded-2xl overflow-hidden border border-white/10"
              >
                {/* Image */}
                <img 
                  src={project.image_url || "/placeholder.svg"} 
                  alt={project.title}
                  loading="lazy"
                  className="absolute inset-0 w-full h-full object-cover opacity-60"
                />
                
                {/* Content Overlay */}
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/50 to-transparent" />
                <div className="absolute inset-0 p-5 sm:p-6 flex flex-col justify-end">
                  <span className="text-xs font-mono text-primary mb-1">{project.category}</span>
                  <h3 className="text-xl sm:text-2xl font-bold text-white mb-2">{project.title}</h3>
                  
                  <div className="flex flex-wrap gap-1.5 mb-4">
                    {project.tech_stack?.slice(0, 3).map((tech: string) => (
                      <span key={tech} className="px-2 py-0.5 text-[10px] sm:text-xs border border-white/20 rounded-full text-white/80">
                        {tech}
                      </span>
                    ))}
                  </div>
                  
                  {project.project_link && (
                    <a 
                      href={project.project_link} 
                      target="_blank" 
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 text-white text-sm border-b border-white pb-0.5 w-fit hover:text-primary hover:border-primary transition-colors"
                    >
                      View Project <ArrowUpRight className="w-3 h-3" />
                    </a>
                  )}
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>
    );
  }

  // Desktop: Horizontal scroll layout
  return (
    <section id="portfolio" ref={targetRef} className="relative h-[300vh] bg-slate-950">
      {/* Sticky Container: Stays fixed while you scroll down */}
      <div className="sticky top-0 flex h-screen items-center overflow-hidden">
        {/* Horizontal Moving Layer */}
        <motion.div style={{ x }} className="flex gap-8 lg:gap-16 px-6 lg:px-12">
          
          {/* Intro Card */}
          <div className="w-[35vw] lg:w-[30vw] shrink-0 flex flex-col justify-center">
            <span className="text-primary font-mono mb-4 text-sm">// SELECTED WORK</span>
            <h2 className="text-fluid-3xl lg:text-7xl xl:text-8xl font-black text-white leading-none">
              CASE<br/>STUDIES
            </h2>
          </div>

          {/* Project Cards */}
          {projects.map((project) => (
            <div 
              key={project.id} 
              className="group relative h-[60vh] lg:h-[70vh] w-[75vw] md:w-[55vw] lg:w-[45vw] shrink-0 bg-slate-900 rounded-2xl lg:rounded-3xl overflow-hidden border border-white/10"
            >
              {/* Image */}
              <img 
                src={project.image_url || "/placeholder.svg"} 
                alt={project.title}
                loading="lazy"
                className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-110 opacity-60 group-hover:opacity-40"
              />
              
              {/* Content Overlay */}
              <div className="absolute inset-0 p-6 md:p-8 lg:p-12 flex flex-col justify-end">
                <div className="transform translate-y-4 group-hover:translate-y-0 transition-transform duration-500">
                  <span className="text-xs font-mono text-primary mb-2 block">{project.category}</span>
                  <h3 className="text-2xl md:text-3xl lg:text-4xl xl:text-5xl font-bold text-white mb-4">{project.title}</h3>
                  
                  <div className="flex flex-wrap gap-2 mb-6 lg:mb-8 opacity-0 group-hover:opacity-100 transition-opacity duration-500 delay-100">
                    {project.tech_stack?.map((tech: string) => (
                      <span key={tech} className="px-3 py-1 text-xs border border-white/20 rounded-full text-white/80">
                        {tech}
                      </span>
                    ))}
                  </div>
                  
                  {project.project_link && (
                    <a 
                      href={project.project_link} 
                      target="_blank" 
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 text-white border-b border-white pb-1 hover:text-primary hover:border-primary transition-colors"
                    >
                      View Live Project <ArrowUpRight className="w-4 h-4" />
                    </a>
                  )}
                </div>
              </div>
            </div>
          ))}
        </motion.div>
      </div>
    </section>
  );
};

export default Portfolio3D;
