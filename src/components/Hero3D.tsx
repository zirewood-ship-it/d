import { motion } from "framer-motion";
import { ArrowRight, Code2, Palette, Target } from "lucide-react";

interface Hero3DProps {
  skipCardAnimation?: boolean;
  isLoaded?: boolean;
}

const Hero3D = ({ skipCardAnimation = false, isLoaded = true }: Hero3DProps) => {
  const cards = [
    { icon: Code2, label: "Engineering", color: "hsl(var(--primary))" },
    { icon: Palette, label: "Design", color: "hsl(var(--accent))" },
    { icon: Target, label: "Strategy", color: "hsl(217, 91%, 70%)" },
  ];

  const positions = [
    { x: -120, rotate: -12, rotateY: -10 },
    { x: 0, rotate: 0, rotateY: 0 },
    { x: 120, rotate: 12, rotateY: 10 },
  ];

  // Stagger timing for smooth reveal - only animate after loaded
  const getDelay = (index: number) => {
    if (!isLoaded) return 0;
    return skipCardAnimation ? 0 : 0.15 + index * 0.12;
  };

  return (
    <section 
      className={`min-h-screen flex items-center justify-center pt-32 pb-12 relative overflow-hidden overflow-x-hidden transition-opacity duration-500 ${
        isLoaded ? "opacity-100" : "opacity-0"
      }`}
    >
      {/* Background effects */}
      <div className="absolute inset-0 bg-gradient-to-br from-background via-background to-primary/5 transition-colors duration-500" />
      <motion.div 
        className="absolute top-1/4 left-1/4 w-96 h-96 bg-primary/10 rounded-full blur-3xl"
        initial={{ scale: 0.8, opacity: 0 }}
        animate={isLoaded ? { scale: 1, opacity: 1 } : { scale: 0.8, opacity: 0 }}
        transition={{ duration: 1, ease: "easeOut" }}
      />
      <motion.div 
        className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-accent/10 rounded-full blur-3xl"
        initial={{ scale: 0.8, opacity: 0 }}
        animate={isLoaded ? { scale: 1, opacity: 1 } : { scale: 0.8, opacity: 0 }}
        transition={{ duration: 1, delay: 0.2, ease: "easeOut" }}
      />

      <div className="container mx-auto px-6 relative z-10">
        <div className="flex flex-col items-center text-center">
          {/* 3D Card Deck */}
          <div className="relative h-48 md:h-56 w-full max-w-2xl mb-8 overflow-hidden" style={{ perspective: "1200px" }}>
            {cards.map((card, index) => {
              const Icon = card.icon;
              const pos = positions[index];

              return (
                <motion.div
                  key={card.label}
                  className="absolute left-1/2 top-1/2 w-32 md:w-40 h-44 md:h-52 -ml-16 md:-ml-20 -mt-22 md:-mt-26 rounded-2xl glassmorphism flex flex-col items-center justify-center gap-4 transform-gpu"
                  style={{
                    transformStyle: "preserve-3d",
                    willChange: "transform, opacity",
                    backfaceVisibility: "hidden",
                    border: `1px solid ${card.color}50`,
                    boxShadow: `0 0 40px ${card.color}40, 0 25px 50px rgba(0,0,0,0.4)`,
                  }}
                  initial={skipCardAnimation ? {
                    x: pos.x,
                    y: 0,
                    rotateZ: pos.rotate,
                    rotateY: pos.rotateY,
                    scale: 1,
                    opacity: isLoaded ? 1 : 0,
                  } : {
                    x: 0,
                    y: 0,
                    rotateZ: 0,
                    rotateY: 0,
                    scale: 0.9,
                    opacity: 0,
                  }}
                  animate={isLoaded ? {
                    x: pos.x,
                    y: 0,
                    rotateZ: pos.rotate,
                    rotateY: pos.rotateY,
                    scale: 1,
                    opacity: 1,
                  } : {
                    x: 0,
                    y: 0,
                    rotateZ: 0,
                    rotateY: 0,
                    scale: 0.9,
                    opacity: 0,
                  }}
                  transition={skipCardAnimation ? { duration: 0 } : {
                    delay: getDelay(index),
                    duration: 0.7,
                    ease: [0.34, 1.56, 0.64, 1], // Spring-like overshoot matching preloader
                  }}
                  whileHover={isLoaded ? {
                    y: -12,
                    scale: 1.08,
                    rotateZ: pos.rotate * 0.5,
                    boxShadow: `0 0 60px ${card.color}60, 0 35px 70px rgba(0,0,0,0.5)`,
                    transition: { 
                      duration: 0.3, 
                      ease: [0.23, 1, 0.32, 1],
                    },
                  } : undefined}
                >
                  <motion.div
                    initial={skipCardAnimation ? { scale: 1, opacity: isLoaded ? 1 : 0 } : { scale: 0.5, opacity: 0 }}
                    animate={isLoaded ? { scale: 1, opacity: 1 } : { scale: 0.5, opacity: 0 }}
                    transition={skipCardAnimation ? { duration: 0 } : {
                      delay: getDelay(index) + 0.15,
                      duration: 0.4,
                      ease: "easeOut",
                    }}
                  >
                    <Icon
                      className="w-10 h-10 md:w-12 md:h-12"
                      style={{ 
                        color: card.color,
                        filter: `drop-shadow(0 0 12px ${card.color})`,
                      }}
                    />
                  </motion.div>
                  <motion.span 
                    className="font-heading font-semibold text-sm md:text-base text-foreground"
                    initial={skipCardAnimation ? { opacity: isLoaded ? 1 : 0, y: 0 } : { opacity: 0, y: 10 }}
                    animate={isLoaded ? { opacity: 1, y: 0 } : { opacity: 0, y: 10 }}
                    transition={skipCardAnimation ? { duration: 0 } : {
                      delay: getDelay(index) + 0.25,
                      duration: 0.3,
                    }}
                  >
                    {card.label}
                  </motion.span>
                </motion.div>
              );
            })}
          </div>

          {/* Badge */}
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.9 }}
            animate={isLoaded ? { opacity: 1, y: 0, scale: 1 } : { opacity: 0, y: 20, scale: 0.9 }}
            transition={{ 
              delay: skipCardAnimation ? 0.1 : 0.7, 
              duration: 0.5,
              ease: [0.23, 1, 0.32, 1],
            }}
            className="inline-block px-4 py-1.5 rounded-full border border-primary/30 bg-primary/5 text-primary text-sm font-medium mb-6 shadow-[0_0_20px_hsl(var(--primary)/0.4)]"
          >
            Digital Ecosystem Architects
          </motion.div>

          {/* Main Headline - Ultra Bold */}
          <motion.h1
            initial={{ opacity: 0, y: 30 }}
            animate={isLoaded ? { opacity: 1, y: 0 } : { opacity: 0, y: 30 }}
            transition={{ 
              delay: skipCardAnimation ? 0.2 : 0.8, 
              duration: 0.6,
              ease: [0.23, 1, 0.32, 1],
            }}
            className="font-heading text-5xl md:text-7xl lg:text-8xl font-black leading-tight mb-6"
          >
            <span className="text-foreground">ARCHITECTING</span>
            <br />
            <span className="text-gradient">DIGITAL REALITIES</span>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={isLoaded ? { opacity: 1, y: 0 } : { opacity: 0, y: 20 }}
            transition={{ 
              delay: skipCardAnimation ? 0.3 : 0.95, 
              duration: 0.5,
              ease: [0.23, 1, 0.32, 1],
            }}
            className="text-lg md:text-xl text-muted-foreground max-w-2xl mb-8 font-body"
          >
            We don't use templates. We architect systems that scale with your ambition and evolve with your business.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={isLoaded ? { opacity: 1, y: 0 } : { opacity: 0, y: 20 }}
            transition={{ 
              delay: skipCardAnimation ? 0.4 : 1.1, 
              duration: 0.5,
              ease: [0.23, 1, 0.32, 1],
            }}
            className="flex flex-col sm:flex-row gap-4"
          >
            <a
              href="#services"
              className="inline-flex items-center justify-center gap-2 px-8 py-4 bg-primary text-primary-foreground rounded-lg font-semibold hover:bg-primary/90 transition-all duration-300 glow-card group"
            >
              Explore Services
              <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
            </a>
            <a
              href="#portfolio"
              className="inline-flex items-center justify-center gap-2 px-8 py-4 border border-border text-foreground rounded-lg font-semibold hover:bg-card transition-all duration-300"
            >
              View Work
            </a>
          </motion.div>
        </div>
      </div>
    </section>
  );
};

export default Hero3D;
