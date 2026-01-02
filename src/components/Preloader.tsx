import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Code2, Palette, Target } from "lucide-react";

interface PreloaderProps {
  onComplete: () => void;
}

const Preloader = ({ onComplete }: PreloaderProps) => {
  const [progress, setProgress] = useState(0);
  const [phase, setPhase] = useState<"loading" | "splitting" | "done">("loading");

  // Simulate loading progress
  useEffect(() => {
    const interval = setInterval(() => {
      setProgress((prev) => {
        if (prev >= 100) {
          clearInterval(interval);
          return 100;
        }
        // Variable speed for realistic feel
        const increment = Math.random() * 15 + 5;
        return Math.min(prev + increment, 100);
      });
    }, 150);

    return () => clearInterval(interval);
  }, []);

  // When progress hits 100, start splitting animation
  useEffect(() => {
    if (progress >= 100 && phase === "loading") {
      setTimeout(() => {
        setPhase("splitting");
      }, 400);
    }
  }, [progress, phase]);

  // After splitting animation, signal complete
  useEffect(() => {
    if (phase === "splitting") {
      setTimeout(() => {
        setPhase("done");
        onComplete();
      }, 1000);
    }
  }, [phase, onComplete]);

  const cards = [
    { icon: Code2, label: "Engineering", color: "hsl(217, 91%, 60%)" },
    { icon: Palette, label: "Design", color: "hsl(187, 92%, 69%)" },
    { icon: Target, label: "Strategy", color: "hsl(217, 91%, 70%)" },
  ];

  if (phase === "done") {
    return null;
  }

  return (
    <AnimatePresence>
      <motion.div
        className="fixed inset-0 z-50 bg-background flex items-center justify-center"
        initial={{ opacity: 1 }}
        exit={{ opacity: 0 }}
      >
        {/* Background effects matching hero */}
        <div className="absolute inset-0 bg-gradient-to-br from-background via-background to-primary/5" />
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-primary/10 rounded-full blur-3xl" />
        <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-accent/10 rounded-full blur-3xl" />

        <div className="relative" style={{ perspective: "1000px" }}>
          {phase === "loading" && (
            <motion.div
              className="relative w-40 h-52 rounded-2xl glassmorphism flex flex-col items-center justify-center gap-4"
              style={{
                border: "1px solid hsl(217 91% 60% / 0.3)",
                boxShadow: "0 0 40px hsl(217 91% 60% / 0.3), 0 20px 60px rgba(0,0,0,0.4)",
              }}
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ duration: 0.5, ease: "easeOut" }}
            >
              {/* Icon stack preview */}
              <div className="relative w-16 h-16">
                {cards.map((card, index) => {
                  const Icon = card.icon;
                  return (
                    <motion.div
                      key={card.label}
                      className="absolute inset-0 flex items-center justify-center"
                      initial={{ opacity: 0, scale: 0.5 }}
                      animate={{
                        opacity: index === Math.floor((progress / 100) * 3) ? 1 : 0.3,
                        scale: index === Math.floor((progress / 100) * 3) ? 1 : 0.8,
                      }}
                      transition={{ duration: 0.3 }}
                    >
                      <Icon
                        className="w-10 h-10"
                        style={{ color: card.color }}
                      />
                    </motion.div>
                  );
                })}
              </div>

              {/* Progress bar */}
              <div className="w-28 h-1.5 bg-muted rounded-full overflow-hidden">
                <motion.div
                  className="h-full bg-gradient-to-r from-primary to-accent rounded-full"
                  style={{ width: `${progress}%` }}
                  transition={{ duration: 0.1 }}
                />
              </div>

              {/* Progress text */}
              <span className="font-mono text-xs text-muted-foreground">
                {Math.floor(progress)}%
              </span>
            </motion.div>
          )}

          {phase === "splitting" && (
            <div className="relative h-52 w-[400px]">
              {cards.map((card, index) => {
                const Icon = card.icon;
                const positions = [
                  { x: -120, rotate: -12 },
                  { x: 0, rotate: 0 },
                  { x: 120, rotate: 12 },
                ];
                const pos = positions[index];

                return (
                  <motion.div
                    key={card.label}
                    className="absolute left-1/2 top-1/2 w-32 md:w-40 h-44 md:h-52 -ml-16 md:-ml-20 -mt-22 md:-mt-26 rounded-2xl glassmorphism flex flex-col items-center justify-center gap-4"
                    style={{
                      transformStyle: "preserve-3d",
                      willChange: "transform",
                      border: `1px solid ${card.color}50`,
                      boxShadow: `0 0 30px ${card.color}30, 0 20px 40px rgba(0,0,0,0.3)`,
                    }}
                    initial={{
                      x: 0,
                      y: 0,
                      rotateZ: 0,
                      rotateY: 0,
                      scale: index === 1 ? 1 : 0,
                      opacity: index === 1 ? 1 : 0,
                    }}
                    animate={{
                      x: pos.x,
                      y: 0,
                      rotateZ: pos.rotate,
                      rotateY: index === 1 ? 0 : index === 0 ? -10 : 10,
                      scale: 1,
                      opacity: 1,
                    }}
                    transition={{
                      delay: index * 0.1,
                      duration: 0.6,
                      ease: [0.23, 1, 0.32, 1],
                    }}
                  >
                    <Icon
                      className="w-10 h-10 md:w-12 md:h-12"
                      style={{ color: card.color }}
                    />
                    <span className="font-heading font-semibold text-sm md:text-base text-foreground">
                      {card.label}
                    </span>
                  </motion.div>
                );
              })}
            </div>
          )}
        </div>
      </motion.div>
    </AnimatePresence>
  );
};

export default Preloader;
