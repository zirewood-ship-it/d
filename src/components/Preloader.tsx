import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Code2, Palette, Target } from "lucide-react";

interface PreloaderProps {
  onComplete: () => void;
}

const Preloader = ({ onComplete }: PreloaderProps) => {
  const [progress, setProgress] = useState(0);
  const [phase, setPhase] = useState<"loading" | "expanding" | "splitting" | "exiting" | "done">("loading");

  // Timer-based loading sequence - strict timing
  useEffect(() => {
    // Phase 1: Progress bar animation (0-2000ms)
    const progressInterval = setInterval(() => {
      setProgress((prev) => {
        if (prev >= 100) {
          clearInterval(progressInterval);
          return 100;
        }
        // Smooth ease-out curve
        const remaining = 100 - prev;
        const increment = Math.max(remaining * 0.12, 1.5);
        return Math.min(prev + increment, 100);
      });
    }, 50);

    // Phase 2: Progress hits 100% at 2000ms
    const expandTimer = setTimeout(() => {
      setProgress(100);
      setPhase("expanding");
    }, 2000);

    // Phase 3: Card split animation at 2500ms
    const splitTimer = setTimeout(() => {
      setPhase("splitting");
    }, 2500);

    // Phase 4: Exit animation at 3200ms
    const exitTimer = setTimeout(() => {
      setPhase("exiting");
    }, 3200);

    // Phase 5: Complete unmount at 3500ms
    const completeTimer = setTimeout(() => {
      setPhase("done");
      onComplete();
    }, 3500);

    return () => {
      clearInterval(progressInterval);
      clearTimeout(expandTimer);
      clearTimeout(splitTimer);
      clearTimeout(exitTimer);
      clearTimeout(completeTimer);
    };
  }, [onComplete]);

  const cards = [
    { icon: Code2, label: "Engineering", color: "hsl(217, 91%, 60%)" },
    { icon: Palette, label: "Design", color: "hsl(187, 92%, 69%)" },
    { icon: Target, label: "Strategy", color: "hsl(217, 91%, 70%)" },
  ];

  const splitPositions = [
    { x: -120, rotate: -12, rotateY: -10 },
    { x: 0, rotate: 0, rotateY: 0 },
    { x: 120, rotate: 12, rotateY: 10 },
  ];

  if (phase === "done") {
    return null;
  }

  return (
    <AnimatePresence mode="wait">
      <motion.div
        className="fixed inset-0 flex items-center justify-center bg-slate-950"
        style={{ 
          zIndex: 9999,
          pointerEvents: phase === "exiting" ? "none" : "auto",
        }}
        initial={{ opacity: 1 }}
        animate={{ 
          opacity: phase === "exiting" ? 0 : 1,
        }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.3, ease: "easeOut" }}
      >
        {/* Background effects */}
        <motion.div
          className="absolute inset-0 bg-gradient-to-br from-slate-950 via-slate-950 to-primary/5"
          animate={{
            opacity: phase === "splitting" || phase === "exiting" ? 0 : 1,
          }}
          transition={{ duration: 0.5 }}
        />
        <motion.div
          className="absolute top-1/4 left-1/4 w-96 h-96 bg-primary/10 rounded-full blur-3xl"
          animate={{
            scale: phase === "expanding" || phase === "splitting" ? 1.2 : 1,
            opacity: phase === "splitting" || phase === "exiting" ? 0.3 : 0.8,
          }}
          transition={{ duration: 0.6, ease: "easeOut" }}
        />
        <motion.div
          className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-accent/10 rounded-full blur-3xl"
          animate={{
            scale: phase === "expanding" || phase === "splitting" ? 1.2 : 1,
            opacity: phase === "splitting" || phase === "exiting" ? 0.3 : 0.8,
          }}
          transition={{ duration: 0.6, ease: "easeOut" }}
        />

        <div className="relative" style={{ perspective: "1200px" }}>
          {/* Loading Phase - Single Stacked Card */}
          {phase === "loading" && (
            <motion.div
              className="relative w-40 h-52 rounded-2xl glassmorphism flex flex-col items-center justify-center gap-4 transform-gpu"
              style={{
                border: "1px solid hsl(217 91% 60% / 0.3)",
                boxShadow: "0 0 60px hsl(217 91% 60% / 0.4), 0 25px 80px rgba(0,0,0,0.5)",
                willChange: "transform, opacity",
                backfaceVisibility: "hidden",
              }}
              initial={{ scale: 0.6, opacity: 0, rotateX: 15 }}
              animate={{ 
                scale: 1, 
                opacity: 1, 
                rotateX: 0,
              }}
              transition={{ 
                duration: 0.6, 
                ease: [0.23, 1, 0.32, 1],
              }}
            >
              {/* Pulsing glow ring */}
              <motion.div
                className="absolute inset-0 rounded-2xl"
                style={{
                  border: "2px solid hsl(217 91% 60% / 0.5)",
                }}
                animate={{
                  scale: [1, 1.05, 1],
                  opacity: [0.5, 0.8, 0.5],
                }}
                transition={{
                  duration: 1.5,
                  repeat: Infinity,
                  ease: "easeInOut",
                }}
              />

              {/* Rotating icon carousel */}
              <div className="relative w-16 h-16">
                {cards.map((card, index) => {
                  const Icon = card.icon;
                  const activeIndex = Math.min(Math.floor((progress / 100) * 3), 2);
                  const isActive = index === activeIndex;
                  
                  return (
                    <motion.div
                      key={card.label}
                      className="absolute inset-0 flex items-center justify-center"
                      animate={{
                        opacity: isActive ? 1 : 0.2,
                        scale: isActive ? 1 : 0.7,
                        rotateY: isActive ? 0 : 90,
                      }}
                      transition={{ 
                        duration: 0.4, 
                        ease: [0.23, 1, 0.32, 1],
                      }}
                    >
                      <Icon
                        className="w-12 h-12"
                        style={{ 
                          color: card.color,
                          filter: isActive ? `drop-shadow(0 0 10px ${card.color})` : "none",
                        }}
                      />
                    </motion.div>
                  );
                })}
              </div>

              {/* Progress bar with glow */}
              <div className="w-28 h-2 bg-muted/50 rounded-full overflow-hidden relative">
                <motion.div
                  className="h-full rounded-full relative"
                  style={{ 
                    width: `${progress}%`,
                    background: "linear-gradient(90deg, hsl(217 91% 60%), hsl(187 92% 69%))",
                    boxShadow: "0 0 20px hsl(217 91% 60% / 0.6)",
                  }}
                  transition={{ duration: 0.1, ease: "linear" }}
                />
              </div>

              {/* Progress percentage with pulse */}
              <motion.span 
                className="font-mono text-sm text-primary font-semibold"
                animate={{ 
                  opacity: progress >= 100 ? [1, 0.5, 1] : 1,
                }}
                transition={{
                  duration: 0.3,
                  repeat: progress >= 100 ? 2 : 0,
                }}
              >
                {Math.floor(progress)}%
              </motion.span>
            </motion.div>
          )}

          {/* Expanding Phase - Card pulses before splitting */}
          {phase === "expanding" && (
            <motion.div
              className="relative w-40 h-52 rounded-2xl glassmorphism flex flex-col items-center justify-center gap-4 transform-gpu"
              style={{
                border: "1px solid hsl(217 91% 60% / 0.5)",
                boxShadow: "0 0 80px hsl(217 91% 60% / 0.5), 0 30px 100px rgba(0,0,0,0.6)",
                willChange: "transform, opacity",
                backfaceVisibility: "hidden",
              }}
              initial={{ scale: 1 }}
              animate={{ 
                scale: [1, 1.1, 1.05],
                boxShadow: [
                  "0 0 80px hsl(217 91% 60% / 0.5), 0 30px 100px rgba(0,0,0,0.6)",
                  "0 0 120px hsl(217 91% 60% / 0.8), 0 40px 120px rgba(0,0,0,0.7)",
                  "0 0 100px hsl(217 91% 60% / 0.6), 0 35px 110px rgba(0,0,0,0.65)",
                ],
              }}
              transition={{ 
                duration: 0.4, 
                ease: [0.23, 1, 0.32, 1],
              }}
            >
              {/* All three icons stacked and glowing */}
              <div className="relative w-16 h-16 flex items-center justify-center">
                {cards.map((card, index) => {
                  const Icon = card.icon;
                  return (
                    <motion.div
                      key={card.label}
                      className="absolute"
                      initial={{ opacity: 0, scale: 0.5 }}
                      animate={{ 
                        opacity: 1, 
                        scale: 1,
                        x: (index - 1) * 8,
                        y: (index - 1) * -4,
                      }}
                      transition={{ 
                        delay: index * 0.05,
                        duration: 0.3,
                      }}
                    >
                      <Icon
                        className="w-10 h-10"
                        style={{ 
                          color: card.color,
                          filter: `drop-shadow(0 0 15px ${card.color})`,
                        }}
                      />
                    </motion.div>
                  );
                })}
              </div>

              <motion.span 
                className="font-heading font-bold text-foreground"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
              >
                Ready
              </motion.span>
            </motion.div>
          )}

          {/* Splitting Phase - Cards fan out */}
          {(phase === "splitting" || phase === "exiting") && (
            <div className="relative h-52 w-[400px]">
              {cards.map((card, index) => {
                const Icon = card.icon;
                const pos = splitPositions[index];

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
                    initial={{
                      x: 0,
                      y: 0,
                      rotateZ: 0,
                      rotateY: 0,
                      scale: 0.9,
                      opacity: 0.8,
                    }}
                    animate={{
                      x: pos.x,
                      y: phase === "exiting" ? -20 : 0,
                      rotateZ: pos.rotate,
                      rotateY: pos.rotateY,
                      scale: phase === "exiting" ? 0.95 : 1,
                      opacity: phase === "exiting" ? 0 : 1,
                    }}
                    transition={{
                      delay: index * 0.08,
                      duration: phase === "exiting" ? 0.3 : 0.7,
                      ease: phase === "exiting" ? "easeIn" : [0.34, 1.56, 0.64, 1],
                    }}
                  >
                    <motion.div
                      initial={{ scale: 0.5, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                      transition={{
                        delay: 0.2 + index * 0.08,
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
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{
                        delay: 0.3 + index * 0.08,
                        duration: 0.3,
                      }}
                    >
                      {card.label}
                    </motion.span>
                  </motion.div>
                );
              })}
            </div>
          )}
        </div>

        {/* Bottom loading text */}
        {phase === "loading" && (
          <motion.div
            className="absolute bottom-12 left-1/2 -translate-x-1/2"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
          >
            <span className="font-mono text-xs text-muted-foreground tracking-widest uppercase">
              Initializing Systems
            </span>
          </motion.div>
        )}
      </motion.div>
    </AnimatePresence>
  );
};

export default Preloader;
