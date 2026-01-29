import { useState } from "react";
import { motion } from "framer-motion";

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
        flex items-center gap-3 px-6 md:px-8 py-4 mx-2
        rounded-full border border-border/30 bg-card/30 backdrop-blur-sm
        transition-all duration-300 cursor-default
        ${hoveredTech === name ? 'border-primary/50 bg-card/60' : ''}
      `}
      onMouseEnter={() => setHoveredTech(name)}
      onMouseLeave={() => setHoveredTech(null)}
      whileHover={{ scale: 1.05, y: -2 }}
    >
      <span 
        className="text-xl md:text-2xl transition-transform duration-300"
        style={{ 
          filter: hoveredTech === name ? 'none' : 'grayscale(100%)',
          transform: hoveredTech === name ? 'scale(1.1)' : 'scale(1)',
        }}
      >
        {icon}
      </span>
      <span className={`font-heading text-sm md:text-base font-medium whitespace-nowrap transition-colors ${
        hoveredTech === name ? 'text-foreground' : 'text-muted-foreground'
      }`}>
        {name}
      </span>
      
      {/* Glow dot indicator */}
      {hoveredTech === name && (
        <motion.div
          layoutId="activeGlow"
          className="w-2 h-2 rounded-full bg-primary"
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          exit={{ scale: 0 }}
        />
      )}
    </motion.div>
  );

  const marqueeContent = [...technologies, ...technologies, ...technologies];

  return (
    <section className="py-12 md:py-16 relative overflow-hidden">
      {/* Background gradient */}
      <div className="absolute inset-0 bg-gradient-to-r from-background via-card/20 to-background" />
      
      {/* Top and bottom borders */}
      <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-border/50 to-transparent" />
      <div className="absolute bottom-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-border/50 to-transparent" />

      {/* Fade masks */}
      <div className="absolute left-0 top-0 bottom-0 w-20 md:w-40 z-10 bg-gradient-to-r from-background to-transparent pointer-events-none" />
      <div className="absolute right-0 top-0 bottom-0 w-20 md:w-40 z-10 bg-gradient-to-l from-background to-transparent pointer-events-none" />

      <div
        className="flex"
        onMouseEnter={() => setIsPaused(true)}
        onMouseLeave={() => setIsPaused(false)}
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
