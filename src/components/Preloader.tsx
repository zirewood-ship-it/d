import { useState, useEffect, useCallback } from "react";
import { motion } from "framer-motion";

interface PreloaderProps {
  onComplete: () => void;
}

const Preloader = ({ onComplete }: PreloaderProps) => {
  const [phase, setPhase] = useState<"flicker" | "loading" | "splitting" | "done">("flicker");
  const [displayText, setDisplayText] = useState("CODAPTIVE");

  const handleComplete = useCallback(() => {
    onComplete();
  }, [onComplete]);

  // Glitch/scramble effect for text
  useEffect(() => {
    const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789@#$%";
    const targetText = "CODAPTIVE";
    let flickerCount = 0;
    const maxFlickers = 6;

    const flickerInterval = setInterval(() => {
      if (flickerCount < maxFlickers) {
        // Scramble some characters randomly
        const scrambled = targetText
          .split("")
          .map((char, i) => {
            if (Math.random() > 0.5) {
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
    }, 50);

    return () => clearInterval(flickerInterval);
  }, []);

  // Animation sequence
  useEffect(() => {
    const timers: NodeJS.Timeout[] = [];

    // Text flickers in (0.0s - 0.2s)
    // Progress starts (0.2s)
    timers.push(setTimeout(() => setPhase("loading"), 200));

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
      className="fixed inset-0 flex flex-col items-center justify-center overflow-hidden"
      style={{ 
        zIndex: 9999,
        backgroundColor: "#020617", // slate-950
      }}
    >
      {/* Top Half - moves up when splitting */}
      <motion.div
        className="absolute inset-x-0 top-0 h-1/2"
        style={{ backgroundColor: "#020617" }}
        initial={{ y: 0 }}
        animate={{ y: phase === "splitting" ? "-100%" : 0 }}
        transition={{ duration: 0.3, ease: [0.4, 0, 0.2, 1] }}
      />

      {/* Bottom Half - moves down when splitting */}
      <motion.div
        className="absolute inset-x-0 bottom-0 h-1/2"
        style={{ backgroundColor: "#020617" }}
        initial={{ y: 0 }}
        animate={{ y: phase === "splitting" ? "100%" : 0 }}
        transition={{ duration: 0.3, ease: [0.4, 0, 0.2, 1] }}
      />

      {/* Content Container - fades out during split */}
      <motion.div
        className="relative z-10 flex flex-col items-center"
        initial={{ opacity: 0 }}
        animate={{ 
          opacity: phase === "splitting" ? 0 : 1,
        }}
        transition={{ duration: 0.15 }}
      >
        {/* Glitching Text */}
        <motion.h1
          className="font-heading text-3xl sm:text-4xl md:text-5xl font-bold tracking-[0.3em] text-slate-50"
          style={{
            textShadow: phase !== "flicker" 
              ? "0 0 20px rgba(59, 130, 246, 0.5), 0 0 40px rgba(103, 232, 249, 0.3)"
              : "none",
          }}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.1 }}
        >
          {displayText}
        </motion.h1>

        {/* Progress Bar Container */}
        <div className="mt-8 w-48 sm:w-64 h-[1px] bg-slate-800 relative overflow-hidden">
          {/* Animated Progress Line */}
          <motion.div
            className="absolute inset-y-0 left-0 h-full"
            style={{
              background: "linear-gradient(90deg, #3B82F6, #06b6d4)",
              boxShadow: "0 0 15px #06b6d4, 0 0 30px rgba(6, 182, 212, 0.5)",
            }}
            initial={{ width: "0%" }}
            animate={{
              width: phase === "flicker" ? "0%" : phase === "loading" || phase === "splitting" ? "100%" : "0%",
            }}
            transition={{
              duration: 1.0,
              ease: [0.16, 1, 0.3, 1], // Ease out expo - fast start, slow end
              delay: phase === "loading" ? 0 : 0,
            }}
          />
        </div>
      </motion.div>
    </div>
  );
};

export default Preloader;