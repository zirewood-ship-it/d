import { useEffect, useState } from "react";
import { motion, useMotionValue, useSpring, useTransform } from "framer-motion";
import { ArrowRight, Code2, Palette, Target } from "lucide-react";

interface Hero3DProps {
  isLoaded?: boolean;
}

const Hero3D = ({ isLoaded = true }: Hero3DProps) => {
  const [headlineText, setHeadlineText] = useState("DIGITAL REALITIES");
  const words = ["SCALABLE SYSTEMS", "SECURE PLATFORMS", "DIGITAL REALITIES"];
  
  // Mouse Physics
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const mouseX = useSpring(x, { stiffness: 50, damping: 20 });
  const mouseY = useSpring(y, { stiffness: 50, damping: 20 });

  // Map mouse to rotation (Magnetic Effect)
  const rotateX = useTransform(mouseY, [-0.5, 0.5], [15, -15]);
  const rotateY = useTransform(mouseX, [-0.5, 0.5], [-15, 15]);

  const handleMouseMove = (e: React.MouseEvent) => {
    const { clientX, clientY, currentTarget } = e;
    const { width, height, left, top } = currentTarget.getBoundingClientRect();
    const xPct = (clientX - left) / width - 0.5;
    const yPct = (clientY - top) / height - 0.5;
    x.set(xPct);
    y.set(yPct);
  };

  // Typewriter Logic
  useEffect(() => {
    let index = 0;
    const interval = setInterval(() => {
      index = (index + 1) % words.length;
      setHeadlineText(words[index]);
    }, 3000);
    return () => clearInterval(interval);
  }, []);

  const cards = [
    { icon: Code2, label: "Engineering", color: "#3B82F6", xOffset: -1 },
    { icon: Palette, label: "Design", color: "#06b6d4", xOffset: 0 },
    { icon: Target, label: "Strategy", color: "#f97316", xOffset: 1 },
  ];

  return (
    <section 
      onMouseMove={handleMouseMove}
      className={`min-h-[100svh] flex items-center justify-center relative overflow-hidden perspective-1000 
        pt-20 pb-8 sm:pt-24 sm:pb-12 md:pt-28 lg:pt-32
        ${isLoaded ? "opacity-100" : "opacity-0 transition-opacity duration-1000"}`}
    >
      {/* Dynamic Background - Responsive blob sizes */}
      <motion.div 
        style={{ 
          translateX: useTransform(mouseX, [-0.5, 0.5], [20, -20]), 
          translateY: useTransform(mouseY, [-0.5, 0.5], [20, -20]) 
        }}
        className="absolute inset-0 z-0"
      >
        <div className="absolute top-1/4 left-1/4 w-[250px] sm:w-[350px] md:w-[450px] lg:w-[500px] aspect-square bg-primary/10 rounded-full blur-[80px] md:blur-[100px]" />
        <div className="absolute bottom-1/4 right-1/4 w-[250px] sm:w-[350px] md:w-[450px] lg:w-[500px] aspect-square bg-accent/10 rounded-full blur-[80px] md:blur-[100px]" />
      </motion.div>

      <div className="section-container relative z-10 flex flex-col items-center text-center w-full">
        
        {/* Magnetic Card Deck - Responsive sizing and layout */}
        <motion.div 
          style={{ rotateX, rotateY, transformStyle: "preserve-3d" }}
          className="relative h-40 sm:h-48 md:h-56 lg:h-64 w-full max-w-xs sm:max-w-md lg:max-w-lg mb-8 md:mb-12"
        >
          {cards.map((card, i) => (
            <motion.div
              key={card.label}
              initial={{ opacity: 0, y: 50 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 + i * 0.1 }}
              className="absolute top-1/2 left-1/2 
                w-20 h-28 sm:w-24 sm:h-32 md:w-28 md:h-40 lg:w-32 lg:h-44
                rounded-xl md:rounded-2xl glassmorphism flex flex-col items-center justify-center gap-2 md:gap-3 
                border border-white/10 shadow-2xl"
              style={{
                marginLeft: "-2.5rem",
                marginTop: "-3.5rem",
                x: card.xOffset * (typeof window !== 'undefined' && window.innerWidth < 640 ? 70 : 120),
                z: i === 1 ? 50 : 0,
                backgroundColor: "rgba(255, 255, 255, 0.03)",
                transformStyle: "preserve-3d",
              }}
            >
              <card.icon 
                className="w-5 h-5 sm:w-6 sm:h-6 md:w-7 md:h-7 lg:w-8 lg:h-8" 
                style={{ color: card.color, filter: `drop-shadow(0 0 10px ${card.color})` }} 
              />
              <span className="font-mono text-[10px] sm:text-xs text-muted-foreground uppercase tracking-wider">
                {card.label}
              </span>
            </motion.div>
          ))}
        </motion.div>

        {/* Headline - Fluid typography */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
          className="w-full max-w-4xl px-2"
        >
          <span className="inline-block px-3 py-1 sm:px-4 sm:py-1.5 rounded-full border border-primary/30 bg-primary/5 text-primary text-[10px] sm:text-xs font-mono mb-6 md:mb-8">
            // Digital Ecosystem Architects
          </span>
          
          <h1 className="font-heading text-fluid-hero font-black leading-[1.05] mb-4 md:mb-6 tracking-tight">
            ARCHITECTING<br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary via-cyan-400 to-primary animate-gradient bg-300% transition-all duration-500">
              {headlineText}
            </span>
          </h1>
          
          <p className="text-fluid-base text-muted-foreground max-w-xl mx-auto mb-8 md:mb-10 font-light leading-relaxed px-4">
            We don't use templates. We build bespoke digital infrastructure that scales with your ambition.
          </p>
          
          {/* CTA Buttons - Stack on mobile, row on tablet+ */}
          <div className="flex flex-col sm:flex-row gap-3 sm:gap-4 justify-center px-4">
            <a 
              href="#services" 
              className="px-6 py-3 sm:px-8 sm:py-4 bg-primary text-primary-foreground rounded-full font-semibold 
                hover:bg-primary/90 hover:scale-105 transition-all shadow-lg shadow-primary/25 
                flex items-center justify-center gap-2 text-sm sm:text-base"
            >
              Explore Solutions <ArrowRight className="w-4 h-4" />
            </a>
            <a 
              href="#portfolio" 
              className="px-6 py-3 sm:px-8 sm:py-4 border border-border rounded-full font-medium 
                hover:bg-muted/50 transition-all flex items-center justify-center text-sm sm:text-base"
            >
              View Case Studies
            </a>
          </div>
        </motion.div>
      </div>
    </section>
  );
};

export default Hero3D;
