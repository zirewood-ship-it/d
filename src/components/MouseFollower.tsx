import { useState, useEffect, useRef } from "react";
import { motion, useSpring, useMotionValue, AnimatePresence } from "framer-motion";

interface TrailPoint {
  x: number;
  y: number;
  id: number;
}

const MouseFollower = () => {
  const [isVisible, setIsVisible] = useState(false);
  const [isTouchDevice, setIsTouchDevice] = useState(false);
  const [isHovering, setIsHovering] = useState(false);
  const [isClicking, setIsClicking] = useState(false);
  const [trail, setTrail] = useState<TrailPoint[]>([]);
  const trailIdRef = useRef(0);
  
  // Main cursor position
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);
  
  // Spring physics for smooth following
  const springConfig = { stiffness: 300, damping: 28, mass: 0.5 };
  const springX = useSpring(mouseX, springConfig);
  const springY = useSpring(mouseY, springConfig);
  
  // Outer ring with slower spring
  const outerSpringConfig = { stiffness: 100, damping: 20, mass: 1 };
  const outerX = useSpring(mouseX, outerSpringConfig);
  const outerY = useSpring(mouseY, outerSpringConfig);
  
  // Third ring - even slower
  const thirdSpringConfig = { stiffness: 50, damping: 15, mass: 1.5 };
  const thirdX = useSpring(mouseX, thirdSpringConfig);
  const thirdY = useSpring(mouseY, thirdSpringConfig);

  useEffect(() => {
    const checkTouchDevice = () => {
      setIsTouchDevice(
        "ontouchstart" in window || navigator.maxTouchPoints > 0
      );
    };
    checkTouchDevice();

    if (isTouchDevice) return;

    let lastTrailTime = 0;
    const TRAIL_INTERVAL = 50; // ms between trail points

    const handleMouseMove = (e: MouseEvent) => {
      mouseX.set(e.clientX);
      mouseY.set(e.clientY);
      setIsVisible(true);
      
      // Create trail points
      const now = Date.now();
      if (now - lastTrailTime > TRAIL_INTERVAL) {
        lastTrailTime = now;
        const newPoint = {
          x: e.clientX,
          y: e.clientY,
          id: trailIdRef.current++
        };
        setTrail(prev => [...prev.slice(-8), newPoint]);
      }
    };

    const handleMouseLeave = () => {
      setIsVisible(false);
      setTrail([]);
    };
    
    const handleMouseDown = () => setIsClicking(true);
    const handleMouseUp = () => setIsClicking(false);

    // Detect hoverable elements
    const handleMouseOver = (e: MouseEvent) => {
      const target = e.target as HTMLElement;
      const isInteractive = 
        target.tagName === 'BUTTON' ||
        target.tagName === 'A' ||
        target.closest('button') ||
        target.closest('a') ||
        target.classList.contains('cursor-pointer') ||
        target.closest('[role="button"]');
      setIsHovering(!!isInteractive);
    };

    window.addEventListener("mousemove", handleMouseMove);
    window.addEventListener("mouseover", handleMouseOver);
    window.addEventListener("mousedown", handleMouseDown);
    window.addEventListener("mouseup", handleMouseUp);
    document.body.addEventListener("mouseleave", handleMouseLeave);

    return () => {
      window.removeEventListener("mousemove", handleMouseMove);
      window.removeEventListener("mouseover", handleMouseOver);
      window.removeEventListener("mousedown", handleMouseDown);
      window.removeEventListener("mouseup", handleMouseUp);
      document.body.removeEventListener("mouseleave", handleMouseLeave);
    };
  }, [isTouchDevice, mouseX, mouseY]);

  // Clean up old trail points
  useEffect(() => {
    const cleanup = setInterval(() => {
      setTrail(prev => prev.slice(-6));
    }, 200);
    return () => clearInterval(cleanup);
  }, []);

  if (isTouchDevice) return null;

  return (
    <>
      {/* Ambient glow that follows cursor */}
      <motion.div
        className="fixed pointer-events-none z-0"
        style={{
          x: thirdX,
          y: thirdY,
          translateX: "-50%",
          translateY: "-50%",
        }}
      >
        <motion.div
          className="w-[500px] h-[500px] rounded-full"
          style={{
            background: "radial-gradient(circle, hsl(var(--primary) / 0.06) 0%, hsl(var(--accent) / 0.03) 40%, transparent 70%)",
            filter: "blur(60px)",
          }}
          animate={{
            opacity: isVisible ? 0.8 : 0,
            scale: isHovering ? 1.2 : 1,
          }}
          transition={{ duration: 0.5 }}
        />
      </motion.div>

      {/* Trail particles */}
      <AnimatePresence>
        {trail.map((point, index) => (
          <motion.div
            key={point.id}
            className="fixed pointer-events-none z-40"
            initial={{ 
              x: point.x - 4, 
              y: point.y - 4, 
              opacity: 0.6,
              scale: 1 
            }}
            animate={{ 
              opacity: 0, 
              scale: 0,
            }}
            exit={{ opacity: 0, scale: 0 }}
            transition={{ duration: 0.6, ease: "easeOut" }}
          >
            <div 
              className="w-2 h-2 rounded-full"
              style={{
                background: `linear-gradient(135deg, hsl(var(--primary) / ${0.3 + index * 0.05}), hsl(var(--accent) / ${0.2 + index * 0.03}))`,
                boxShadow: `0 0 10px hsl(var(--primary) / 0.3)`,
              }}
            />
          </motion.div>
        ))}
      </AnimatePresence>

      {/* Outer ring - orbiting particles effect */}
      <motion.div
        className="fixed pointer-events-none z-40"
        style={{
          x: outerX,
          y: outerY,
          translateX: "-50%",
          translateY: "-50%",
        }}
      >
        <motion.div
          className="relative"
          animate={{
            width: isHovering ? 80 : isClicking ? 30 : 50,
            height: isHovering ? 80 : isClicking ? 30 : 50,
            opacity: isVisible ? 1 : 0,
            rotate: 360,
          }}
          transition={{
            width: { type: "spring", stiffness: 300, damping: 20 },
            height: { type: "spring", stiffness: 300, damping: 20 },
            opacity: { duration: 0.3 },
            rotate: { duration: 8, repeat: Infinity, ease: "linear" },
          }}
        >
          {/* Orbiting dots */}
          {[0, 72, 144, 216, 288].map((angle, i) => (
            <motion.div
              key={i}
              className="absolute w-1.5 h-1.5 rounded-full"
              style={{
                background: i % 2 === 0 
                  ? "hsl(var(--primary))" 
                  : "hsl(var(--accent))",
                boxShadow: `0 0 8px ${i % 2 === 0 ? 'hsl(var(--primary))' : 'hsl(var(--accent))'}`,
                top: "50%",
                left: "50%",
                transform: `rotate(${angle}deg) translateX(${isHovering ? 38 : 23}px) translateY(-50%)`,
              }}
              animate={{
                scale: [1, 1.3, 1],
              }}
              transition={{
                duration: 2,
                delay: i * 0.2,
                repeat: Infinity,
              }}
            />
          ))}
          
          {/* Outer ring border */}
          <div 
            className="absolute inset-0 rounded-full border"
            style={{
              borderColor: isHovering 
                ? "hsl(var(--accent) / 0.4)" 
                : "hsl(var(--primary) / 0.2)",
              borderWidth: isHovering ? "2px" : "1px",
            }}
          />
        </motion.div>
      </motion.div>

      {/* Middle ring with gradient */}
      <motion.div
        className="fixed pointer-events-none z-40"
        style={{
          x: springX,
          y: springY,
          translateX: "-50%",
          translateY: "-50%",
        }}
      >
        <motion.div
          animate={{
            width: isHovering ? 50 : isClicking ? 20 : 32,
            height: isHovering ? 50 : isClicking ? 20 : 32,
            opacity: isVisible ? 1 : 0,
            rotate: -180,
          }}
          transition={{
            width: { type: "spring", stiffness: 400, damping: 25 },
            height: { type: "spring", stiffness: 400, damping: 25 },
            opacity: { duration: 0.2 },
            rotate: { duration: 6, repeat: Infinity, ease: "linear" },
          }}
          className="rounded-full"
          style={{
            border: "1.5px solid transparent",
            background: `linear-gradient(hsl(var(--background)), hsl(var(--background))) padding-box,
                        linear-gradient(135deg, hsl(var(--primary)), hsl(var(--accent)), hsl(var(--glow-violet))) border-box`,
          }}
        />
      </motion.div>

      {/* Core cursor dot */}
      <motion.div
        className="fixed pointer-events-none z-50"
        style={{
          x: springX,
          y: springY,
          translateX: "-50%",
          translateY: "-50%",
        }}
      >
        <motion.div
          animate={{
            width: isClicking ? 6 : isHovering ? 12 : 8,
            height: isClicking ? 6 : isHovering ? 12 : 8,
            opacity: isVisible ? 1 : 0,
            scale: isClicking ? 0.8 : 1,
          }}
          transition={{
            type: "spring",
            stiffness: 500,
            damping: 28,
          }}
          className="rounded-full"
          style={{
            background: isHovering 
              ? "linear-gradient(135deg, hsl(var(--accent)), hsl(var(--primary)))"
              : "hsl(var(--primary))",
            boxShadow: isHovering
              ? "0 0 20px hsl(var(--accent)), 0 0 40px hsl(var(--primary) / 0.5)"
              : "0 0 15px hsl(var(--primary) / 0.6)",
          }}
        />
      </motion.div>

      {/* Click ripple effect */}
      <AnimatePresence>
        {isClicking && (
          <motion.div
            className="fixed pointer-events-none z-40"
            style={{
              x: springX,
              y: springY,
              translateX: "-50%",
              translateY: "-50%",
            }}
            initial={{ scale: 0.5, opacity: 0.8 }}
            animate={{ scale: 2, opacity: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.5, ease: "easeOut" }}
          >
            <div 
              className="w-12 h-12 rounded-full border-2"
              style={{
                borderColor: "hsl(var(--primary))",
              }}
            />
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};

export default MouseFollower;