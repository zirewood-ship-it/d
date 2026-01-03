import { useState, useEffect, useCallback, useMemo } from "react";
import { motion } from "framer-motion";

interface PreloaderProps {
  onComplete: () => void;
}

const Preloader = ({ onComplete }: PreloaderProps) => {
  const [phase, setPhase] = useState<"glitch" | "loading" | "splitting" | "done">("glitch");
  const [displayText, setDisplayText] = useState("CODAPTIVE");

  const handleComplete = useCallback(() => {
    onComplete();
  }, [onComplete]);

  // Memoized scramble characters
  const scrambleChars = useMemo(() => "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789@#$%&", []);

  // Optimized glitch effect - reduced iterations
  useEffect(() => {
    const targetText = "CODAPTIVE";
    let count = 0;
    const maxCount = 10; // Increased for longer glitch effect

    const interval = setInterval(() => {
      if (count < maxCount) {
        setDisplayText(
          targetText
            .split("")
            .map((char) => (Math.random() > 0.7 ? scrambleChars[Math.floor(Math.random() * scrambleChars.length)] : char))
            .join("")
        );
        count++;
      } else {
        setDisplayText(targetText);
        clearInterval(interval);
      }
    }, 80); // Slower intervals for more dramatic effect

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

  return (
    <div className="fixed inset-0 overflow-hidden" style={{ zIndex: 9999 }}>
      {/* Panels - GPU accelerated */}
      <motion.div
        className="absolute inset-x-0 top-0 h-1/2 z-10 bg-slate-950"
        style={{ willChange: "transform" }}
        animate={{ y: isSplitting ? "-100%" : 0 }}
        transition={{ duration: 0.5, ease: [0.65, 0, 0.35, 1] }}
      />
      <motion.div
        className="absolute inset-x-0 bottom-0 h-1/2 z-10 bg-slate-950"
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
          background: "repeating-linear-gradient(0deg, transparent, transparent 3px, rgba(0,0,0,0.1) 3px, rgba(0,0,0,0.1) 4px)",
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
          {/* Pulsing Glow Rings */}
          {phase === "loading" && (
            <>
              <motion.div
                className="absolute inset-0 -inset-x-8 -inset-y-4 rounded-full pointer-events-none"
                style={{
                  background: "radial-gradient(ellipse at center, transparent 40%, rgba(6, 182, 212, 0.15) 60%, transparent 80%)",
                  willChange: "transform, opacity",
                }}
                animate={{
                  scale: [1, 1.5, 2],
                  opacity: [0.8, 0.4, 0],
                }}
                transition={{
                  duration: 2,
                  repeat: Infinity,
                  ease: "easeOut",
                }}
              />
              <motion.div
                className="absolute inset-0 -inset-x-8 -inset-y-4 rounded-full pointer-events-none"
                style={{
                  background: "radial-gradient(ellipse at center, transparent 40%, rgba(59, 130, 246, 0.15) 60%, transparent 80%)",
                  willChange: "transform, opacity",
                }}
                animate={{
                  scale: [1, 1.5, 2],
                  opacity: [0.8, 0.4, 0],
                }}
                transition={{
                  duration: 2,
                  repeat: Infinity,
                  ease: "easeOut",
                  delay: 0.7,
                }}
              />
              {/* Inner glow border */}
              <motion.div
                className="absolute -inset-4 rounded-lg pointer-events-none"
                style={{
                  border: "1px solid transparent",
                  background: "linear-gradient(90deg, transparent, rgba(6, 182, 212, 0.3), rgba(59, 130, 246, 0.3), transparent) border-box",
                  WebkitMask: "linear-gradient(#fff 0 0) padding-box, linear-gradient(#fff 0 0)",
                  WebkitMaskComposite: "xor",
                  maskComposite: "exclude",
                  willChange: "opacity",
                }}
                animate={{
                  opacity: [0.3, 0.8, 0.3],
                }}
                transition={{
                  duration: 1.5,
                  repeat: Infinity,
                  ease: "easeInOut",
                }}
              />
            </>
          )}
          
          <motion.h1
            className="font-heading text-3xl sm:text-4xl md:text-5xl font-bold tracking-[0.2em] text-slate-50 relative z-10"
            style={{
              textShadow: phase !== "glitch" ? "0 0 15px rgba(6, 182, 212, 0.5), 0 0 30px rgba(59, 130, 246, 0.3)" : "none",
            }}
            initial={{ opacity: 0 }}
            animate={{ 
              opacity: 1,
              scale: phase === "loading" ? [1, 1.02, 1] : 1,
              filter: phase === "loading" 
                ? ["brightness(1)", "brightness(1.2)", "brightness(1)"]
                : "brightness(1)"
            }}
            transition={{ 
              opacity: { duration: 0.15 },
              scale: { duration: 2, repeat: Infinity, ease: "easeInOut" },
              filter: { duration: 2, repeat: Infinity, ease: "easeInOut" }
            }}
          >
            {displayText}
          </motion.h1>
        </div>

        {/* Progress bar */}
        <div className="absolute left-1/2 top-1/2 -translate-x-1/2 translate-y-8 w-40 sm:w-56 h-[1px] bg-slate-800/40">
          <motion.div
            className="h-full origin-left"
            style={{
              background: "linear-gradient(90deg, #3B82F6, #06b6d4)",
              boxShadow: "0 0 12px #06b6d4",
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