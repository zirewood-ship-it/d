import { motion, useMotionValue, useTransform, useSpring } from "framer-motion";
import { ArrowRight } from "lucide-react";
import { useRef } from "react";

const Hero3D = () => {
  const ref = useRef<HTMLDivElement>(null);
  
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  
  const rotateX = useSpring(useTransform(y, [-300, 300], [15, -15]), { stiffness: 150, damping: 20 });
  const rotateY = useSpring(useTransform(x, [-300, 300], [-15, 15]), { stiffness: 150, damping: 20 });

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!ref.current) return;
    const rect = ref.current.getBoundingClientRect();
    const centerX = rect.left + rect.width / 2;
    const centerY = rect.top + rect.height / 2;
    x.set(e.clientX - centerX);
    y.set(e.clientY - centerY);
  };

  const handleMouseLeave = () => {
    x.set(0);
    y.set(0);
  };

  return (
    <section className="min-h-screen flex items-center justify-center pt-32 pb-12 relative overflow-hidden">
      {/* Background effects */}
      <div className="absolute inset-0 bg-gradient-to-br from-background via-background to-primary/5" />
      <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-primary/10 rounded-full blur-3xl" />
      <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-accent/10 rounded-full blur-3xl" />

      <div className="container mx-auto px-6 relative z-10">
        <div className="flex flex-col items-center text-center">
          {/* 3D Tilt Card */}
          <motion.div
            ref={ref}
            onMouseMove={handleMouseMove}
            onMouseLeave={handleMouseLeave}
            style={{
              rotateX,
              rotateY,
              transformStyle: "preserve-3d",
            }}
            className="perspective-1000 mb-12"
          >
            <motion.div
              className="relative p-8 md:p-12 rounded-2xl glassmorphism border border-primary/30"
              style={{
                transformStyle: "preserve-3d",
                boxShadow: "0 25px 80px rgba(59, 130, 246, 0.3)",
              }}
            >
              {/* Holographic Code Block */}
              <motion.div
                style={{ transform: "translateZ(50px)" }}
                className="font-mono text-sm md:text-base text-left"
              >
                <div className="flex items-center gap-2 mb-4">
                  <div className="w-3 h-3 rounded-full bg-destructive/80" />
                  <div className="w-3 h-3 rounded-full bg-yellow-500/80" />
                  <div className="w-3 h-3 rounded-full bg-accent/80" />
                </div>
                <pre className="text-muted-foreground leading-relaxed">
                  <code>
                    <span className="text-primary">const</span> <span className="text-accent">architect</span> = {`{`}
                    {"\n"}  <span className="text-primary">name</span>: <span className="text-yellow-400">"Codaptive"</span>,
                    {"\n"}  <span className="text-primary">mission</span>: <span className="text-yellow-400">"Future-proof systems"</span>,
                    {"\n"}  <span className="text-primary">status</span>: <span className="text-accent">"OPERATIONAL"</span>
                    {"\n"}{`}`};
                  </code>
                </pre>
              </motion.div>
            </motion.div>
          </motion.div>

          {/* Badge */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="inline-block px-4 py-1.5 rounded-full border border-primary/30 bg-primary/5 text-primary text-sm font-medium mb-6 shadow-[0_0_15px_rgba(59,130,246,0.5)]"
          >
            Digital Ecosystem Architects
          </motion.div>

          {/* Main Headline - Ultra Bold */}
          <motion.h1
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="font-heading text-6xl md:text-8xl font-black leading-tight mb-6"
          >
            <span className="text-foreground">Future-Proof</span>
            <br />
            <span className="text-gradient">Digital Ecosystems</span>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
            className="text-lg md:text-xl text-muted-foreground max-w-2xl mb-8 font-body"
          >
            I don't use templates. I architect systems that scale with your ambition and evolve with your business.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5 }}
            className="flex flex-col sm:flex-row gap-4"
          >
            <a
              href="#services"
              className="inline-flex items-center justify-center gap-2 px-8 py-4 bg-primary text-primary-foreground rounded-lg font-semibold hover:bg-primary/90 transition-all duration-300 glow-card group"
            >
              Explore Services
              <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
            </a>
            <a
              href="#portfolio"
              className="inline-flex items-center justify-center gap-2 px-8 py-4 border border-border text-foreground rounded-lg font-semibold hover:bg-card transition-all duration-300"
            >
              View Work
            </a>
          </motion.div>
        </div>
      </div>
    </section>
  );
};

export default Hero3D;
