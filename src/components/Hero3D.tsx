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
  const rotateX = useTransform(mouseY, [-0.5, 0.5], [15, -15]); // Tilt up/down
  const rotateY = useTransform(mouseX, [-0.5, 0.5], [-15, 15]); // Tilt left/right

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
    { icon: Code2, label: "Engineering", color: "#3B82F6", x: -140, z: 0 },
    { icon: Palette, label: "Design", color: "#06b6d4", x: 0, z: 50 },
    { icon: Target, label: "Strategy", color: "#f97316", x: 140, z: 0 },
  ];

  return (
    <section 
      onMouseMove={handleMouseMove}
      className={`min-h-screen flex items-center justify-center pt-32 pb-12 relative overflow-hidden perspective-1000 ${isLoaded ? "opacity-100" : "opacity-0 transition-opacity duration-1000"}`}
    >
      {/* Dynamic Background */}
      <motion.div 
        style={{ translateX: useTransform(mouseX, [-0.5, 0.5], [20, -20]), translateY: useTransform(mouseY, [-0.5, 0.5], [20, -20]) }}
        className="absolute inset-0 z-0"
      >
        <div className="absolute top-1/4 left-1/4 w-[500px] h-[500px] bg-primary/10 rounded-full blur-[100px]" />
        <div className="absolute bottom-1/4 right-1/4 w-[500px] h-[500px] bg-accent/10 rounded-full blur-[100px]" />
      </motion.div>

      <div className="container mx-auto px-6 relative z-10 flex flex-col items-center text-center">
        
        {/* Magnetic Card Deck */}
        <motion.div 
          style={{ rotateX, rotateY, transformStyle: "preserve-3d" }}
          className="relative h-64 w-full max-w-lg mb-12"
        >
          {cards.map((card, i) => (
            <motion.div
              key={card.label}
              initial={{ opacity: 0, y: 50 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 + i * 0.1 }}
              className="absolute top-1/2 left-1/2 w-32 h-44 rounded-2xl glassmorphism flex flex-col items-center justify-center gap-3 border border-white/10 shadow-2xl"
              style={{
                marginLeft: -64,
                marginTop: -88,
                x: card.x,
                z: card.z,
                backgroundColor: "rgba(255, 255, 255, 0.03)",
                transformStyle: "preserve-3d",
              }}
            >
              <card.icon className="w-8 h-8" style={{ color: card.color, filter: `drop-shadow(0 0 10px ${card.color})` }} />
              <span className="font-mono text-xs text-muted-foreground uppercase tracking-wider">{card.label}</span>
            </motion.div>
          ))}
        </motion.div>

        {/* Headline */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
        >
          <span className="inline-block px-4 py-1.5 rounded-full border border-primary/30 bg-primary/5 text-primary text-xs font-mono mb-8">
            // Digital Ecosystem Architects
          </span>
          <h1 className="font-heading text-5xl md:text-7xl lg:text-8xl font-black leading-tight mb-6 tracking-tight">
            ARCHITECTING<br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary via-cyan-400 to-primary animate-gradient bg-300% transition-all duration-500">
              {headlineText}
            </span>
          </h1>
          <p className="text-lg md:text-xl text-muted-foreground max-w-2xl mx-auto mb-10 font-light leading-relaxed">
            We don't use templates. We build bespoke digital infrastructure that scales with your ambition.
          </p>
          
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
             <a href="#services" className="px-8 py-4 bg-primary text-primary-foreground rounded-full font-semibold hover:bg-primary/90 hover:scale-105 transition-all shadow-lg shadow-primary/25 flex items-center gap-2">
               Explore Solutions <ArrowRight className="w-4 h-4" />
             </a>
             <a href="#portfolio" className="px-8 py-4 border border-border rounded-full font-medium hover:bg-muted/50 transition-all">
               View Case Studies
             </a>
          </div>
        </motion.div>
      </div>
    </section>
  );
};

export default Hero3D;