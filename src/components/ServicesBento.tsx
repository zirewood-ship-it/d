import { useEffect, useState, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { motion, useMotionValue, useSpring, useTransform } from "framer-motion";
import { Palette, Code2, Smartphone, TrendingUp, Bot, Server, ArrowUpRight, Sparkles } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import ScrollReveal from "./ScrollReveal";

const iconMap: Record<string, React.ElementType> = {
  Palette, Code2, Smartphone, TrendingUp, Bot, Server
};

// 3D Tilt Card Component
const TiltCard = ({ 
  children, 
  className, 
  onClick,
}: { 
  children: React.ReactNode; 
  className?: string;
  onClick?: () => void;
}) => {
  const ref = useRef<HTMLDivElement>(null);
  const [isHovered, setIsHovered] = useState(false);
  
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  
  const mouseXSpring = useSpring(x, { stiffness: 150, damping: 15 });
  const mouseYSpring = useSpring(y, { stiffness: 150, damping: 15 });
  
  const rotateX = useTransform(mouseYSpring, [-0.5, 0.5], ["8deg", "-8deg"]);
  const rotateY = useTransform(mouseXSpring, [-0.5, 0.5], ["-8deg", "8deg"]);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!ref.current) return;
    const rect = ref.current.getBoundingClientRect();
    const width = rect.width;
    const height = rect.height;
    const mouseX = e.clientX - rect.left;
    const mouseY = e.clientY - rect.top;
    const xPct = mouseX / width - 0.5;
    const yPct = mouseY / height - 0.5;
    x.set(xPct);
    y.set(yPct);
  };

  const handleMouseLeave = () => {
    setIsHovered(false);
    x.set(0);
    y.set(0);
  };

  return (
    <motion.div
      ref={ref}
      onMouseMove={handleMouseMove}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={handleMouseLeave}
      onClick={onClick}
      style={{
        rotateX,
        rotateY,
        transformStyle: "preserve-3d",
      }}
      className={className}
    >
      {/* Dynamic spotlight */}
      <motion.div
        className="pointer-events-none absolute inset-0 z-10 rounded-2xl md:rounded-3xl"
        style={{
          background: isHovered
            ? `radial-gradient(circle at ${(x.get() + 0.5) * 100}% ${(y.get() + 0.5) * 100}%, hsl(var(--primary) / 0.15) 0%, transparent 50%)`
            : "none",
        }}
      />
      {children}
    </motion.div>
  );
};

const ServicesBento = () => {
  const [services, setServices] = useState<any[]>([]);
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchServices = async () => {
      const { data } = await supabase.from("services").select("*").order("created_at", { ascending: true });
      if (data) setServices(data);
    };
    fetchServices();
  }, []);

  // Dynamic grid sizes for bento layout
  const getGridClass = (index: number) => {
    const patterns = [
      "col-span-1 md:col-span-2 md:row-span-2", // Large featured
      "col-span-1",
      "col-span-1",
      "col-span-1 md:col-span-2",
      "col-span-1",
      "col-span-1",
    ];
    return patterns[index % patterns.length];
  };

  const getCardHeight = (index: number) => {
    if (index === 0) return "min-h-[320px] md:min-h-[400px]";
    if (index === 3) return "min-h-[200px] md:min-h-[220px]";
    return "min-h-[200px] md:min-h-[250px]";
  };

  // Staggered animation variants
  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1,
        delayChildren: 0.2,
      },
    },
  };

  const cardVariants = {
    hidden: { opacity: 0, y: 40, scale: 0.95 },
    visible: {
      opacity: 1,
      y: 0,
      scale: 1,
    },
  };

  return (
    <section id="services" className="section-spacing relative bg-background overflow-hidden">
      {/* Animated Background */}
      <div className="absolute inset-0 pointer-events-none">
        <motion.div 
          animate={{ 
            x: [0, 50, 0], 
            y: [0, -30, 0],
            scale: [1, 1.1, 1],
          }}
          transition={{ duration: 20, repeat: Infinity, ease: "easeInOut" }}
          className="absolute top-0 right-0 w-[600px] h-[600px] bg-primary/5 rounded-full blur-[150px]" 
        />
        <motion.div 
          animate={{ 
            x: [0, -30, 0], 
            y: [0, 50, 0],
            scale: [1.1, 1, 1.1],
          }}
          transition={{ duration: 15, repeat: Infinity, ease: "easeInOut" }}
          className="absolute bottom-0 left-0 w-[400px] h-[400px] bg-accent/5 rounded-full blur-[120px]" 
        />
        
        {/* Floating particles */}
        {[...Array(8)].map((_, i) => (
          <motion.div
            key={i}
            className="absolute w-1 h-1 bg-primary/30 rounded-full"
            style={{
              left: `${10 + i * 12}%`,
              top: `${20 + (i % 3) * 25}%`,
            }}
            animate={{
              y: [0, -20, 0],
              opacity: [0.3, 0.7, 0.3],
            }}
            transition={{
              duration: 3 + i * 0.5,
              repeat: Infinity,
              delay: i * 0.3,
            }}
          />
        ))}
      </div>

      <div className="section-container relative z-10">
        <ScrollReveal>
          <div className="text-center mb-14 md:mb-20">
            <motion.div
              initial={{ opacity: 0, scale: 0.8 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              transition={{ type: "spring", stiffness: 200 }}
              className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-primary/10 text-primary text-xs font-mono mb-4"
            >
              <motion.span
                animate={{ rotate: 360 }}
                transition={{ duration: 4, repeat: Infinity, ease: "linear" }}
              >
                <Sparkles className="w-3 h-3" />
              </motion.span>
              // WHAT WE BUILD
            </motion.div>
            <motion.h2 
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="font-heading text-fluid-2xl md:text-fluid-3xl font-bold mb-4 md:mb-6"
            >
              Our <span className="text-gradient">Capabilities</span>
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

        {/* Bento Grid with 3D Cards */}
        <motion.div 
          variants={containerVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-100px" }}
          className="grid grid-cols-1 md:grid-cols-3 gap-4 md:gap-5"
          style={{ perspective: "1000px" }}
        >
          {services.map((service, i) => {
            const Icon = iconMap[service.icon_name] || Code2;
            const isLarge = i === 0;
            const isHovered = hoveredIndex === i;
            
            return (
              <motion.div
                key={service.id}
                variants={cardVariants}
                className={getGridClass(i)}
                onMouseEnter={() => setHoveredIndex(i)}
                onMouseLeave={() => setHoveredIndex(null)}
              >
                <TiltCard
                  onClick={() => navigate(`/services/${service.title.toLowerCase().replace(/\s+/g, '-')}`)}
                  className={`
                    ${getCardHeight(i)}
                    group relative rounded-2xl md:rounded-3xl cursor-pointer overflow-hidden h-full
                    bg-gradient-to-br from-card/80 to-card/40 backdrop-blur-sm
                    border border-border/50 hover:border-primary/40
                    transition-colors duration-500
                  `}
                >
                  {/* Animated border gradient */}
                  <motion.div
                    className="absolute inset-0 rounded-2xl md:rounded-3xl opacity-0 group-hover:opacity-100 transition-opacity duration-500"
                    style={{
                      background: "linear-gradient(90deg, transparent, hsl(var(--primary) / 0.3), transparent)",
                      backgroundSize: "200% 100%",
                    }}
                    animate={isHovered ? {
                      backgroundPosition: ["0% 0%", "200% 0%"],
                    } : {}}
                    transition={{ duration: 1.5, repeat: Infinity }}
                  />
                  
                  {/* Hover gradient overlay */}
                  <motion.div 
                    className="absolute inset-0 bg-gradient-to-br from-primary/10 via-transparent to-accent/10"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: isHovered ? 1 : 0 }}
                    transition={{ duration: 0.3 }}
                  />
                  
                  {/* Animated corner glow */}
                  <motion.div
                    className="absolute -top-20 -right-20 w-40 h-40 bg-primary/20 rounded-full blur-3xl"
                    initial={{ opacity: 0, scale: 0.5 }}
                    animate={{ 
                      opacity: isHovered ? 1 : 0, 
                      scale: isHovered ? 1 : 0.5,
                    }}
                    transition={{ duration: 0.4 }}
                  />
                  
                  {/* Bottom corner glow */}
                  <motion.div
                    className="absolute -bottom-10 -left-10 w-32 h-32 bg-accent/15 rounded-full blur-2xl"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: isHovered ? 1 : 0 }}
                    transition={{ duration: 0.4, delay: 0.1 }}
                  />

                  {/* Content */}
                  <div className="relative z-10 h-full p-6 md:p-8 flex flex-col" style={{ transform: "translateZ(50px)" }}>
                    {/* Icon with animated background */}
                    <div className="relative mb-auto">
                      <motion.div
                        animate={isHovered ? { 
                          scale: 1.1, 
                          rotate: 5,
                          boxShadow: "0 0 30px hsl(var(--primary) / 0.4)",
                        } : {
                          scale: 1,
                          rotate: 0,
                          boxShadow: "0 0 0px hsl(var(--primary) / 0)",
                        }}
                        transition={{ type: "spring", stiffness: 300 }}
                        className={`
                          ${isLarge ? 'w-16 h-16 md:w-20 md:h-20' : 'w-12 h-12 md:w-14 md:h-14'}
                          rounded-2xl bg-primary/10 border border-primary/20
                          flex items-center justify-center text-primary
                          group-hover:bg-primary/20 group-hover:border-primary/40
                          transition-colors duration-300
                        `}
                      >
                        <motion.div
                          animate={isHovered ? { rotate: [0, -10, 10, 0] } : {}}
                          transition={{ duration: 0.5 }}
                        >
                          <Icon className={isLarge ? "w-8 h-8 md:w-10 md:h-10" : "w-6 h-6 md:w-7 md:h-7"} />
                        </motion.div>
                      </motion.div>
                      
                      {/* Pulse rings on hover */}
                      {isHovered && (
                        <>
                          <motion.div
                            className={`absolute inset-0 ${isLarge ? 'w-16 h-16 md:w-20 md:h-20' : 'w-12 h-12 md:w-14 md:h-14'} rounded-2xl border border-primary/30`}
                            initial={{ scale: 1, opacity: 0.5 }}
                            animate={{ scale: 1.5, opacity: 0 }}
                            transition={{ duration: 1, repeat: Infinity }}
                          />
                          <motion.div
                            className={`absolute inset-0 ${isLarge ? 'w-16 h-16 md:w-20 md:h-20' : 'w-12 h-12 md:w-14 md:h-14'} rounded-2xl border border-primary/20`}
                            initial={{ scale: 1, opacity: 0.3 }}
                            animate={{ scale: 2, opacity: 0 }}
                            transition={{ duration: 1.5, repeat: Infinity, delay: 0.3 }}
                          />
                        </>
                      )}
                    </div>

                    {/* Text content */}
                    <div className="mt-auto">
                      <motion.h3 
                        className={`font-heading font-bold text-foreground mb-2 ${isLarge ? 'text-2xl md:text-3xl' : 'text-lg md:text-xl'}`}
                        animate={{ 
                          color: isHovered ? "hsl(var(--primary))" : "hsl(var(--foreground))",
                          x: isHovered ? 4 : 0,
                        }}
                        transition={{ duration: 0.2 }}
                      >
                        {service.title}
                      </motion.h3>
                      
                      {service.focus_text && (
                        <motion.p 
                          className="text-muted-foreground text-xs md:text-sm line-clamp-2 mb-4"
                          animate={{ x: isHovered ? 4 : 0 }}
                          transition={{ duration: 0.2, delay: 0.05 }}
                        >
                          {service.focus_text}
                        </motion.p>
                      )}

                      {/* Features - only on large card */}
                      {isLarge && service.features?.slice(0, 3).map((feat: string, idx: number) => (
                        <motion.div
                          key={idx}
                          initial={{ opacity: 0, x: -10 }}
                          whileInView={{ opacity: 1, x: 0 }}
                          viewport={{ once: true }}
                          transition={{ delay: 0.3 + idx * 0.1 }}
                          className="flex items-center gap-2 text-sm text-muted-foreground mb-2"
                        >
                          <motion.div 
                            className="w-1.5 h-1.5 rounded-full bg-accent"
                            animate={isHovered ? { scale: [1, 1.5, 1] } : {}}
                            transition={{ duration: 0.5, delay: idx * 0.1 }}
                          />
                          <span className="line-clamp-1">{feat}</span>
                        </motion.div>
                      ))}

                      {/* Arrow indicator */}
                      <motion.div 
                        className="flex items-center gap-2 text-primary mt-4"
                        animate={{ x: isHovered ? 8 : 0 }}
                        transition={{ duration: 0.3 }}
                      >
                        <motion.span 
                          className="text-xs font-mono"
                          initial={{ opacity: 0, x: -10 }}
                          animate={{ 
                            opacity: isHovered ? 1 : 0, 
                            x: isHovered ? 0 : -10 
                          }}
                          transition={{ duration: 0.2 }}
                        >
                          Learn more
                        </motion.span>
                        <motion.div
                          animate={{ 
                            x: isHovered ? 4 : 0,
                            y: isHovered ? -4 : 0,
                            rotate: isHovered ? 45 : 0,
                          }}
                          transition={{ duration: 0.3 }}
                        >
                          <ArrowUpRight className="w-4 h-4" />
                        </motion.div>
                      </motion.div>
                    </div>
                  </div>

                  {/* Bottom border glow */}
                  <motion.div 
                    className="absolute bottom-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-primary/50 to-transparent"
                    initial={{ opacity: 0, scaleX: 0 }}
                    animate={{ 
                      opacity: isHovered ? 1 : 0, 
                      scaleX: isHovered ? 1 : 0 
                    }}
                    transition={{ duration: 0.4 }}
                  />
                  
                  {/* Shimmer effect */}
                  <motion.div
                    className="absolute inset-0 bg-gradient-to-r from-transparent via-white/5 to-transparent -skew-x-12"
                    initial={{ x: "-100%" }}
                    animate={{ x: isHovered ? "200%" : "-100%" }}
                    transition={{ duration: 0.8, ease: "easeInOut" }}
                  />
                </TiltCard>
              </motion.div>
            );
          })}
        </motion.div>
      </div>
    </section>
  );
};

export default ServicesBento;
