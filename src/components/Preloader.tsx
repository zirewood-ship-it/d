import { useState, useEffect, useCallback } from "react";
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

  // Glitch/scramble effect for text
  useEffect(() => {
    const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789@#$%&";
    const targetText = "CODAPTIVE";
    let flickerCount = 0;
    const maxFlickers = 8;

    const flickerInterval = setInterval(() => {
      if (flickerCount < maxFlickers) {
        const scrambled = targetText
          .split("")
          .map((char) => {
            if (Math.random() > 0.6) {
              return chars[Math.floor(Math.random() * chars.length)];
            }
            return char;
          })
          .join("");
        setDisplayText(scrambled);
        flickerCount++;
      } else {
        setDisplayText(targetText);
        clearInterval(flickerInterval);
      }
    }, 60);

    return () => clearInterval(flickerInterval);
  }, []);

  // Animation sequence
  useEffect(() => {
    const timers: NodeJS.Timeout[] = [];

    // Start loading phase at 0.5s (after glitch)
    timers.push(setTimeout(() => setPhase("loading"), 500));

    // Split phase at 1.2s
    timers.push(setTimeout(() => setPhase("splitting"), 1200));

    // Complete at 1.5s
    timers.push(setTimeout(() => {
      setPhase("done");
      handleComplete();
    }, 1500));

    return () => timers.forEach(clearTimeout);
  }, [handleComplete]);

  if (phase === "done") {
    return null;
  }

  return (
    <div
      className="fixed inset-0 overflow-hidden"
      style={{ zIndex: 9999 }}
    >
      {/* Top Panel */}
      <motion.div
        className="absolute inset-x-0 top-0 h-1/2 z-10"
        style={{ backgroundColor: "#020617" }}
        initial={{ y: 0 }}
        animate={{ y: phase === "splitting" ? "-100%" : 0 }}
        transition={{ duration: 0.3, ease: [0.7, 0, 0.3, 1] }}
      />

      {/* Bottom Panel */}
      <motion.div
        className="absolute inset-x-0 bottom-0 h-1/2 z-10"
        style={{ backgroundColor: "#020617" }}
        initial={{ y: 0 }}
        animate={{ y: phase === "splitting" ? "100%" : 0 }}
        transition={{ duration: 0.3, ease: [0.7, 0, 0.3, 1] }}
      />

      {/* Glowing Seam Line - at the center where panels meet */}
      <motion.div
        className="absolute left-0 right-0 top-1/2 -translate-y-1/2 h-[2px] z-15"
        style={{
          background: "linear-gradient(90deg, transparent, #06b6d4, #3B82F6, #06b6d4, transparent)",
          boxShadow: "0 0 20px #06b6d4, 0 0 40px rgba(6, 182, 212, 0.8), 0 0 60px rgba(59, 130, 246, 0.5)",
        }}
        initial={{ opacity: 0, scaleX: 0 }}
        animate={{ 
          opacity: phase === "splitting" ? 1 : phase === "loading" ? 0.6 : 0,
          scaleX: phase === "splitting" ? 1 : phase === "loading" ? 0.3 : 0,
        }}
        transition={{ duration: 0.2, ease: "easeOut" }}
      />

      {/* Scanline Overlay with CRT Flicker */}
      <motion.div
        className="absolute inset-0 z-20 pointer-events-none"
        style={{
          background: `repeating-linear-gradient(
            0deg,
            transparent,
            transparent 2px,
            rgba(0, 0, 0, 0.15) 2px,
            rgba(0, 0, 0, 0.15) 4px
          )`,
        }}
        initial={{ opacity: 0.5 }}
        animate={{ 
          opacity: phase === "splitting" ? 0 : [0.4, 0.6, 0.45, 0.55, 0.5],
        }}
        transition={{ 
          opacity: phase === "splitting" 
            ? { duration: 0.15, ease: "easeOut" }
            : { duration: 0.8, repeat: Infinity, repeatType: "reverse", ease: "easeInOut" },
        }}
      />

      {/* CRT Vignette Effect */}
      <div
        className="absolute inset-0 z-21 pointer-events-none"
        style={{
          background: "radial-gradient(ellipse at center, transparent 0%, transparent 60%, rgba(0, 0, 0, 0.4) 100%)",
          opacity: phase === "splitting" ? 0 : 1,
          transition: "opacity 0.15s ease-out",
        }}
      />

      {/* Content Layer */}
      <motion.div
        className="absolute inset-0 z-30 flex flex-col items-center justify-center"
        initial={{ opacity: 1 }}
        animate={{ opacity: phase === "splitting" ? 0 : 1 }}
        transition={{ duration: 0.1 }}
      >
        {/* Glitching Text */}
        <motion.h1
          className="font-heading text-3xl sm:text-4xl md:text-5xl font-bold tracking-[0.2em] text-slate-50 relative"
          style={{
            textShadow: phase !== "glitch" 
              ? "0 0 20px rgba(6, 182, 212, 0.6), 0 0 40px rgba(59, 130, 246, 0.4)"
              : "none",
          }}
          initial={{ opacity: 0 }}
          animate={{ 
            opacity: 1,
            x: phase === "glitch" ? [0, -2, 2, -1, 1, 0] : 0,
          }}
          transition={{ 
            opacity: { duration: 0.1 },
            x: { duration: 0.4, ease: "easeInOut" },
          }}
        >
          {displayText}
        </motion.h1>

        {/* The Central Line - positioned at vertical center */}
        <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-48 sm:w-64 md:w-80">
          <div className="relative h-[1px] bg-slate-800/50 mt-16">
            {/* Animated Progress Line */}
            <motion.div
              className="absolute inset-y-0 left-0 h-full"
              style={{
                background: "linear-gradient(90deg, #3B82F6, #06b6d4)",
                boxShadow: "0 0 20px #06b6d4, 0 0 40px rgba(6, 182, 212, 0.6)",
              }}
              initial={{ width: "0%" }}
              animate={{
                width: phase === "glitch" ? "0%" : "100%",
              }}
              transition={{
                duration: 0.7,
                ease: [0.16, 1, 0.3, 1],
                delay: phase === "loading" ? 0 : 0,
              }}
            />
          </div>
        </div>
      </motion.div>
    </div>
  );
};

export default Preloader;