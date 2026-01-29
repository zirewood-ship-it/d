import { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import ScrollReveal from "./ScrollReveal";

interface TechNode {
  name: string;
  icon: string;
  category: string;
  x: number;
  y: number;
}

const techNodes: TechNode[] = [
  { name: "React", icon: "⚛️", category: "Frontend", x: 20, y: 30 },
  { name: "Python", icon: "🐍", category: "Backend", x: 75, y: 25 },
  { name: "Supabase", icon: "⚡", category: "Database", x: 50, y: 50 },
  { name: "AI Agents", icon: "🤖", category: "AI", x: 30, y: 70 },
  { name: "Node.js", icon: "🟢", category: "Runtime", x: 80, y: 65 },
  { name: "TypeScript", icon: "📘", category: "Language", x: 15, y: 55 },
  { name: "Docker", icon: "🐳", category: "DevOps", x: 65, y: 80 },
  { name: "AWS", icon: "☁️", category: "Cloud", x: 85, y: 40 },
];

const TechRadar = () => {
  const [activeNode, setActiveNode] = useState<string | null>(null);
  const [mousePos, setMousePos] = useState({ x: 50, y: 50 });
  const containerRef = useRef<HTMLDivElement>(null);

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;
    setMousePos({ x, y });
  };

  const features = [
    { title: "10x Velocity", desc: "AI-augmented development workflows" },
    { title: "Self-Healing", desc: "Automated monitoring & recovery" },
    { title: "Real-time", desc: "Instant data pipelines & insights" },
    { title: "Infinite Scale", desc: "Modular microservices architecture" },
  ];

  return (
    <section className="section-spacing relative overflow-hidden bg-gradient-to-b from-background via-card/20 to-background">
      <div className="section-container relative z-10">
        <ScrollReveal>
          <div className="text-center mb-12 md:mb-16">
            <span className="inline-block px-4 py-1.5 rounded-full bg-accent/10 text-accent text-xs font-mono mb-4">
              // OUR METHODOLOGY
            </span>
            <h2 className="font-heading text-fluid-2xl md:text-fluid-3xl font-bold mb-4 md:mb-6">
              The <span className="text-gradient">Tech Constellation</span>
            </h2>
            <p className="text-muted-foreground max-w-2xl mx-auto text-fluid-base">
              We bypass syntax limitations. We architect solutions using AI-augmented workflows for 10x velocity.
            </p>
          </div>
        </ScrollReveal>

        <div className="grid lg:grid-cols-2 gap-8 lg:gap-12 items-center">
          {/* Interactive Constellation */}
          <ScrollReveal delay={0.2}>
            <div
              ref={containerRef}
              onMouseMove={handleMouseMove}
              onMouseLeave={() => setActiveNode(null)}
              className="relative aspect-square max-w-[500px] mx-auto"
            >
              {/* Background glow following mouse */}
              <div
                className="absolute w-32 h-32 rounded-full bg-primary/20 blur-3xl transition-all duration-300 ease-out pointer-events-none"
                style={{
                  left: `${mousePos.x}%`,
                  top: `${mousePos.y}%`,
                  transform: 'translate(-50%, -50%)',
                }}
              />

              {/* Connection lines */}
              <svg className="absolute inset-0 w-full h-full pointer-events-none">
                {techNodes.map((node, i) => 
                  techNodes.slice(i + 1).map((target, j) => {
                    const distance = Math.sqrt(
                      Math.pow(node.x - target.x, 2) + Math.pow(node.y - target.y, 2)
                    );
                    if (distance > 40) return null;
                    
                    const isActive = activeNode === node.name || activeNode === target.name;
                    
                    return (
                      <motion.line
                        key={`${node.name}-${target.name}`}
                        x1={`${node.x}%`}
                        y1={`${node.y}%`}
                        x2={`${target.x}%`}
                        y2={`${target.y}%`}
                        stroke={isActive ? "hsl(var(--primary))" : "hsl(var(--border))"}
                        strokeWidth={isActive ? 2 : 1}
                        strokeDasharray={isActive ? "0" : "4 4"}
                        initial={{ pathLength: 0 }}
                        animate={{ pathLength: 1 }}
                        transition={{ duration: 1.5, delay: i * 0.1 }}
                      />
                    );
                  })
                )}
              </svg>

              {/* Center core */}
              <motion.div
                className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-24 h-24 md:w-32 md:h-32"
                animate={{
                  boxShadow: [
                    "0 0 30px hsl(var(--primary) / 0.2)",
                    "0 0 60px hsl(var(--primary) / 0.4)",
                    "0 0 30px hsl(var(--primary) / 0.2)",
                  ],
                }}
                transition={{ duration: 3, repeat: Infinity }}
              >
                <div className="w-full h-full rounded-full bg-gradient-to-br from-primary/30 to-accent/20 border border-primary/50 flex items-center justify-center backdrop-blur-sm">
                  <div className="text-center">
                    <span className="text-3xl md:text-4xl">🧠</span>
                    <p className="text-[10px] md:text-xs font-mono text-primary mt-1">Agentic Core</p>
                  </div>
                </div>
              </motion.div>

              {/* Tech nodes */}
              {techNodes.map((node, index) => (
                <motion.div
                  key={node.name}
                  className={`absolute cursor-pointer transition-all duration-300 ${
                    activeNode === node.name ? 'z-20' : 'z-10'
                  }`}
                  style={{
                    left: `${node.x}%`,
                    top: `${node.y}%`,
                    transform: 'translate(-50%, -50%)',
                  }}
                  initial={{ opacity: 0, scale: 0 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: 0.5 + index * 0.1, type: "spring" }}
                  onMouseEnter={() => setActiveNode(node.name)}
                  whileHover={{ scale: 1.2 }}
                >
                  <div className={`
                    w-14 h-14 md:w-16 md:h-16 rounded-xl
                    bg-card border flex flex-col items-center justify-center
                    transition-all duration-300
                    ${activeNode === node.name 
                      ? 'border-primary shadow-[0_0_20px_hsl(var(--primary)/0.4)]' 
                      : 'border-border/50'
                    }
                  `}>
                    <span className="text-xl md:text-2xl">{node.icon}</span>
                    <span className={`text-[8px] md:text-[10px] font-mono mt-0.5 transition-opacity ${
                      activeNode === node.name ? 'opacity-100' : 'opacity-50'
                    }`}>
                      {node.name}
                    </span>
                  </div>
                  
                  {/* Category tooltip */}
                  {activeNode === node.name && (
                    <motion.div
                      initial={{ opacity: 0, y: 5 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="absolute top-full mt-2 left-1/2 -translate-x-1/2 px-2 py-1 bg-primary text-primary-foreground text-[10px] font-mono rounded whitespace-nowrap"
                    >
                      {node.category}
                    </motion.div>
                  )}
                </motion.div>
              ))}
            </div>
          </ScrollReveal>

          {/* Features list */}
          <ScrollReveal delay={0.4}>
            <div className="space-y-8">
              <div>
                <h3 className="font-heading text-2xl md:text-3xl font-bold mb-4">
                  AI-Augmented Development
                </h3>
                <p className="text-muted-foreground leading-relaxed">
                  Our Agentic Core orchestrates a constellation of modern technologies.
                  We don't just write code—we architect intelligent systems that adapt,
                  scale, and evolve with your business.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {features.map((feature, i) => (
                  <motion.div
                    key={feature.title}
                    initial={{ opacity: 0, x: -20 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    viewport={{ once: true }}
                    transition={{ delay: 0.6 + i * 0.1 }}
                    className="p-4 rounded-xl bg-card/50 border border-border/50 hover:border-primary/30 transition-colors"
                  >
                    <div className="flex items-start gap-3">
                      <div className="w-2 h-2 rounded-full bg-primary mt-2 shrink-0" />
                      <div>
                        <h4 className="font-semibold text-sm mb-1">{feature.title}</h4>
                        <p className="text-xs text-muted-foreground">{feature.desc}</p>
                      </div>
                    </div>
                  </motion.div>
                ))}
              </div>
            </div>
          </ScrollReveal>
        </div>
      </div>
    </section>
  );
};

export default TechRadar;
