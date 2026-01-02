import { useState, useEffect, useCallback } from "react";
import { motion } from "framer-motion";
import { Code2, Palette, Target } from "lucide-react";

interface PreloaderProps {
  onComplete: () => void;
}

const Preloader = ({ onComplete }: PreloaderProps) => {
  const [progress, setProgress] = useState(0);
  const [phase, setPhase] = useState<"loading" | "ready" | "splitting" | "done">("loading");

  const handleComplete = useCallback(() => {
    onComplete();
  }, [onComplete]);

  // Simplified timer-based loading sequence
  useEffect(() => {
    let progressInterval: NodeJS.Timeout;
    let readyTimer: NodeJS.Timeout;
    let splitTimer: NodeJS.Timeout;
    let completeTimer: NodeJS.Timeout;

    // Progress bar animation
    progressInterval = setInterval(() => {
      setProgress((prev) => {
        if (prev >= 100) {
          clearInterval(progressInterval);
          return 100;
        }
        const remaining = 100 - prev;
        const increment = Math.max(remaining * 0.15, 2);
        return Math.min(prev + increment, 100);
      });
    }, 60);

    // Ready phase at 900ms
    readyTimer = setTimeout(() => {
      setProgress(100);
      setPhase("ready");
    }, 900);

    // Split phase at 1200ms
    splitTimer = setTimeout(() => {
      setPhase("splitting");
    }, 1200);

    // Complete at 1800ms
    completeTimer = setTimeout(() => {
      setPhase("done");
      handleComplete();
    }, 1800);

    return () => {
      clearInterval(progressInterval);
      clearTimeout(readyTimer);
      clearTimeout(splitTimer);
      clearTimeout(completeTimer);
    };
  }, [handleComplete]);

  const cards = [
    { icon: Code2, label: "Engineering", color: "#3B82F6" },
    { icon: Palette, label: "Design", color: "#67E8F9" },
    { icon: Target, label: "Strategy", color: "#60A5FA" },
  ];

  const splitPositions = [
    { x: -100, rotate: -8 },
    { x: 0, rotate: 0 },
    { x: 100, rotate: 8 },
  ];

  if (phase === "done") {
    return null;
  }

  return (
    <motion.div
      className="fixed inset-0 flex items-center justify-center"
      style={{ 
        zIndex: 9999,
        backgroundColor: "#020617", // slate-950
      }}
      initial={{ opacity: 1 }}
      animate={{ 
        opacity: phase === "splitting" ? 0 : 1,
      }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.5, delay: phase === "splitting" ? 0.3 : 0 }}
    >
      {/* Background glow effects */}
      <div 
        className="absolute top-1/3 left-1/3 w-64 h-64 rounded-full blur-3xl"
        style={{ backgroundColor: "rgba(59, 130, 246, 0.15)" }}
      />
      <div 
        className="absolute bottom-1/3 right-1/3 w-64 h-64 rounded-full blur-3xl"
        style={{ backgroundColor: "rgba(103, 232, 249, 0.1)" }}
      />

      <div className="relative flex flex-col items-center" style={{ perspective: "1000px" }}>
        
        {/* Loading Phase - Single Card with Progress */}
        {phase === "loading" && (
          <motion.div
            className="relative w-36 h-48 rounded-xl flex flex-col items-center justify-center gap-3"
            style={{
              background: "rgba(30, 41, 59, 0.8)",
              border: "1px solid rgba(59, 130, 246, 0.3)",
              boxShadow: "0 0 40px rgba(59, 130, 246, 0.3), 0 20px 60px rgba(0,0,0,0.5)",
            }}
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ duration: 0.5, ease: "easeOut" }}
          >
            {/* Pulsing border */}
            <motion.div
              className="absolute inset-0 rounded-xl"
              style={{ border: "2px solid rgba(59, 130, 246, 0.4)" }}
              animate={{ 
                scale: [1, 1.02, 1],
                opacity: [0.4, 0.8, 0.4],
              }}
              transition={{ duration: 1.2, repeat: Infinity, ease: "easeInOut" }}
            />

            {/* Icon carousel */}
            <div className="relative w-14 h-14">
              {cards.map((card, index) => {
                const Icon = card.icon;
                const activeIndex = Math.min(Math.floor((progress / 100) * 3), 2);
                const isActive = index === activeIndex;
                
                return (
                  <motion.div
                    key={card.label}
                    className="absolute inset-0 flex items-center justify-center"
                    animate={{
                      opacity: isActive ? 1 : 0,
                      scale: isActive ? 1 : 0.6,
                    }}
                    transition={{ duration: 0.3 }}
                  >
                    <Icon
                      className="w-10 h-10"
                      style={{ 
                        color: card.color,
                        filter: isActive ? `drop-shadow(0 0 8px ${card.color})` : "none",
                      }}
                    />
                  </motion.div>
                );
              })}
            </div>

            {/* Progress bar */}
            <div 
              className="w-24 h-1.5 rounded-full overflow-hidden"
              style={{ backgroundColor: "rgba(51, 65, 85, 0.6)" }}
            >
              <motion.div
                className="h-full rounded-full"
                style={{ 
                  width: `${progress}%`,
                  background: "linear-gradient(90deg, #3B82F6, #67E8F9)",
                }}
              />
            </div>

            {/* Percentage */}
            <span 
              className="font-mono text-xs font-medium"
              style={{ color: "#3B82F6" }}
            >
              {Math.floor(progress)}%
            </span>
          </motion.div>
        )}

        {/* Ready Phase - Pulse before split */}
        {phase === "ready" && (
          <motion.div
            className="relative w-36 h-48 rounded-xl flex flex-col items-center justify-center gap-3"
            style={{
              background: "rgba(30, 41, 59, 0.9)",
              border: "1px solid rgba(59, 130, 246, 0.5)",
            }}
            initial={{ scale: 1 }}
            animate={{ 
              scale: [1, 1.05, 1],
              boxShadow: [
                "0 0 40px rgba(59, 130, 246, 0.3)",
                "0 0 80px rgba(59, 130, 246, 0.6)",
                "0 0 60px rgba(59, 130, 246, 0.4)",
              ],
            }}
            transition={{ duration: 0.4 }}
          >
            {/* Stacked icons */}
            <div className="relative w-14 h-14 flex items-center justify-center">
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
                      x: (index - 1) * 6,
                      y: (index - 1) * -3,
                    }}
                    transition={{ delay: index * 0.03, duration: 0.2 }}
                  >
                    <Icon
                      className="w-8 h-8"
                      style={{ 
                        color: card.color,
                        filter: `drop-shadow(0 0 10px ${card.color})`,
                      }}
                    />
                  </motion.div>
                );
              })}
            </div>
            <motion.span 
              className="font-semibold text-sm"
              style={{ color: "#F8FAFC" }}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
            >
              Ready
            </motion.span>
          </motion.div>
        )}

        {/* Splitting Phase - Cards fan out */}
        {phase === "splitting" && (
          <div className="relative h-48 w-80">
            {cards.map((card, index) => {
              const Icon = card.icon;
              const pos = splitPositions[index];

              return (
                <motion.div
                  key={card.label}
                  className="absolute left-1/2 top-1/2 w-28 h-40 -ml-14 -mt-20 rounded-xl flex flex-col items-center justify-center gap-3"
                  style={{
                    background: "rgba(30, 41, 59, 0.9)",
                    border: `1px solid ${card.color}50`,
                    boxShadow: `0 0 30px ${card.color}30, 0 15px 40px rgba(0,0,0,0.4)`,
                  }}
                  initial={{ x: 0, rotate: 0, scale: 0.9, opacity: 0 }}
                  animate={{
                    x: pos.x,
                    rotate: pos.rotate,
                    scale: 1,
                    opacity: 1,
                  }}
                  transition={{
                    delay: index * 0.06,
                    duration: 0.5,
                    ease: [0.34, 1.56, 0.64, 1],
                  }}
                >
                  <motion.div
                    initial={{ scale: 0.5, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    transition={{ delay: 0.15 + index * 0.06, duration: 0.3 }}
                  >
                    <Icon
                      className="w-9 h-9"
                      style={{ 
                        color: card.color,
                        filter: `drop-shadow(0 0 8px ${card.color})`,
                      }}
                    />
                  </motion.div>
                  <motion.span 
                    className="font-semibold text-xs"
                    style={{ color: "#F8FAFC" }}
                    initial={{ opacity: 0, y: 5 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.2 + index * 0.06, duration: 0.2 }}
                  >
                    {card.label}
                  </motion.span>
                </motion.div>
              );
            })}
          </div>
        )}

        {/* Loading text */}
        {phase === "loading" && (
          <motion.span
            className="mt-6 font-mono text-xs tracking-widest uppercase"
            style={{ color: "#64748B" }}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.3 }}
          >
            Initializing
          </motion.span>
        )}
      </div>
    </motion.div>
  );
};

export default Preloader;
