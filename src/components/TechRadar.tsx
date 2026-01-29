import { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import ScrollReveal from "./ScrollReveal";

interface OrbitNode {
  name: string;
  icon: string;
  orbit: number;
  speed: number;
  startAngle: number;
}

const orbitNodes: OrbitNode[] = [
  { name: "React", icon: "⚛️", orbit: 1, speed: 20, startAngle: 0 },
  { name: "Python", icon: "🐍", orbit: 2, speed: 25, startAngle: 90 },
  { name: "Supabase", icon: "⚡", orbit: 1, speed: 22, startAngle: 180 },
  { name: "AI Agents", icon: "🤖", orbit: 2, speed: 18, startAngle: 270 },
  { name: "Node.js", icon: "🟢", orbit: 3, speed: 30, startAngle: 45 },
  { name: "TypeScript", icon: "📘", orbit: 3, speed: 28, startAngle: 225 },
];

const TechRadar = () => {
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 });
  const containerRef = useRef<HTMLDivElement>(null);
  const [time, setTime] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setTime((t) => t + 0.016);
    }, 16);
    return () => clearInterval(interval);
  }, []);

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width - 0.5) * 20;
    const y = ((e.clientY - rect.top) / rect.height - 0.5) * 20;
    setMousePos({ x, y });
  };

  const orbitSizes = [120, 180, 240];

  return (
    <section className="section-spacing relative overflow-hidden">
      {/* Background gradient */}
      <div className="absolute inset-0 bg-gradient-to-b from-background via-card/30 to-background" />
      
      <div className="section-container relative z-10">
        <ScrollReveal>
          <div className="text-center mb-10 sm:mb-12 md:mb-16">
            <span className="text-primary text-xs sm:text-sm font-medium uppercase tracking-wider font-mono">
              // Our Methodology
            </span>
            <h2 className="font-heading text-fluid-2xl md:text-fluid-3xl font-bold mt-3 sm:mt-4 mb-4 sm:mb-6">
              The <span className="text-gradient">Tech Radar</span>
            </h2>
            <p className="text-muted-foreground max-w-2xl mx-auto text-fluid-base px-4">
              We bypass syntax limitations. We architect solutions using AI-augmented workflows for 10x velocity.
            </p>
          </div>
        </ScrollReveal>

        <div className="flex flex-col lg:flex-row items-center gap-8 md:gap-10 lg:gap-12">
          {/* Radar Visualization */}
          <ScrollReveal delay={0.2}>
            <div
              ref={containerRef}
              onMouseMove={handleMouseMove}
              onMouseLeave={() => setMousePos({ x: 0, y: 0 })}
              className="relative w-[320px] h-[320px] md:w-[500px] md:h-[500px] mx-auto"
              style={{
                perspective: "1000px",
              }}
            >
              <motion.div
                className="absolute inset-0"
                animate={{
                  rotateX: mousePos.y * 0.5,
                  rotateY: mousePos.x * 0.5,
                }}
                transition={{ type: "spring", stiffness: 100, damping: 20 }}
                style={{ transformStyle: "preserve-3d" }}
              >
                {/* Orbit rings */}
                {orbitSizes.map((size, i) => (
                  <div
                    key={i}
                    className="absolute rounded-full border border-primary/20"
                    style={{
                      width: size * 2,
                      height: size * 2,
                      left: "50%",
                      top: "50%",
                      transform: "translate(-50%, -50%)",
                    }}
                  />
                ))}

                {/* Radar sweep */}
                <motion.div
                  className="absolute left-1/2 top-1/2 origin-bottom"
                  style={{
                    width: 2,
                    height: orbitSizes[2],
                    background: "linear-gradient(to top, hsl(var(--primary) / 0.5), transparent)",
                    transformOrigin: "bottom center",
                  }}
                  animate={{ rotate: 360 }}
                  transition={{ duration: 4, repeat: Infinity, ease: "linear" }}
                />

                {/* Center core */}
                <motion.div
                  className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-20 h-20 md:w-28 md:h-28 rounded-full bg-gradient-to-br from-primary/30 to-accent/30 border border-primary/50 flex items-center justify-center"
                  animate={{
                    boxShadow: [
                      "0 0 20px hsl(var(--primary) / 0.3)",
                      "0 0 40px hsl(var(--primary) / 0.5)",
                      "0 0 20px hsl(var(--primary) / 0.3)",
                    ],
                  }}
                  transition={{ duration: 2, repeat: Infinity }}
                >
                  <div className="text-center">
                    <span className="text-2xl md:text-3xl">🧠</span>
                    <p className="text-xs font-medium text-primary mt-1">Agentic Core</p>
                  </div>
                </motion.div>

                {/* Orbiting nodes */}
                {orbitNodes.map((node, index) => {
                  const orbitRadius = orbitSizes[node.orbit - 1];
                  const angle = (node.startAngle + time * node.speed) * (Math.PI / 180);
                  const x = Math.cos(angle) * orbitRadius;
                  const y = Math.sin(angle) * orbitRadius;

                  return (
                    <motion.div
                      key={node.name}
                      className="absolute left-1/2 top-1/2 w-12 h-12 md:w-16 md:h-16 -ml-6 -mt-6 md:-ml-8 md:-mt-8 rounded-xl bg-card border border-border flex flex-col items-center justify-center cursor-pointer group"
                      style={{
                        x,
                        y,
                        boxShadow: "0 4px 20px hsl(var(--primary) / 0.1)",
                      }}
                      whileHover={{
                        scale: 1.2,
                        boxShadow: "0 4px 30px hsl(var(--primary) / 0.3)",
                      }}
                      initial={{ opacity: 0, scale: 0 }}
                      animate={{ opacity: 1, scale: 1 }}
                      transition={{ delay: index * 0.1 + 0.5 }}
                    >
                      <span className="text-lg md:text-xl">{node.icon}</span>
                      <span className="text-[8px] md:text-[10px] text-muted-foreground mt-0.5 opacity-0 group-hover:opacity-100 transition-opacity">
                        {node.name}
                      </span>
                    </motion.div>
                  );
                })}

                {/* Connection lines (subtle) */}
                <svg
                  className="absolute inset-0 w-full h-full pointer-events-none"
                  style={{ transform: "translate(0, 0)" }}
                >
                  {orbitNodes.slice(0, 4).map((node, i) => {
                    const orbitRadius = orbitSizes[node.orbit - 1];
                    const angle = (node.startAngle + time * node.speed) * (Math.PI / 180);
                    const x = Math.cos(angle) * orbitRadius + 250;
                    const y = Math.sin(angle) * orbitRadius + 250;
                    return (
                      <line
                        key={i}
                        x1="250"
                        y1="250"
                        x2={x}
                        y2={y}
                        stroke="hsl(var(--primary) / 0.1)"
                        strokeWidth="1"
                        strokeDasharray="4 4"
                        className="hidden md:block"
                      />
                    );
                  })}
                </svg>
              </motion.div>
            </div>
          </ScrollReveal>

          {/* Text content */}
          <ScrollReveal delay={0.4}>
            <div className="max-w-lg text-center lg:text-left px-4 lg:px-0">
              <h3 className="font-heading text-xl sm:text-2xl md:text-3xl font-bold mb-3 sm:mb-4">
                AI-Augmented Development
              </h3>
              <p className="text-muted-foreground mb-4 sm:mb-6 leading-relaxed text-fluid-base">
                Our Agentic Core orchestrates a constellation of modern technologies. 
                We don't just write code—we architect intelligent systems that adapt, 
                scale, and evolve with your business.
              </p>
              <ul className="space-y-2 sm:space-y-3">
                {[
                  "10x development velocity with AI pair programming",
                  "Self-healing infrastructure with automated monitoring",
                  "Real-time data pipelines with instant insights",
                  "Modular microservices for infinite scalability",
                ].map((item, i) => (
                  <motion.li
                    key={i}
                    initial={{ opacity: 0, x: -20 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    transition={{ delay: i * 0.1 + 0.6 }}
                    viewport={{ once: true }}
                    className="flex items-start lg:items-center gap-2 sm:gap-3 text-xs sm:text-sm text-foreground"
                  >
                    <span className="w-1.5 h-1.5 sm:w-2 sm:h-2 rounded-full bg-primary mt-1.5 lg:mt-0 shrink-0" />
                    {item}
                  </motion.li>
                ))}
              </ul>
            </div>
          </ScrollReveal>
        </div>
      </div>
    </section>
  );
};

export default TechRadar;
