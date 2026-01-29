import { useEffect, useState } from "react";
import { motion } from "framer-motion";

interface PreloaderProps {
  onComplete: () => void;
}

const Preloader = ({ onComplete }: PreloaderProps) => {
  const [count, setCount] = useState(0);
  const [isFinished, setIsFinished] = useState(false);
  const [phase, setPhase] = useState<"loading" | "reveal" | "exit">("loading");

  useEffect(() => {
    const duration = 2200;
    const steps = 22;
    const intervalTime = duration / steps;

    const timer = setInterval(() => {
      setCount((prev) => {
        if (prev >= 100) {
          clearInterval(timer);
          setPhase("reveal");
          setTimeout(() => {
            setPhase("exit");
            setIsFinished(true);
          }, 400);
          return 100;
        }
        return prev + 5;
      });
    }, intervalTime);

    if (isFinished) {
      const exitTimer = setTimeout(() => onComplete(), 800);
      return () => clearTimeout(exitTimer);
    }

    return () => clearInterval(timer);
  }, [isFinished, onComplete]);

  // Floating particles
  const particles = Array.from({ length: 30 }, (_, i) => ({
    id: i,
    x: Math.random() * 100,
    y: Math.random() * 100,
    size: Math.random() * 4 + 1,
    duration: Math.random() * 3 + 2,
    delay: Math.random() * 2,
  }));

  return (
    <motion.div 
      className="fixed inset-0 z-[9999] flex flex-col pointer-events-none overflow-hidden"
      animate={{ opacity: phase === "exit" ? 0 : 1 }}
      transition={{ duration: 0.4 }}
    >
      {/* Background with animated gradient */}
      <div className="absolute inset-0 bg-background">
        <motion.div
          className="absolute inset-0"
          animate={{
            background: [
              "radial-gradient(circle at 30% 30%, hsl(217 91% 60% / 0.15) 0%, transparent 50%)",
              "radial-gradient(circle at 70% 70%, hsl(187 92% 69% / 0.15) 0%, transparent 50%)",
              "radial-gradient(circle at 30% 70%, hsl(267 83% 60% / 0.15) 0%, transparent 50%)",
              "radial-gradient(circle at 30% 30%, hsl(217 91% 60% / 0.15) 0%, transparent 50%)",
            ]
          }}
          transition={{ duration: 4, repeat: Infinity }}
        />
        
        {/* Floating particles */}
        {particles.map((p) => (
          <motion.div
            key={p.id}
            className="absolute rounded-full bg-primary/30"
            style={{ left: `${p.x}%`, top: `${p.y}%`, width: p.size, height: p.size }}
            animate={{ y: [0, -40, 0], opacity: [0.2, 0.8, 0.2] }}
            transition={{ duration: p.duration, delay: p.delay, repeat: Infinity }}
          />
        ))}
        
        {/* Grid pattern */}
        <div 
          className="absolute inset-0 opacity-[0.03]" 
          style={{ 
            backgroundImage: 'linear-gradient(hsl(var(--primary)) 1px, transparent 1px), linear-gradient(90deg, hsl(var(--primary)) 1px, transparent 1px)', 
            backgroundSize: '60px 60px' 
          }} 
        />
      </div>

      {/* TOP CURTAIN */}
      <motion.div
        initial={{ y: 0 }}
        animate={{ y: phase === "exit" ? "-100%" : "0%" }}
        transition={{ duration: 0.6, ease: [0.76, 0, 0.24, 1] }}
        className="relative w-full h-1/2 bg-background flex items-end justify-center overflow-hidden"
      >
        <motion.div 
          className="absolute bottom-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-primary to-transparent"
          animate={{ opacity: [0.3, 1, 0.3] }}
          transition={{ duration: 2, repeat: Infinity }}
        />
      </motion.div>

      {/* BOTTOM CURTAIN */}
      <motion.div
        initial={{ y: 0 }}
        animate={{ y: phase === "exit" ? "100%" : "0%" }}
        transition={{ duration: 0.6, ease: [0.76, 0, 0.24, 1] }}
        className="relative w-full h-1/2 bg-background flex items-start justify-center overflow-hidden"
      >
        <motion.div 
          className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-primary to-transparent"
          animate={{ opacity: [0.3, 1, 0.3] }}
          transition={{ duration: 2, repeat: Infinity }}
        />
      </motion.div>

      {/* GLOWING SEAM */}
      <motion.div
        className="absolute left-0 right-0 top-1/2 -translate-y-1/2 h-[3px] z-10"
        style={{
          background: "linear-gradient(90deg, transparent 5%, hsl(var(--accent)) 30%, hsl(var(--primary)) 50%, hsl(var(--accent)) 70%, transparent 95%)",
          boxShadow: "0 0 30px hsl(var(--primary)), 0 0 60px hsl(var(--primary) / 0.5)",
        }}
        initial={{ scaleX: 0, opacity: 0 }}
        animate={{ 
          scaleX: phase === "exit" ? 0 : 1, 
          opacity: phase === "loading" ? 1 : phase === "reveal" ? [1, 1.5, 1] : 0 
        }}
        transition={{ duration: 0.4 }}
      />

      {/* CENTER CONTENT */}
      <motion.div
        className="absolute inset-0 flex flex-col items-center justify-center z-50"
        animate={{ opacity: phase === "exit" ? 0 : 1 }}
        transition={{ duration: 0.3 }}
      >
        <div className="relative flex flex-col items-center">
          {/* Brand Name with premium reveal */}
          <div className="overflow-hidden mb-6">
            <motion.h1
              initial={{ y: 120, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ duration: 0.8, ease: [0.23, 1, 0.32, 1], delay: 0.2 }}
              className="text-5xl md:text-7xl font-bold tracking-tight text-foreground flex items-center"
              style={{ fontFamily: "'Syne', 'Space Grotesk', sans-serif" }}
            >
              <span>Codaptive</span>
              <motion.span 
                className="text-primary"
                animate={{ opacity: [1, 0.5, 1], scale: [1, 1.2, 1] }}
                transition={{ duration: 1.5, repeat: Infinity }}
              >
                .
              </motion.span>
            </motion.h1>
          </div>

          {/* Tagline */}
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 0.5, y: 0 }}
            transition={{ delay: 0.5, duration: 0.6 }}
            className="text-sm font-mono tracking-widest text-muted-foreground uppercase mb-8"
          >
            Architecting Digital Realities
          </motion.p>

          {/* Progress container */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
            className="flex flex-col items-center gap-4"
          >
            {/* Progress bar */}
            <div className="w-48 h-1 bg-muted/30 rounded-full overflow-hidden">
              <motion.div
                className="h-full bg-gradient-to-r from-primary via-accent to-primary rounded-full"
                style={{ width: `${count}%` }}
                transition={{ duration: 0.1 }}
              />
            </div>

            {/* Counter */}
            <div className="flex items-center gap-3">
              <motion.span 
                className="text-5xl md:text-6xl font-light tabular-nums text-foreground/20"
                style={{ fontFamily: "'Outfit', sans-serif" }}
              >
                {String(count).padStart(3, '0')}
              </motion.span>
              <span className="text-xs font-mono tracking-widest text-primary/60 uppercase">
                %
              </span>
            </div>
          </motion.div>
        </div>
      </motion.div>
    </motion.div>
  );
};

export default Preloader;