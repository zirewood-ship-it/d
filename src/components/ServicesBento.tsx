import { useState, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { motion, useMotionValue, useSpring, useTransform, AnimatePresence } from "framer-motion";
import { Palette, Code2, Smartphone, TrendingUp, Bot, Server, ArrowUpRight, Sparkles } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import ScrollReveal from "./ScrollReveal";

const iconMap: Record<string, React.ElementType> = {
  Palette, Code2, Smartphone, TrendingUp, Bot, Server
};

// 4D Tilt Card with living animations
const LivingCard = ({ 
  children, 
  className, 
  onClick,
  isHovered,
}: { 
  children: React.ReactNode; 
  className?: string;
  onClick?: () => void;
  isHovered: boolean;
}) => {
  const ref = useRef<HTMLDivElement>(null);
  
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  
  const mouseXSpring = useSpring(x, { stiffness: 150, damping: 15 });
  const mouseYSpring = useSpring(y, { stiffness: 150, damping: 15 });
  
  const rotateX = useTransform(mouseYSpring, [-0.5, 0.5], ["12deg", "-12deg"]);
  const rotateY = useTransform(mouseXSpring, [-0.5, 0.5], ["-12deg", "12deg"]);
  const brightness = useTransform(mouseXSpring, [-0.5, 0.5], [0.95, 1.05]);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!ref.current) return;
    const rect = ref.current.getBoundingClientRect();
    const mouseX = e.clientX - rect.left;
    const mouseY = e.clientY - rect.top;
    const xPct = mouseX / rect.width - 0.5;
    const yPct = mouseY / rect.height - 0.5;
    x.set(xPct);
    y.set(yPct);
  };

  const handleMouseLeave = () => {
    x.set(0);
    y.set(0);
  };

  return (
    <motion.div
      ref={ref}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      onClick={onClick}
      style={{
        rotateX: isHovered ? rotateX : 0,
        rotateY: isHovered ? rotateY : 0,
        transformStyle: "preserve-3d",
        filter: `brightness(${brightness.get()})`,
      }}
      className={className}
    >
      {/* Dynamic spotlight that follows cursor */}
      <motion.div
        className="pointer-events-none absolute inset-0 z-10 rounded-2xl md:rounded-3xl"
        style={{
          background: isHovered
            ? `radial-gradient(circle at ${(x.get() + 0.5) * 100}% ${(y.get() + 0.5) * 100}%, hsl(var(--primary) / 0.2) 0%, transparent 50%)`
            : "none",
        }}
      />
      {children}
    </motion.div>
  );
};

const ServicesBento = () => {
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);
  const navigate = useNavigate();

  const { data: services = [] } = useQuery({
    queryKey: ["services"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("services")
        .select("*")
        .order("created_at", { ascending: true });

      if (error) throw error;
      return data;
    },
    staleTime: 5 * 60 * 1000, // 5 minutes
  });

  const containerVariants = {
    hidden: { opacity: 1 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1,
        delayChildren: 0.1,
      },
    },
  };

  const cardVariants = {
    hidden: { opacity: 0, y: 40 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { duration: 0.6 }
    },
  };

  return (
    <section id="services" className="section-spacing relative bg-background overflow-hidden">
      {/* Living Aurora Background */}
      <div className="absolute inset-0 pointer-events-none">
        {/* Primary aurora orb */}
        <motion.div 
          animate={{ 
            x: [0, 80, 0], 
            y: [0, -50, 0],
            scale: [1, 1.3, 1],
          }}
          transition={{ duration: 20, repeat: Infinity, ease: "easeInOut" }}
          className="absolute top-0 right-0 w-[700px] h-[700px] bg-primary/8 rounded-full blur-[180px]" 
        />
        
        {/* Secondary aurora orb */}
        <motion.div 
          animate={{ 
            x: [0, -60, 0], 
            y: [0, 80, 0],
            scale: [1.2, 1, 1.2],
          }}
          transition={{ duration: 15, repeat: Infinity, ease: "easeInOut" }}
          className="absolute bottom-0 left-0 w-[500px] h-[500px] bg-accent/8 rounded-full blur-[150px]" 
        />
        
        {/* Third floating orb */}
        <motion.div 
          animate={{ 
            x: [0, 40, 0], 
            y: [0, -30, 0],
          }}
          transition={{ duration: 18, repeat: Infinity, ease: "easeInOut" }}
          className="absolute top-1/2 left-1/3 w-[400px] h-[400px] bg-cyan-500/5 rounded-full blur-[120px]" 
        />
        
        {/* Grid pattern overlay */}
        <svg className="absolute inset-0 w-full h-full opacity-[0.03]" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <pattern id="services-grid" width="60" height="60" patternUnits="userSpaceOnUse">
              <path d="M 60 0 L 0 0 0 60" fill="none" stroke="currentColor" strokeWidth="0.5" />
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill="url(#services-grid)" />
        </svg>
        
        {/* Floating particles with breathing effect */}
        {[...Array(12)].map((_, i) => (
          <motion.div
            key={i}
            className="absolute rounded-full"
            style={{
              left: `${8 + i * 8}%`,
              top: `${15 + (i % 4) * 22}%`,
              width: `${3 + (i % 3)}px`,
              height: `${3 + (i % 3)}px`,
              background: i % 2 === 0 ? "hsl(var(--primary) / 0.4)" : "hsl(var(--accent) / 0.4)",
            }}
            animate={{
              y: [0, -30, 0],
              opacity: [0.2, 0.7, 0.2],
              scale: [1, 1.5, 1],
            }}
            transition={{
              duration: 4 + i * 0.4,
              repeat: Infinity,
              delay: i * 0.25,
            }}
          />
        ))}
      </div>

      <div className="section-container relative z-10">
        <ScrollReveal>
          <div className="text-center mb-14 md:mb-20">
            {/* Badge with living animation */}
            <motion.div
              initial={{ opacity: 0, scale: 0.8 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              transition={{ type: "spring", stiffness: 200 }}
              className="inline-flex items-center gap-2 px-5 py-2 rounded-full bg-primary/10 backdrop-blur-sm border border-primary/20 text-primary text-xs font-mono mb-6 shadow-[0_0_30px_hsl(var(--primary)/0.2)]"
            >
              <motion.span
                animate={{ rotate: 360, scale: [1, 1.2, 1] }}
                transition={{ rotate: { duration: 4, repeat: Infinity, ease: "linear" }, scale: { duration: 2, repeat: Infinity } }}
              >
                <Sparkles className="w-4 h-4" />
              </motion.span>
              // WHAT WE BUILD
            </motion.div>
            
            <motion.h2 
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="font-heading text-fluid-2xl md:text-fluid-3xl font-bold mb-4 md:mb-6"
            >
              Our <motion.span 
                className="text-gradient"
                animate={{
                  backgroundPosition: ["0% 50%", "100% 50%", "0% 50%"],
                }}
                transition={{ duration: 5, repeat: Infinity }}
                style={{ backgroundSize: "200% auto" }}
              >
                Capabilities
              </motion.span>
            </motion.h2>
            
            <motion.p 
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.1 }}
              className="text-muted-foreground max-w-2xl mx-auto text-fluid-base"
            >
              Custom-engineered digital products that optimize for speed, scalability, and impact.
            </motion.p>
          </div>
        </ScrollReveal>

        {/* 4D Grid with living cards */}
        <motion.div 
          variants={containerVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, amount: 0.1 }}
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 md:gap-6"
          style={{ perspective: "1200px" }}
        >
          {services.map((service, i) => {
            const Icon = iconMap[service.icon_name] || Code2;
            const isHovered = hoveredIndex === i;
            
            return (
              <motion.div
                key={service.id}
                variants={cardVariants}
                onMouseEnter={() => setHoveredIndex(i)}
                onMouseLeave={() => setHoveredIndex(null)}
              >
                <LivingCard
                  onClick={() => navigate(`/services/${service.title.toLowerCase().replace(/\s+/g, '-')}`)}
                  isHovered={isHovered}
                  className="min-h-[300px] md:min-h-[340px] group relative rounded-2xl md:rounded-3xl cursor-pointer overflow-hidden h-full"
                >
                  {/* Living aurora border */}
                  <motion.div
                    className="absolute inset-0 rounded-2xl md:rounded-3xl"
                    style={{
                      background: "linear-gradient(90deg, hsl(var(--primary) / 0.3), hsl(var(--accent) / 0.3), hsl(var(--primary) / 0.3))",
                      backgroundSize: "200% 100%",
                    }}
                    animate={{
                      backgroundPosition: ["0% 0%", "200% 0%"],
                    }}
                    transition={{ duration: 3, repeat: Infinity, ease: "linear" }}
                  />
                  
                  {/* Card inner with glass effect */}
                  <div className="absolute inset-px rounded-2xl md:rounded-3xl bg-gradient-to-br from-card/95 to-card/80 backdrop-blur-xl overflow-hidden">
                    
                    {/* Aurora glow on hover */}
                    <AnimatePresence>
                      {isHovered && (
                        <motion.div
                          initial={{ opacity: 0 }}
                          animate={{ opacity: 1 }}
                          exit={{ opacity: 0 }}
                          className="absolute inset-0"
                        >
                          <motion.div
                            className="absolute -top-20 -right-20 w-60 h-60 bg-primary/20 rounded-full blur-3xl"
                            animate={{ scale: [1, 1.2, 1] }}
                            transition={{ duration: 2, repeat: Infinity }}
                          />
                          <motion.div
                            className="absolute -bottom-10 -left-10 w-40 h-40 bg-accent/20 rounded-full blur-2xl"
                            animate={{ scale: [1.2, 1, 1.2] }}
                            transition={{ duration: 2.5, repeat: Infinity }}
                          />
                        </motion.div>
                      )}
                    </AnimatePresence>
                    
                    {/* Breathing gradient overlay */}
                    <motion.div 
                      className="absolute inset-0 bg-gradient-to-br from-primary/5 via-transparent to-accent/5"
                      animate={{ opacity: [0.3, 0.6, 0.3] }}
                      transition={{ duration: 4, repeat: Infinity }}
                    />

                    {/* Content with 3D depth */}
                    <div className="relative z-10 h-full p-6 md:p-8 flex flex-col" style={{ transform: "translateZ(50px)" }}>
                      
                      {/* Icon with pulse rings */}
                      <div className="relative mb-5">
                        <motion.div
                          animate={isHovered ? { 
                            scale: 1.1, 
                            rotate: 5,
                            boxShadow: "0 0 40px hsl(var(--primary) / 0.5)",
                          } : {
                            scale: 1,
                            rotate: 0,
                            boxShadow: "0 0 0px hsl(var(--primary) / 0)",
                          }}
                          transition={{ type: "spring", stiffness: 300 }}
                          className="w-16 h-16 md:w-18 md:h-18 rounded-2xl bg-primary/10 border border-primary/20
                            flex items-center justify-center text-primary relative overflow-hidden"
                        >
                          {/* Inner glow */}
                          <motion.div
                            className="absolute inset-0 bg-gradient-to-br from-primary/20 to-transparent"
                            animate={{ opacity: [0.5, 1, 0.5] }}
                            transition={{ duration: 2, repeat: Infinity }}
                          />
                          
                          <motion.div
                            animate={isHovered ? { rotate: [0, -10, 10, 0], scale: [1, 1.1, 1] } : {}}
                            transition={{ duration: 0.5 }}
                          >
                            <Icon className="w-8 h-8 relative z-10" />
                          </motion.div>
                        </motion.div>
                        
                        {/* Expanding pulse rings */}
                        <AnimatePresence>
                          {isHovered && (
                            <>
                              <motion.div
                                className="absolute inset-0 w-16 h-16 md:w-18 md:h-18 rounded-2xl border border-primary/40"
                                initial={{ scale: 1, opacity: 0.6 }}
                                animate={{ scale: 1.8, opacity: 0 }}
                                exit={{ opacity: 0 }}
                                transition={{ duration: 1.2, repeat: Infinity }}
                              />
                              <motion.div
                                className="absolute inset-0 w-16 h-16 md:w-18 md:h-18 rounded-2xl border border-primary/30"
                                initial={{ scale: 1, opacity: 0.4 }}
                                animate={{ scale: 2.2, opacity: 0 }}
                                exit={{ opacity: 0 }}
                                transition={{ duration: 1.5, repeat: Infinity, delay: 0.3 }}
                              />
                            </>
                          )}
                        </AnimatePresence>
                      </div>

                      {/* Text content with stagger */}
                      <div className="flex-1 flex flex-col">
                        <motion.h3 
                          className="font-heading font-bold text-foreground mb-3 text-xl md:text-2xl"
                          animate={{ 
                            color: isHovered ? "hsl(var(--primary))" : "hsl(var(--foreground))",
                            x: isHovered ? 6 : 0,
                          }}
                          transition={{ duration: 0.3 }}
                        >
                          {service.title}
                        </motion.h3>
                        
                        {service.focus_text && (
                          <motion.p 
                            className="text-muted-foreground text-sm line-clamp-3 mb-5 flex-1"
                            animate={{ x: isHovered ? 6 : 0, opacity: isHovered ? 1 : 0.8 }}
                            transition={{ duration: 0.3, delay: 0.05 }}
                          >
                            {service.focus_text}
                          </motion.p>
                        )}

                        {/* CTA with animated arrow */}
                        <motion.div 
                          className="flex items-center gap-2 text-primary mt-auto"
                          animate={{ x: isHovered ? 10 : 0 }}
                          transition={{ duration: 0.3 }}
                        >
                          <motion.span 
                            className="text-sm font-mono font-medium"
                            initial={{ opacity: 0, x: -10 }}
                            animate={{ 
                              opacity: isHovered ? 1 : 0.7, 
                              x: isHovered ? 0 : -10 
                            }}
                            transition={{ duration: 0.3 }}
                          >
                            Explore service
                          </motion.span>
                          <motion.div
                            animate={{ 
                              x: isHovered ? 6 : 0,
                              y: isHovered ? -6 : 0,
                              rotate: isHovered ? 45 : 0,
                            }}
                            transition={{ duration: 0.3 }}
                          >
                            <ArrowUpRight className="w-5 h-5" />
                          </motion.div>
                        </motion.div>
                      </div>
                    </div>

                    {/* Bottom living glow line */}
                    <motion.div 
                      className="absolute bottom-0 left-4 right-4 h-px"
                      style={{
                        background: "linear-gradient(90deg, transparent, hsl(var(--primary)), transparent)",
                      }}
                      initial={{ scaleX: 0, opacity: 0 }}
                      animate={{ 
                        scaleX: isHovered ? 1 : 0, 
                        opacity: isHovered ? 1 : 0,
                      }}
                      transition={{ duration: 0.4 }}
                    />
                    
                    {/* Shimmer sweep effect */}
                    <motion.div
                      className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent -skew-x-12"
                      initial={{ x: "-200%" }}
                      animate={{ x: isHovered ? "200%" : "-200%" }}
                      transition={{ duration: 0.8, ease: "easeInOut" }}
                    />
                  </div>
                </LivingCard>
              </motion.div>
            );
          })}
        </motion.div>
      </div>
    </section>
  );
};

export default ServicesBento;