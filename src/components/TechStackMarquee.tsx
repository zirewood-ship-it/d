import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";

const technologies = [
  { name: "React", icon: "⚛️", color: "#61DAFB" },
  { name: "Next.js", icon: "▲", color: "#ffffff" },
  { name: "Supabase", icon: "⚡", color: "#3ECF8E" },
  { name: "Python", icon: "🐍", color: "#3776AB" },
  { name: "TypeScript", icon: "📘", color: "#3178C6" },
  { name: "Salesforce", icon: "☁️", color: "#00A1E0" },
  { name: "AWS", icon: "🔶", color: "#FF9900" },
  { name: "Docker", icon: "🐳", color: "#2496ED" },
  { name: "Node.js", icon: "🟢", color: "#339933" },
  { name: "GraphQL", icon: "◈", color: "#E10098" },
];

const TechStackMarquee = () => {
  const [isPaused, setIsPaused] = useState(false);
  const [hoveredTech, setHoveredTech] = useState<string | null>(null);

  const TechItem = ({ name, icon, color }: { name: string; icon: string; color: string }) => (
    <motion.div
      className={`
        relative flex items-center gap-4 px-7 md:px-10 py-5 mx-3
        rounded-2xl border backdrop-blur-xl
        transition-all duration-500 cursor-default
        ${hoveredTech === name 
          ? 'border-primary/60 bg-card/80 shadow-[0_0_40px_hsl(var(--primary)/0.2)]' 
          : 'border-border/30 bg-card/40'}
      `}
      onMouseEnter={() => setHoveredTech(name)}
      onMouseLeave={() => setHoveredTech(null)}
      whileHover={{ scale: 1.08, y: -8, rotateY: 5 }}
      transition={{ type: "spring", stiffness: 300, damping: 20 }}
      style={{ transformStyle: "preserve-3d" }}
    >
      {/* Glow effect on hover */}
      <AnimatePresence>
        {hoveredTech === name && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 rounded-2xl"
            style={{
              background: `radial-gradient(circle at center, ${color}15, transparent 70%)`,
            }}
          />
        )}
      </AnimatePresence>
      
      <motion.span 
        className="text-2xl md:text-3xl relative z-10"
        animate={{
          filter: hoveredTech === name ? 'none' : 'grayscale(100%)',
          scale: hoveredTech === name ? 1.2 : 1,
          rotate: hoveredTech === name ? [0, -10, 10, 0] : 0,
        }}
        transition={{ duration: 0.3 }}
      >
        {icon}
      </motion.span>
      
      <span className={`font-heading text-sm md:text-base font-semibold whitespace-nowrap relative z-10 transition-colors duration-300 ${
        hoveredTech === name ? 'text-foreground' : 'text-muted-foreground'
      }`}>
        {name}
      </span>
      
      {/* Active indicator */}
      <AnimatePresence>
        {hoveredTech === name && (
          <motion.div
            initial={{ scale: 0, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0, opacity: 0 }}
            className="w-2 h-2 rounded-full ml-1"
            style={{ 
              background: color,
              boxShadow: `0 0 15px ${color}`,
            }}
          />
        )}
      </AnimatePresence>
      
      {/* Bottom shine line */}
      <motion.div
        className="absolute bottom-0 left-4 right-4 h-px"
        style={{
          background: `linear-gradient(90deg, transparent, ${color}50, transparent)`,
        }}
        initial={{ scaleX: 0, opacity: 0 }}
        animate={{ 
          scaleX: hoveredTech === name ? 1 : 0, 
          opacity: hoveredTech === name ? 1 : 0 
        }}
        transition={{ duration: 0.3 }}
      />
    </motion.div>
  );

  const marqueeContent = [...technologies, ...technologies, ...technologies];

  return (
    <section className="py-16 md:py-24 relative overflow-hidden">
      {/* Premium background */}
      <div className="absolute inset-0">
        <div className="absolute inset-0 bg-gradient-to-r from-background via-card/30 to-background" />
        {/* Animated gradient orb */}
        <motion.div
          className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[300px] bg-primary/5 rounded-full blur-[120px]"
          animate={{ 
            scale: [1, 1.2, 1], 
            opacity: [0.3, 0.5, 0.3] 
          }}
          transition={{ duration: 8, repeat: Infinity }}
        />
      </div>
      
      {/* Top and bottom decorative borders */}
      <motion.div 
        className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-primary/50 to-transparent"
        animate={{ opacity: [0.3, 0.6, 0.3] }}
        transition={{ duration: 3, repeat: Infinity }}
      />
      <motion.div 
        className="absolute bottom-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-accent/50 to-transparent"
        animate={{ opacity: [0.3, 0.6, 0.3] }}
        transition={{ duration: 3, repeat: Infinity, delay: 1.5 }}
      />

      {/* Premium fade masks */}
      <div className="absolute left-0 top-0 bottom-0 w-32 md:w-60 z-10 bg-gradient-to-r from-background via-background/90 to-transparent pointer-events-none" />
      <div className="absolute right-0 top-0 bottom-0 w-32 md:w-60 z-10 bg-gradient-to-l from-background via-background/90 to-transparent pointer-events-none" />

      {/* Section label */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        className="text-center mb-8"
      >
        <span className="text-xs font-mono text-primary/60 uppercase tracking-[0.3em]">
          Technologies We Master
        </span>
      </motion.div>

      <div
        className="flex"
        onMouseEnter={() => setIsPaused(true)}
        onMouseLeave={() => setIsPaused(false)}
        style={{ perspective: "1000px" }}
      >
        <div className={`flex animate-marquee ${isPaused ? "[animation-play-state:paused]" : ""}`}>
          {marqueeContent.map((tech, index) => (
            <TechItem key={`${tech.name}-${index}`} {...tech} />
          ))}
        </div>
        <div className={`flex animate-marquee ${isPaused ? "[animation-play-state:paused]" : ""}`} aria-hidden="true">
          {marqueeContent.map((tech, index) => (
            <TechItem key={`${tech.name}-dup-${index}`} {...tech} />
          ))}
        </div>
      </div>
    </section>
  );
};

export default TechStackMarquee;
