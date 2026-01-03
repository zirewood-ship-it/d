import { motion, AnimatePresence } from "framer-motion";
import { ReactNode, useState, useEffect } from "react";

interface PageTransitionProps {
  children: ReactNode;
}

const PageTransition = ({ children }: PageTransitionProps) => {
  const [isExiting, setIsExiting] = useState(false);
  const [showContent, setShowContent] = useState(false);

  useEffect(() => {
    // Small delay before showing content to allow panels to close first
    const timer = setTimeout(() => setShowContent(true), 50);
    return () => clearTimeout(timer);
  }, []);

  return (
    <>
      {/* Curtain Panels - appear on exit */}
      <AnimatePresence>
        {isExiting && (
          <>
            {/* Top Panel - slides down from top */}
            <motion.div
              className="fixed inset-x-0 top-0 h-1/2 z-[9998]"
              style={{ backgroundColor: "#020617" }}
              initial={{ y: "-100%" }}
              animate={{ y: 0 }}
              exit={{ y: "-100%" }}
              transition={{ duration: 0.25, ease: [0.7, 0, 0.3, 1] }}
            />

            {/* Bottom Panel - slides up from bottom */}
            <motion.div
              className="fixed inset-x-0 bottom-0 h-1/2 z-[9998]"
              style={{ backgroundColor: "#020617" }}
              initial={{ y: "100%" }}
              animate={{ y: 0 }}
              exit={{ y: "100%" }}
              transition={{ duration: 0.25, ease: [0.7, 0, 0.3, 1] }}
            />

            {/* Glowing Seam Line */}
            <motion.div
              className="fixed left-0 right-0 top-1/2 -translate-y-1/2 h-[2px] z-[9999]"
              style={{
                background: "linear-gradient(90deg, transparent, #06b6d4, #3B82F6, #06b6d4, transparent)",
                boxShadow: "0 0 20px #06b6d4, 0 0 40px rgba(6, 182, 212, 0.8), 0 0 60px rgba(59, 130, 246, 0.5)",
              }}
              initial={{ opacity: 0, scaleX: 0 }}
              animate={{ opacity: 1, scaleX: 1 }}
              exit={{ opacity: 0, scaleX: 0 }}
              transition={{ duration: 0.2, ease: "easeOut" }}
            />

            {/* Scanline overlay with CRT flicker */}
            <motion.div
              className="fixed inset-0 z-[9999] pointer-events-none"
              style={{
                background: `repeating-linear-gradient(
                  0deg,
                  transparent,
                  transparent 2px,
                  rgba(0, 0, 0, 0.15) 2px,
                  rgba(0, 0, 0, 0.15) 4px
                )`,
              }}
              initial={{ opacity: 0 }}
              animate={{ opacity: [0.4, 0.6, 0.45, 0.55, 0.5] }}
              exit={{ opacity: 0 }}
              transition={{ 
                opacity: { duration: 0.6, repeat: Infinity, repeatType: "reverse", ease: "easeInOut" },
              }}
            />

            {/* CRT Vignette Effect */}
            <motion.div
              className="fixed inset-0 z-[9999] pointer-events-none"
              style={{
                background: "radial-gradient(ellipse at center, transparent 0%, transparent 60%, rgba(0, 0, 0, 0.4) 100%)",
              }}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.15 }}
            />
          </>
        )}
      </AnimatePresence>

      {/* Page Content */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: showContent ? 1 : 0 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.2 }}
        onAnimationComplete={(definition) => {
          // When exit animation starts, trigger curtain
          if (definition === "exit") {
            setIsExiting(true);
          }
        }}
        style={{ 
          willChange: "opacity",
        }}
      >
        {children}
      </motion.div>
    </>
  );
};

export default PageTransition;