import { motion, AnimatePresence } from "framer-motion";
import { ReactNode, useState, useEffect, useCallback } from "react";

interface PageTransitionProps {
  children: ReactNode;
}

// Screen shake keyframes
const shakeKeyframes = {
  x: [0, -3, 3, -2, 2, 0],
  y: [0, 2, -2, 1, -1, 0],
};

const PageTransition = ({ children }: PageTransitionProps) => {
  const [isExiting, setIsExiting] = useState(false);
  const [showContent, setShowContent] = useState(false);
  const [shake, setShake] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setShowContent(true), 30);
    return () => clearTimeout(timer);
  }, []);

  // Trigger shake when panels meet
  const triggerShake = useCallback(() => {
    setShake(true);
    setTimeout(() => setShake(false), 150);
  }, []);

  return (
    <>
      {/* Curtain Panels */}
      <AnimatePresence>
        {isExiting && (
          <>
            {/* Top Panel */}
            <motion.div
              className="fixed inset-x-0 top-0 h-1/2 z-[9998] bg-slate-950"
              style={{ willChange: "transform" }}
              initial={{ y: "-100%" }}
              animate={{ y: 0 }}
              exit={{ y: "-100%" }}
              transition={{ duration: 0.2, ease: [0.65, 0, 0.35, 1] }}
              onAnimationComplete={() => triggerShake()}
            />

            {/* Bottom Panel */}
            <motion.div
              className="fixed inset-x-0 bottom-0 h-1/2 z-[9998] bg-slate-950"
              style={{ willChange: "transform" }}
              initial={{ y: "100%" }}
              animate={{ y: 0 }}
              exit={{ y: "100%" }}
              transition={{ duration: 0.2, ease: [0.65, 0, 0.35, 1] }}
            />

            {/* Glowing Seam */}
            <motion.div
              className="fixed left-0 right-0 top-1/2 -translate-y-1/2 h-[2px] z-[9999]"
              style={{
                background: "linear-gradient(90deg, transparent 5%, #06b6d4 30%, #3B82F6 50%, #06b6d4 70%, transparent 95%)",
                boxShadow: "0 0 15px #06b6d4, 0 0 30px rgba(6, 182, 212, 0.6)",
                willChange: "opacity, transform",
              }}
              initial={{ opacity: 0, scaleX: 0 }}
              animate={{ opacity: 1, scaleX: 1 }}
              exit={{ opacity: 0, scaleX: 0 }}
              transition={{ duration: 0.15 }}
            />

            {/* Scanlines - static for performance */}
            <motion.div
              className="fixed inset-0 z-[9999] pointer-events-none"
              style={{
                background: "repeating-linear-gradient(0deg, transparent, transparent 3px, rgba(0,0,0,0.1) 3px, rgba(0,0,0,0.1) 4px)",
              }}
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.4 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.1 }}
            />
          </>
        )}
      </AnimatePresence>

      {/* Page Content with shake effect */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{
          opacity: showContent ? 1 : 0,
          x: shake ? shakeKeyframes.x : 0,
          y: shake ? shakeKeyframes.y : 0,
        }}
        exit={{ opacity: 0 }}
        transition={{
          opacity: { duration: 0.15 },
          x: { duration: 0.15, ease: "easeOut" },
          y: { duration: 0.15, ease: "easeOut" },
        }}
        onAnimationComplete={(definition) => {
          if (definition === "exit") {
            setIsExiting(true);
          }
        }}
        style={{ willChange: "opacity, transform" }}
      >
        {children}
      </motion.div>
    </>
  );
};

export default PageTransition;