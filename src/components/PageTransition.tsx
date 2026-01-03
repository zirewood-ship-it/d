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

            {/* Scanline overlay */}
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
              animate={{ opacity: 0.5 }}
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