import { useRef, useState } from "react";
import { motion, useMotionValue, useSpring, useTransform, AnimatePresence } from "framer-motion";
import ScrollReveal from "./ScrollReveal";

interface TechNode {
  name: string;
  icon: string;
  category: string;
  x: number;
  y: number;
  color: string;
}

const techNodes: TechNode[] = [
  { name: "React", icon: "⚛️", category: "Frontend", x: 18, y: 28, color: "primary" },
  { name: "Python", icon: "🐍", category: "Backend", x: 78, y: 22, color: "accent" },
  { name: "Supabase", icon: "⚡", category: "Database", x: 50, y: 50, color: "primary" },
  { name: "AI Agents", icon: "🤖", category: "AI", x: 28, y: 72, color: "violet" },
  { name: "Node.js", icon: "🟢", category: "Runtime", x: 82, y: 68, color: "accent" },
  { name: "TypeScript", icon: "📘", category: "Language", x: 12, y: 52, color: "primary" },
  { name: "Docker", icon: "🐳", category: "DevOps", x: 68, y: 82, color: "accent" },
  { name: "AWS", icon: "☁️", category: "Cloud", x: 88, y: 38, color: "violet" },
];

const TechRadar = () => {
  const [activeNode, setActiveNode] = useState<string | null>(null);
  const [mousePos, setMousePos] = useState({ x: 50, y: 50 });
  const containerRef = useRef<HTMLDivElement>(null);
  
  // 3D tilt effect for the entire constellation
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const springConfig = { stiffness: 100, damping: 20 };
  const springX = useSpring(x, springConfig);
  const springY = useSpring(y, springConfig);
  const rotateX = useTransform(springY, [-0.5, 0.5], ["5deg", "-5deg"]);
  const rotateY = useTransform(springX, [-0.5, 0.5], ["-5deg", "5deg"]);

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const xPos = ((e.clientX - rect.left) / rect.width) * 100;
    const yPos = ((e.clientY - rect.top) / rect.height) * 100;
    setMousePos({ x: xPos, y: yPos });
    x.set((e.clientX - rect.left) / rect.width - 0.5);
    y.set((e.clientY - rect.top) / rect.height - 0.5);
  };

  const handleMouseLeave = () => {
    setActiveNode(null);
    x.set(0);
    y.set(0);
  };

  const features = [
    { title: "10x Velocity", desc: "AI-augmented development workflows", icon: "🚀" },
    { title: "Self-Healing", desc: "Automated monitoring & recovery", icon: "🔄" },
    { title: "Real-time", desc: "Instant data pipelines & insights", icon: "⚡" },
    { title: "Infinite Scale", desc: "Modular microservices architecture", icon: "♾️" },
  ];

  return (
    <section className="section-spacing relative overflow-hidden">
      {/* Living background */}
      <div className="absolute inset-0">
        <div className="absolute inset-0 bg-gradient-to-b from-background via-card/30 to-background" />
        
        {/* Animated aurora background */}
        <motion.div
          className="absolute inset-0 opacity-30"
          animate={{
            background: [
              "radial-gradient(ellipse at 20% 30%, hsl(var(--primary) / 0.15) 0%, transparent 50%)",
              "radial-gradient(ellipse at 80% 70%, hsl(var(--accent) / 0.15) 0%, transparent 50%)",
              "radial-gradient(ellipse at 50% 50%, hsl(var(--glow-violet) / 0.15) 0%, transparent 50%)",
              "radial-gradient(ellipse at 20% 30%, hsl(var(--primary) / 0.15) 0%, transparent 50%)",
            ],
          }}
          transition={{ duration: 10, repeat: Infinity, ease: "easeInOut" }}
        />
        
        {/* Floating particles */}
        {[...Array(20)].map((_, i) => (
          <motion.div
            key={i}
            className="absolute w-1 h-1 rounded-full"
            style={{
              left: `${5 + i * 5}%`,
              top: `${10 + (i % 5) * 18}%`,
              background: i % 3 === 0 
                ? "hsl(var(--primary) / 0.5)"
                : i % 3 === 1
                ? "hsl(var(--accent) / 0.5)"
                : "hsl(var(--glow-violet) / 0.5)",
            }}
            animate={{
              y: [0, -40, 0],
              opacity: [0.2, 0.8, 0.2],
              scale: [1, 1.5, 1],
            }}
            transition={{
              duration: 5 + i * 0.3,
              repeat: Infinity,
              delay: i * 0.15,
            }}
          />
        ))}
      </div>
      
      <div className="section-container relative z-10">
        <ScrollReveal>
          <div className="text-center mb-12 md:mb-16">
            <motion.span 
              className="inline-flex items-center gap-2 px-5 py-2 rounded-full bg-accent/10 border border-accent/20 text-accent text-xs font-mono mb-5"
              animate={{
                boxShadow: [
                  "0 0 0px hsl(var(--accent) / 0)",
                  "0 0 25px hsl(var(--accent) / 0.3)",
                  "0 0 0px hsl(var(--accent) / 0)",
                ],
              }}
              transition={{ duration: 3, repeat: Infinity }}
            >
              <motion.span
                animate={{ rotate: 360 }}
                transition={{ duration: 8, repeat: Infinity, ease: "linear" }}
              >
                🧠
              </motion.span>
              OUR METHODOLOGY
            </motion.span>
            <h2 className="font-heading text-fluid-2xl md:text-fluid-3xl font-bold mb-4 md:mb-6">
              The <span className="text-gradient animate-text-shimmer">Tech Constellation</span>
            </h2>
            <p className="text-muted-foreground max-w-2xl mx-auto text-fluid-base">
              We bypass syntax limitations. We architect solutions using AI-augmented workflows for 10x velocity.
            </p>
          </div>
        </ScrollReveal>

        <div className="grid lg:grid-cols-2 gap-8 lg:gap-16 items-center">
          {/* Interactive 3D Constellation */}
          <ScrollReveal delay={0.2}>
            <motion.div
              ref={containerRef}
              onMouseMove={handleMouseMove}
              onMouseLeave={handleMouseLeave}
              style={{
                rotateX,
                rotateY,
                transformStyle: "preserve-3d",
                perspective: "1200px",
              }}
              className="relative aspect-square max-w-[550px] mx-auto"
            >
              {/* Dynamic glow following mouse */}
              <motion.div
                className="absolute w-40 h-40 rounded-full pointer-events-none"
                style={{
                  left: `${mousePos.x}%`,
                  top: `${mousePos.y}%`,
                  transform: 'translate(-50%, -50%)',
                  background: "radial-gradient(circle, hsl(var(--primary) / 0.3), transparent 70%)",
                  filter: "blur(30px)",
                }}
                animate={{ scale: [1, 1.2, 1] }}
                transition={{ duration: 2, repeat: Infinity }}
              />

              {/* Animated connection lines */}
              <svg className="absolute inset-0 w-full h-full pointer-events-none">
                <defs>
                  <linearGradient id="lineGradient" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="hsl(var(--primary))" stopOpacity="0.5" />
                    <stop offset="50%" stopColor="hsl(var(--accent))" stopOpacity="0.3" />
                    <stop offset="100%" stopColor="hsl(var(--glow-violet))" stopOpacity="0.5" />
                  </linearGradient>
                </defs>
                {techNodes.map((node, i) => 
                  techNodes.slice(i + 1).map((target, j) => {
                    const distance = Math.sqrt(
                      Math.pow(node.x - target.x, 2) + Math.pow(node.y - target.y, 2)
                    );
                    if (distance > 45) return null;
                    
                    const isActive = activeNode === node.name || activeNode === target.name;
                    
                    return (
                      <motion.line
                        key={`${node.name}-${target.name}`}
                        x1={`${node.x}%`}
                        y1={`${node.y}%`}
                        x2={`${target.x}%`}
                        y2={`${target.y}%`}
                        stroke={isActive ? "url(#lineGradient)" : "hsl(var(--border) / 0.5)"}
                        strokeWidth={isActive ? 2.5 : 1}
                        strokeDasharray={isActive ? "0" : "6 6"}
                        initial={{ pathLength: 0, opacity: 0 }}
                        animate={{ pathLength: 1, opacity: isActive ? 1 : 0.4 }}
                        transition={{ duration: 1.5, delay: i * 0.08 }}
                      />
                    );
                  })
                )}
              </svg>

              {/* Orbiting rings around center */}
              {[1, 2, 3].map((ring) => (
                <motion.div
                  key={ring}
                  className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full border border-dashed"
                  style={{
                    width: `${ring * 30}%`,
                    height: `${ring * 30}%`,
                    borderColor: `hsl(var(--primary) / ${0.15 - ring * 0.03})`,
                  }}
                  animate={{ rotate: ring % 2 === 0 ? 360 : -360 }}
                  transition={{ duration: 30 + ring * 10, repeat: Infinity, ease: "linear" }}
                />
              ))}

              {/* Center core with living animation */}
              <motion.div
                className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-28 h-28 md:w-36 md:h-36"
                style={{ transform: "translate(-50%, -50%) translateZ(40px)" }}
              >
                {/* Pulse rings */}
                {[...Array(3)].map((_, i) => (
                  <motion.div
                    key={i}
                    className="absolute inset-0 rounded-full border-2 border-primary/30"
                    animate={{
                      scale: [1, 1.5 + i * 0.3, 1],
                      opacity: [0.5, 0, 0.5],
                    }}
                    transition={{
                      duration: 3,
                      delay: i * 0.5,
                      repeat: Infinity,
                      ease: "easeOut",
                    }}
                  />
                ))}
                
                <motion.div
                  className="w-full h-full rounded-full bg-gradient-to-br from-primary/40 via-accent/20 to-primary/40 border-2 border-primary/50 flex items-center justify-center backdrop-blur-md shadow-4d-glow"
                  animate={{
                    boxShadow: [
                      "0 0 40px hsl(var(--primary) / 0.3), inset 0 0 30px hsl(var(--primary) / 0.1)",
                      "0 0 60px hsl(var(--accent) / 0.4), inset 0 0 40px hsl(var(--accent) / 0.15)",
                      "0 0 40px hsl(var(--primary) / 0.3), inset 0 0 30px hsl(var(--primary) / 0.1)",
                    ],
                  }}
                  transition={{ duration: 4, repeat: Infinity }}
                >
                  <div className="text-center">
                    <motion.span 
                      className="text-4xl md:text-5xl"
                      animate={{ scale: [1, 1.1, 1], rotate: [0, 5, -5, 0] }}
                      transition={{ duration: 4, repeat: Infinity }}
                    >
                      🧠
                    </motion.span>
                    <p className="text-[10px] md:text-xs font-mono text-primary mt-1 font-medium">Agentic Core</p>
                  </div>
                </motion.div>
              </motion.div>

              {/* Tech nodes with enhanced styling */}
              {techNodes.map((node, index) => {
                const isActive = activeNode === node.name;
                const colorClass = node.color === "primary" 
                  ? "hsl(var(--primary))"
                  : node.color === "accent"
                  ? "hsl(var(--accent))"
                  : "hsl(var(--glow-violet))";
                
                return (
                  <motion.div
                    key={node.name}
                    className={`absolute cursor-pointer transition-all duration-300 ${
                      isActive ? 'z-20' : 'z-10'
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
                    whileHover={{ scale: 1.2, z: 60 }}
                  >
                    {/* Glow effect */}
                    <motion.div
                      className="absolute inset-0 rounded-xl blur-xl"
                      style={{ background: colorClass }}
                      animate={{
                        opacity: isActive ? 0.4 : 0,
                        scale: isActive ? 1.5 : 1,
                      }}
                      transition={{ duration: 0.3 }}
                    />
                    
                    <motion.div 
                      className="relative w-16 h-16 md:w-20 md:h-20 rounded-xl bg-card/90 backdrop-blur-md border-2 flex flex-col items-center justify-center transition-all duration-300"
                      style={{
                        borderColor: isActive ? colorClass : "hsl(var(--border) / 0.5)",
                        boxShadow: isActive 
                          ? `0 0 30px ${colorClass.replace(')', ' / 0.4)')}` 
                          : "none",
                      }}
                      animate={isActive ? { y: -5 } : { y: 0 }}
                    >
                      <motion.span 
                        className="text-2xl md:text-3xl"
                        animate={isActive ? { scale: [1, 1.2, 1], rotate: [0, 10, -10, 0] } : {}}
                        transition={{ duration: 0.5 }}
                      >
                        {node.icon}
                      </motion.span>
                      <span className={`text-[9px] md:text-[11px] font-mono mt-1 font-medium transition-opacity ${
                        isActive ? 'opacity-100' : 'opacity-60'
                      }`}>
                        {node.name}
                      </span>
                    </motion.div>
                    
                    {/* Category tooltip */}
                    <AnimatePresence>
                      {isActive && (
                        <motion.div
                          initial={{ opacity: 0, y: 8, scale: 0.9 }}
                          animate={{ opacity: 1, y: 0, scale: 1 }}
                          exit={{ opacity: 0, y: 8, scale: 0.9 }}
                          className="absolute top-full mt-3 left-1/2 -translate-x-1/2 px-3 py-1.5 rounded-lg whitespace-nowrap text-[11px] font-mono font-medium"
                          style={{
                            background: colorClass,
                            color: "hsl(var(--background))",
                            boxShadow: `0 4px 20px ${colorClass.replace(')', ' / 0.4)')}`,
                          }}
                        >
                          {node.category}
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </motion.div>
                );
              })}
            </motion.div>
          </ScrollReveal>

          {/* Features list with enhanced cards */}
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
                    initial={{ opacity: 0, x: -30 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    viewport={{ once: true }}
                    transition={{ delay: 0.6 + i * 0.1 }}
                    whileHover={{ 
                      scale: 1.03, 
                      y: -4,
                      boxShadow: "0 10px 40px hsl(var(--primary) / 0.15)",
                    }}
                    className="p-5 rounded-xl bg-card/60 backdrop-blur-sm border border-border/50 hover:border-primary/40 transition-all duration-300 cursor-default"
                  >
                    <div className="flex items-start gap-4">
                      <motion.div 
                        className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center text-xl shrink-0"
                        whileHover={{ rotate: [0, -10, 10, 0] }}
                        transition={{ duration: 0.5 }}
                      >
                        {feature.icon}
                      </motion.div>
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