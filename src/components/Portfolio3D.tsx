import { useEffect, useState, useRef } from "react";
import { motion, useScroll, useTransform } from "framer-motion";
import { supabase } from "@/integrations/supabase/client";
import { ArrowUpRight } from "lucide-react";

const Portfolio3D = () => {
  const [projects, setProjects] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const targetRef = useRef<HTMLDivElement>(null);
  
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

  // Always render the section with ref attached - show empty state if no projects
  if (isLoading) {
    return (
      <section ref={targetRef} className="relative h-screen bg-slate-950 flex items-center justify-center">
        <div className="text-white/50">Loading projects...</div>
      </section>
    );
  }

  if (projects.length === 0) {
    return (
      <section ref={targetRef} className="relative h-screen bg-slate-950 flex items-center justify-center">
        <div className="text-center">
          <span className="text-primary font-mono mb-4 block">// SELECTED WORK</span>
          <h2 className="text-4xl md:text-6xl font-black text-white leading-none">
            COMING SOON
          </h2>
        </div>
      </section>
    );
  }

  return (
    <section ref={targetRef} className="relative h-[300vh] bg-slate-950">
      
      {/* Sticky Container: Stays fixed while you scroll down */}
      <div className="sticky top-0 flex h-screen items-center overflow-hidden">
        
        {/* Horizontal Moving Layer */}
        <motion.div style={{ x }} className="flex gap-16 px-12">
          
          {/* Intro Card */}
          <div className="w-[40vw] md:w-[30vw] shrink-0 flex flex-col justify-center">
             <span className="text-primary font-mono mb-4">// SELECTED WORK</span>
             <h2 className="text-6xl md:text-8xl font-black text-white leading-none">
               CASE<br/>STUDIES
             </h2>
          </div>

          {/* Project Cards */}
          {projects.map((project) => (
            <div 
              key={project.id} 
              className="group relative h-[70vh] w-[80vw] md:w-[45vw] shrink-0 bg-slate-900 rounded-3xl overflow-hidden border border-white/10"
            >
              {/* Image */}
              <img 
                src={project.image_url || "/placeholder.svg"} 
                alt={project.title}
                className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-110 opacity-60 group-hover:opacity-40"
              />
              
              {/* Content Overlay */}
              <div className="absolute inset-0 p-8 md:p-12 flex flex-col justify-end">
                <div className="transform translate-y-4 group-hover:translate-y-0 transition-transform duration-500">
                  <span className="text-xs font-mono text-primary mb-2 block">{project.category}</span>
                  <h3 className="text-4xl md:text-5xl font-bold text-white mb-4">{project.title}</h3>
                  <div className="flex flex-wrap gap-2 mb-8 opacity-0 group-hover:opacity-100 transition-opacity duration-500 delay-100">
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