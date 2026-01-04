import { useState, useEffect, useCallback, useMemo } from "react";
import { motion } from "framer-motion";
import { useTheme } from "next-themes";

interface PreloaderProps {
  onComplete: () => void;
}

// Particle component for floating effects
const Particle = ({
  delay,
  duration,
  startX,
  startY,
  endY,
}: {
  delay: number;
  duration: number;
  startX: number;
  startY: number;
  endY: number;
}) => (
  <motion.div
    className="absolute rounded-full pointer-events-none"
    style={{
      width: Math.random() * 4 + 2,
      height: Math.random() * 4 + 2,
      left: `${startX}%`,
      top: `${startY}%`,
      background: Math.random() > 0.5 ? "rgba(6, 182, 212, 0.6)" : "rgba(59, 130, 246, 0.6)",
      boxShadow: Math.random() > 0.5 ? "0 0 6px rgba(6, 182, 212, 0.8)" : "0 0 6px rgba(59, 130, 246, 0.8)",
      willChange: "transform, opacity",
    }}
    initial={{ opacity: 0, y: 0 }}
    animate={{
      opacity: [0, 1, 1, 0],
      y: endY,
      x: [0, Math.random() * 40 - 20, Math.random() * 60 - 30],
    }}
    transition={{
      duration,
      delay,
      repeat: Infinity,
      ease: "easeOut",
    }}
  />
);

const Preloader = ({ onComplete }: PreloaderProps) => {
  const [phase, setPhase] = useState<"glitch" | "loading" | "splitting" | "done">("glitch");
  const [displayText, setDisplayText] = useState("CODAPTIVE SOLUTIONS");
  const { resolvedTheme } = useTheme();

  const isDark = resolvedTheme === "dark";

  const handleComplete = useCallback(() => {
    onComplete();
  }, [onComplete]);

  // Memoized scramble characters
  const scrambleChars = useMemo(() => "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789@#$%&", []);

  // Generate particles
  const particles = useMemo(() => {
    return Array.from({ length: 20 }, (_, i) => ({
      id: i,
      delay: Math.random() * 2,
      duration: 2 + Math.random() * 2,
      startX: Math.random() * 100,
      startY: 40 + Math.random() * 20,
      endY: -(100 + Math.random() * 100),
    }));
  }, []);

  // Optimized glitch effect - reduced iterations
  useEffect(() => {
    const targetText = "CODAPTIVE SOLUTIONS";
    let count = 0;
    const maxCount = 10;

    const interval = setInterval(() => {
      if (count < maxCount) {
        setDisplayText(
          targetText
            .split("")
            .map((char) =>
              Math.random() > 0.7 ? scrambleChars[Math.floor(Math.random() * scrambleChars.length)] : char,
            )
            .join(""),
        );
        count++;
      } else {
        setDisplayText(targetText);
        clearInterval(interval);
      }
    }, 80);

    return () => clearInterval(interval);
  }, [scrambleChars]);

  // Animation sequence - extended timings for dramatic effect
  useEffect(() => {
    const t1 = setTimeout(() => setPhase("loading"), 600);
    const t2 = setTimeout(() => setPhase("splitting"), 1800);
    const t3 = setTimeout(() => {
      setPhase("done");
      handleComplete();
    }, 2300);

    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
      clearTimeout(t3);
    };
  }, [handleComplete]);

  if (phase === "done") return null;

  const isSplitting = phase === "splitting";

  // Theme-aware colors
  const bgColor = isDark ? "bg-slate-950" : "bg-slate-50";
  const textColor = isDark ? "text-slate-50" : "text-slate-900";
  const progressBgColor = isDark ? "bg-slate-800/40" : "bg-slate-300/60";
  const scanlineColor = isDark ? "rgba(0,0,0,0.1)" : "rgba(255,255,255,0.3)";

  return (
    <div className="fixed inset-0 overflow-hidden" style={{ zIndex: 9999 }}>
      {/* Floating Particles */}
      {phase === "loading" && (
        <div className="absolute inset-0 z-5 overflow-hidden">
          {particles.map((p) => (
            <Particle key={p.id} {...p} />
          ))}
        </div>
      )}

      {/* Panels - GPU accelerated */}
      <motion.div
        className={`absolute inset-x-0 top-0 h-1/2 z-10 ${bgColor}`}
        style={{ willChange: "transform" }}
        animate={{ y: isSplitting ? "-100%" : 0 }}
        transition={{ duration: 0.5, ease: [0.65, 0, 0.35, 1] }}
      />
      <motion.div
        className={`absolute inset-x-0 bottom-0 h-1/2 z-10 ${bgColor}`}
        style={{ willChange: "transform" }}
        animate={{ y: isSplitting ? "100%" : 0 }}
        transition={{ duration: 0.5, ease: [0.65, 0, 0.35, 1] }}
      />

      {/* Glowing Seam Line */}
      <motion.div
        className="absolute left-0 right-0 top-1/2 -translate-y-1/2 h-[2px] z-15"
        style={{
          background: "linear-gradient(90deg, transparent 5%, #06b6d4 30%, #3B82F6 50%, #06b6d4 70%, transparent 95%)",
          boxShadow: "0 0 15px #06b6d4, 0 0 30px rgba(6, 182, 212, 0.6)",
          willChange: "opacity, transform",
        }}
        animate={{
          opacity: isSplitting ? 1 : phase === "loading" ? 0.5 : 0,
          scaleX: isSplitting ? 1 : phase === "loading" ? 0.4 : 0,
        }}
        transition={{ duration: 0.3 }}
      />

      {/* Scanlines - CSS only, no animation for performance */}
      <div
        className="absolute inset-0 z-20 pointer-events-none transition-opacity duration-150"
        style={{
          background: `repeating-linear-gradient(0deg, transparent, transparent 3px, ${scanlineColor} 3px, ${scanlineColor} 4px)`,
          opacity: isSplitting ? 0 : 0.4,
        }}
      />

      {/* Content */}
      <motion.div
        className="absolute inset-0 z-30 flex flex-col items-center justify-center"
        animate={{ opacity: isSplitting ? 0 : 1 }}
        transition={{ duration: 0.1 }}
      >
        {/* Glow Ring Container */}
        <div className="relative">
          {/* Intense Multi-Layer Glow Rings */}
          {phase === "loading" && (
            <>
              {/* Outer glow ring - Cyan */}
              <motion.div
                className="absolute -inset-12 rounded-full pointer-events-none"
                style={{
                  background:
                    "radial-gradient(ellipse at center, transparent 30%, rgba(6, 182, 212, 0.25) 50%, transparent 70%)",
                  willChange: "transform, opacity",
                }}
                animate={{
                  scale: [1, 2, 2.5],
                  opacity: [1, 0.5, 0],
                }}
                transition={{
                  duration: 2.5,
                  repeat: Infinity,
                  ease: "easeOut",
                }}
              />
              {/* Outer glow ring - Blue */}
              <motion.div
                className="absolute -inset-12 rounded-full pointer-events-none"
                style={{
                  background:
                    "radial-gradient(ellipse at center, transparent 30%, rgba(59, 130, 246, 0.25) 50%, transparent 70%)",
                  willChange: "transform, opacity",
                }}
                animate={{
                  scale: [1, 2, 2.5],
                  opacity: [1, 0.5, 0],
                }}
                transition={{
                  duration: 2.5,
                  repeat: Infinity,
                  ease: "easeOut",
                  delay: 0.8,
                }}
              />
              {/* Mid glow ring - Cyan intense */}
              <motion.div
                className="absolute -inset-8 rounded-full pointer-events-none"
                style={{
                  background:
                    "radial-gradient(ellipse at center, transparent 40%, rgba(6, 182, 212, 0.35) 60%, transparent 80%)",
                  willChange: "transform, opacity",
                }}
                animate={{
                  scale: [1, 1.8, 2.2],
                  opacity: [0.9, 0.4, 0],
                }}
                transition={{
                  duration: 2,
                  repeat: Infinity,
                  ease: "easeOut",
                  delay: 0.3,
                }}
              />
              {/* Mid glow ring - Blue intense */}
              <motion.div
                className="absolute -inset-8 rounded-full pointer-events-none"
                style={{
                  background:
                    "radial-gradient(ellipse at center, transparent 40%, rgba(59, 130, 246, 0.35) 60%, transparent 80%)",
                  willChange: "transform, opacity",
                }}
                animate={{
                  scale: [1, 1.8, 2.2],
                  opacity: [0.9, 0.4, 0],
                }}
                transition={{
                  duration: 2,
                  repeat: Infinity,
                  ease: "easeOut",
                  delay: 1.1,
                }}
              />
              {/* Inner glow ring - fast pulse */}
              <motion.div
                className="absolute -inset-4 rounded-full pointer-events-none"
                style={{
                  background:
                    "radial-gradient(ellipse at center, transparent 50%, rgba(6, 182, 212, 0.4) 70%, transparent 90%)",
                  willChange: "transform, opacity",
                }}
                animate={{
                  scale: [1, 1.4, 1.6],
                  opacity: [1, 0.6, 0],
                }}
                transition={{
                  duration: 1.5,
                  repeat: Infinity,
                  ease: "easeOut",
                }}
              />
              {/* Inner glow ring - fast pulse blue */}
              <motion.div
                className="absolute -inset-4 rounded-full pointer-events-none"
                style={{
                  background:
                    "radial-gradient(ellipse at center, transparent 50%, rgba(59, 130, 246, 0.4) 70%, transparent 90%)",
                  willChange: "transform, opacity",
                }}
                animate={{
                  scale: [1, 1.4, 1.6],
                  opacity: [1, 0.6, 0],
                }}
                transition={{
                  duration: 1.5,
                  repeat: Infinity,
                  ease: "easeOut",
                  delay: 0.5,
                }}
              />
              {/* Static glow backdrop */}
              <motion.div
                className="absolute -inset-6 rounded-lg pointer-events-none"
                style={{
                  background: "radial-gradient(ellipse at center, rgba(6, 182, 212, 0.15) 0%, transparent 70%)",
                  willChange: "opacity",
                }}
                animate={{
                  opacity: [0.5, 1, 0.5],
                }}
                transition={{
                  duration: 2,
                  repeat: Infinity,
                  ease: "easeInOut",
                }}
              />
              {/* Rotating gradient border */}
              <motion.div
                className="absolute -inset-5 rounded-lg pointer-events-none"
                style={{
                  border: "2px solid transparent",
                  background:
                    "conic-gradient(from 0deg, transparent, rgba(6, 182, 212, 0.5), rgba(59, 130, 246, 0.5), transparent) border-box",
                  WebkitMask: "linear-gradient(#fff 0 0) padding-box, linear-gradient(#fff 0 0)",
                  WebkitMaskComposite: "xor",
                  maskComposite: "exclude",
                  willChange: "transform",
                }}
                animate={{
                  rotate: [0, 360],
                }}
                transition={{
                  duration: 4,
                  repeat: Infinity,
                  ease: "linear",
                }}
              />
            </>
          )}

          <motion.h1
            className={`font-heading text-3xl sm:text-4xl md:text-5xl font-bold tracking-[0.2em] ${textColor} relative z-10`}
            style={{
              textShadow:
                phase !== "glitch"
                  ? isDark
                    ? "0 0 20px rgba(6, 182, 212, 0.7), 0 0 40px rgba(59, 130, 246, 0.5), 0 0 60px rgba(6, 182, 212, 0.3)"
                    : "0 0 20px rgba(59, 130, 246, 0.4), 0 0 40px rgba(6, 182, 212, 0.3)"
                  : "none",
            }}
            initial={{ opacity: 0 }}
            animate={{
              opacity: 1,
              scale: phase === "loading" ? [1, 1.02, 1] : 1,
              filter: phase === "loading" ? ["brightness(1)", "brightness(1.15)", "brightness(1)"] : "brightness(1)",
            }}
            transition={{
              opacity: { duration: 0.15 },
              scale: { duration: 2, repeat: Infinity, ease: "easeInOut" },
              filter: { duration: 2, repeat: Infinity, ease: "easeInOut" },
            }}
          >
            {displayText}
          </motion.h1>
        </div>

        {/* Progress bar */}
        <div
          className={`absolute left-1/2 top-1/2 -translate-x-1/2 translate-y-8 w-40 sm:w-56 h-[1px] ${progressBgColor}`}
        >
          <motion.div
            className="h-full origin-left"
            style={{
              background: "linear-gradient(90deg, #3B82F6, #06b6d4)",
              boxShadow: "0 0 12px #06b6d4, 0 0 24px rgba(59, 130, 246, 0.5)",
              willChange: "transform",
            }}
            initial={{ scaleX: 0 }}
            animate={{ scaleX: phase === "glitch" ? 0 : 1 }}
            transition={{ duration: 1.2, ease: [0.16, 1, 0.3, 1] }}
          />
        </div>
      </motion.div>
    </div>
  );
};

export default Preloader;
