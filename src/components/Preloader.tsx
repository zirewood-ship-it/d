import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";

interface PreloaderProps {
  onComplete: () => void;
}

const Preloader = ({ onComplete }: PreloaderProps) => {
  const [count, setCount] = useState(0);
  const [isFinished, setIsFinished] = useState(false);

  // 1. Handle the Counter & Timing
  useEffect(() => {
    const duration = 2000; // 2 seconds total load time
    const steps = 20;
    const intervalTime = duration / steps;

    const timer = setInterval(() => {
      setCount((prev) => {
        if (prev >= 100) {
          clearInterval(timer);
          setIsFinished(true);
          return 100;
        }
        return prev + 5; // Increment by 5
      });
    }, intervalTime);

    // 2. Trigger the "onComplete" callback after the split animation finishes
    if (isFinished) {
      const exitTimer = setTimeout(() => {
        onComplete();
      }, 1000); // Wait 1s for the curtain to open
      return () => clearTimeout(exitTimer);
    }

    return () => clearInterval(timer);
  }, [isFinished, onComplete]);

  return (
    <div className="fixed inset-0 z-[9999] flex flex-col pointer-events-none">
      
      {/* TOP CURTAIN */}
      <motion.div
        initial={{ y: 0 }}
        animate={{ y: isFinished ? "-100%" : "0%" }}
        transition={{ duration: 0.8, ease: [0.76, 0, 0.24, 1], delay: 0.2 }}
        className="relative w-full h-1/2 bg-background border-b border-primary/20 flex items-end justify-center overflow-hidden"
      >
        {/* Subtle Grid Pattern Background */}
        <div className="absolute inset-0 opacity-[0.03]" 
             style={{ backgroundImage: 'linear-gradient(#999 1px, transparent 1px), linear-gradient(90deg, #999 1px, transparent 1px)', backgroundSize: '40px 40px' }} 
        />
      </motion.div>

      {/* BOTTOM CURTAIN */}
      <motion.div
        initial={{ y: 0 }}
        animate={{ y: isFinished ? "100%" : "0%" }}
        transition={{ duration: 0.8, ease: [0.76, 0, 0.24, 1], delay: 0.2 }}
        className="relative w-full h-1/2 bg-background border-t border-primary/20 flex items-start justify-center overflow-hidden"
      >
        <div className="absolute inset-0 opacity-[0.03]" 
             style={{ backgroundImage: 'linear-gradient(#999 1px, transparent 1px), linear-gradient(90deg, #999 1px, transparent 1px)', backgroundSize: '40px 40px' }} 
        />
      </motion.div>

      {/* CENTER CONTENT (The Brand & Counter) */}
      <motion.div
        className="absolute inset-0 flex flex-col items-center justify-center z-50"
        animate={{ opacity: isFinished ? 0 : 1 }}
        transition={{ duration: 0.4 }}
      >
        <div className="relative flex flex-col items-center">
          
          {/* Brand Name with Reveal Effect */}
          <div className="overflow-hidden mb-4">
            <motion.h1
              initial={{ y: 100 }}
              animate={{ y: 0 }}
              transition={{ duration: 0.8, ease: "easeOut" }}
              className="text-4xl md:text-6xl font-bold font-heading tracking-tight text-foreground flex items-center gap-2"
            >
              Codaptive<span className="text-primary">.</span>
            </motion.h1>
          </div>

          {/* Loading Percentage */}
          <div className="flex items-center gap-4 mt-2">
            <span className="text-6xl md:text-8xl font-light tabular-nums text-muted-foreground/20">
              {count}
            </span>
            <span className="text-sm font-medium tracking-widest text-primary uppercase rotate-90 origin-left translate-y-2">
              Loading
            </span>
          </div>

        </div>
      </motion.div>
    </div>
  );
};

export default Preloader;