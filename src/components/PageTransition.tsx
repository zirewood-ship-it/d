import { motion, AnimatePresence } from "framer-motion";
import { ReactNode, useState, useEffect, useCallback } from "react";

interface PageTransitionProps {
  children: ReactNode;
}

const PageTransition = ({ children }: PageTransitionProps) => {
  const [isExiting, setIsExiting] = useState(false);
  const [showContent, setShowContent] = useState(false);
  const [shake, setShake] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setShowContent(true), 50);
    return () => clearTimeout(timer);
  }, []);

  const triggerShake = useCallback(() => {
    setShake(true);
    setTimeout(() => setShake(false), 150);
  }, []);

  return (
    <>
      {/* Premium Curtain Panels */}
      <AnimatePresence>
        {isExiting && (
          <>
            {/* Top Panel with gradient */}
            <motion.div
              className="fixed inset-x-0 top-0 h-1/2 z-[9998]"
              style={{ 
                willChange: "transform",
                background: "linear-gradient(to bottom, hsl(var(--background)), hsl(var(--background) / 0.95))"
              }}
              initial={{ y: "-100%", skewY: 0 }}
              animate={{ y: 0, skewY: 0 }}
              exit={{ y: "-100%" }}
              transition={{ duration: 0.25, ease: [0.65, 0, 0.35, 1] }}
              onAnimationComplete={() => triggerShake()}
            />

            {/* Bottom Panel with gradient */}
            <motion.div
              className="fixed inset-x-0 bottom-0 h-1/2 z-[9998]"
              style={{ 
                willChange: "transform",
                background: "linear-gradient(to top, hsl(var(--background)), hsl(var(--background) / 0.95))"
              }}
              initial={{ y: "100%" }}
              animate={{ y: 0 }}
              exit={{ y: "100%" }}
              transition={{ duration: 0.25, ease: [0.65, 0, 0.35, 1] }}
            />

            {/* Enhanced Glowing Seam */}
            <motion.div
              className="fixed left-0 right-0 top-1/2 -translate-y-1/2 h-[3px] z-[9999]"
              style={{
                background: "linear-gradient(90deg, transparent 0%, hsl(var(--accent)) 20%, hsl(var(--primary)) 50%, hsl(var(--accent)) 80%, transparent 100%)",
                boxShadow: "0 0 20px hsl(var(--primary)), 0 0 40px hsl(var(--primary) / 0.6), 0 0 80px hsl(var(--primary) / 0.3)",
                willChange: "opacity, transform",
              }}
              initial={{ opacity: 0, scaleX: 0 }}
              animate={{ opacity: 1, scaleX: 1 }}
              exit={{ opacity: 0, scaleX: 0 }}
              transition={{ duration: 0.2 }}
            />

            {/* Particle burst effect */}
            {[...Array(12)].map((_, i) => (
              <motion.div
                key={i}
                className="fixed w-1 h-1 rounded-full bg-primary z-[9999]"
                style={{
                  left: `${10 + i * 7}%`,
                  top: "50%",
                }}
                initial={{ opacity: 0, scale: 0 }}
                animate={{ 
                  opacity: [0, 1, 0],
                  scale: [0, 1.5, 0],
                  y: [0, (i % 2 === 0 ? -30 : 30) - 10],
                }}
                transition={{ duration: 0.4, delay: i * 0.02 }}
              />
            ))}
          </>
        )}
      </AnimatePresence>

      {/* Page Content with premium reveal */}
      <motion.div
        initial={{ opacity: 0, y: 20, filter: "blur(10px)" }}
        animate={{
          opacity: showContent ? 1 : 0,
          y: showContent ? (shake ? [0, -2, 2, -1, 1, 0] : 0) : 20,
          filter: showContent ? "blur(0px)" : "blur(10px)",
        }}
        exit={{ opacity: 0, y: -10, filter: "blur(5px)" }}
        transition={{
          opacity: { duration: 0.4 },
          y: { duration: shake ? 0.15 : 0.5 },
          filter: { duration: 0.5 },
        }}
        onAnimationComplete={(definition) => {
          if (definition === "exit") {
            setIsExiting(true);
          }
        }}
        style={{ willChange: "opacity, transform, filter" }}
      >
        {children}
      </motion.div>
    </>
  );
};

export default PageTransition;