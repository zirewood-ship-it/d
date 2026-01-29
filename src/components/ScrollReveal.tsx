import { motion, useInView, Variants, useScroll, useTransform } from "framer-motion";
import { useRef, ReactNode } from "react";

type AnimationVariant = "fadeUp" | "fadeDown" | "fadeLeft" | "fadeRight" | "scale" | "blur" | "rotate" | "slideUp" | "zoomIn" | "glide";

interface ScrollRevealProps {
  children: ReactNode;
  className?: string;
  delay?: number;
  duration?: number;
  variant?: AnimationVariant;
  threshold?: number;
  once?: boolean;
}

const getVariants = (variant: AnimationVariant): Variants => {
  const variants: Record<AnimationVariant, Variants> = {
    fadeUp: {
      hidden: { opacity: 0, y: 80, filter: "blur(10px)" },
      visible: { opacity: 1, y: 0, filter: "blur(0px)" },
    },
    fadeDown: {
      hidden: { opacity: 0, y: -80, filter: "blur(10px)" },
      visible: { opacity: 1, y: 0, filter: "blur(0px)" },
    },
    fadeLeft: {
      hidden: { opacity: 0, x: -100, filter: "blur(10px)" },
      visible: { opacity: 1, x: 0, filter: "blur(0px)" },
    },
    fadeRight: {
      hidden: { opacity: 0, x: 100, filter: "blur(10px)" },
      visible: { opacity: 1, x: 0, filter: "blur(0px)" },
    },
    scale: {
      hidden: { opacity: 0, scale: 0.8, filter: "blur(8px)" },
      visible: { opacity: 1, scale: 1, filter: "blur(0px)" },
    },
    blur: {
      hidden: { opacity: 0, filter: "blur(30px)" },
      visible: { opacity: 1, filter: "blur(0px)" },
    },
    rotate: {
      hidden: { opacity: 0, rotate: -15, y: 60, scale: 0.9 },
      visible: { opacity: 1, rotate: 0, y: 0, scale: 1 },
    },
    slideUp: {
      hidden: { opacity: 0, y: 100, scale: 0.95 },
      visible: { opacity: 1, y: 0, scale: 1 },
    },
    zoomIn: {
      hidden: { opacity: 0, scale: 0.5, filter: "blur(20px)" },
      visible: { opacity: 1, scale: 1, filter: "blur(0px)" },
    },
    glide: {
      hidden: { opacity: 0, x: -50, y: 30, rotateY: -10 },
      visible: { opacity: 1, x: 0, y: 0, rotateY: 0 },
    },
  };

  return variants[variant];
};

const ScrollReveal = ({ 
  children, 
  className = "", 
  delay = 0,
  duration = 0.8,
  variant = "fadeUp",
  threshold = 0.15,
  once = true,
}: ScrollRevealProps) => {
  const ref = useRef<HTMLDivElement>(null);
  const isInView = useInView(ref, { 
    once, 
    amount: threshold,
  });

  const variants = getVariants(variant);

  return (
    <motion.div
      ref={ref}
      initial="hidden"
      animate={isInView ? "visible" : "hidden"}
      variants={variants}
      transition={{
        duration,
        delay,
        ease: [0.25, 0.4, 0.25, 1],
      }}
      className={className}
      style={{ willChange: "opacity, transform, filter" }}
    >
      {children}
    </motion.div>
  );
};

// Stagger container for child animations
interface StaggerContainerProps {
  children: ReactNode;
  className?: string;
  staggerDelay?: number;
  threshold?: number;
  delayChildren?: number;
}

export const StaggerContainer = ({
  children,
  className = "",
  staggerDelay = 0.1,
  threshold = 0.1,
  delayChildren = 0.2,
}: StaggerContainerProps) => {
  const ref = useRef<HTMLDivElement>(null);
  const isInView = useInView(ref, { once: true, amount: threshold });

  return (
    <motion.div
      ref={ref}
      initial="hidden"
      animate={isInView ? "visible" : "hidden"}
      variants={{
        hidden: {},
        visible: {
          transition: {
            staggerChildren: staggerDelay,
            delayChildren,
          },
        },
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
};

// Stagger item for use inside StaggerContainer
interface StaggerItemProps {
  children: ReactNode;
  className?: string;
  variant?: AnimationVariant;
}

export const StaggerItem = ({
  children,
  className = "",
  variant = "fadeUp",
}: StaggerItemProps) => {
  const variants = getVariants(variant);

  return (
    <motion.div
      variants={variants}
      transition={{
        duration: 0.7,
        ease: [0.25, 0.4, 0.25, 1],
      }}
      className={className}
      style={{ willChange: "opacity, transform, filter" }}
    >
      {children}
    </motion.div>
  );
};

// Parallax component for scroll-based movement
interface ParallaxProps {
  children: ReactNode;
  className?: string;
  speed?: number;
  direction?: "up" | "down";
}

export const Parallax = ({
  children,
  className = "",
  speed = 0.5,
  direction = "up",
}: ParallaxProps) => {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "end start"]
  });
  
  const yValue = direction === "up" ? speed * 100 : -speed * 100;
  const y = useTransform(scrollYProgress, [0, 1], [yValue, -yValue]);

  return (
    <motion.div
      ref={ref}
      className={className}
      style={{
        y,
        willChange: "transform",
      }}
    >
      {children}
    </motion.div>
  );
};

// Text reveal animation
interface TextRevealProps {
  text: string;
  className?: string;
  delay?: number;
  staggerDelay?: number;
}

export const TextReveal = ({
  text,
  className = "",
  delay = 0,
  staggerDelay = 0.03,
}: TextRevealProps) => {
  const ref = useRef<HTMLDivElement>(null);
  const isInView = useInView(ref, { once: true, amount: 0.5 });
  const words = text.split(" ");

  return (
    <span ref={ref} className={`inline-flex flex-wrap ${className}`}>
      {words.map((word, i) => (
        <span key={i} className="overflow-hidden inline-block mr-[0.25em]">
          <motion.span
            className="inline-block"
            initial={{ y: "100%", opacity: 0 }}
            animate={isInView ? { y: 0, opacity: 1 } : {}}
            transition={{
              duration: 0.6,
              delay: delay + i * staggerDelay,
              ease: [0.25, 0.4, 0.25, 1],
            }}
          >
            {word}
          </motion.span>
        </span>
      ))}
    </span>
  );
};

// Split line reveal
interface SplitRevealProps {
  children: ReactNode;
  className?: string;
  delay?: number;
}

export const SplitReveal = ({
  children,
  className = "",
  delay = 0,
}: SplitRevealProps) => {
  const ref = useRef<HTMLDivElement>(null);
  const isInView = useInView(ref, { once: true, amount: 0.3 });

  return (
    <div ref={ref} className={`overflow-hidden ${className}`}>
      <motion.div
        initial={{ y: "110%" }}
        animate={isInView ? { y: 0 } : {}}
        transition={{
          duration: 0.8,
          delay,
          ease: [0.25, 0.4, 0.25, 1],
        }}
      >
        {children}
      </motion.div>
    </div>
  );
};

export default ScrollReveal;