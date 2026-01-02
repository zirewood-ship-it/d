import { useState } from "react";
import { 
  TreePine, 
  Utensils, 
  GraduationCap, 
  Heart, 
  Shield, 
  Gem, 
  Newspaper, 
  Database 
} from "lucide-react";

const portfolio = [
  {
    name: "Woodzire",
    category: "B2C Woodcraft Platform & Admin Suite",
    features: ["Automated Order Logic", "Inventory Sync", "Transactional Mailer System"],
    icon: TreePine,
    color: "from-amber-600 to-orange-700",
  },
  {
    name: "Indian Delhi Darbar",
    category: "Tier-1 Restaurant Operating System",
    features: ["Hybrid Architecture (UberEats UI + Shopify Backend)", "Gamification Engine", "Live Order Tracking"],
    icon: Utensils,
    color: "from-rose-500 to-red-600",
  },
  {
    name: "Clouds Trail",
    category: "EdTech Career Ecosystem",
    features: ["Salesforce Training Pipeline", "Placement Logic", "Skill-Gap Analysis Engine"],
    icon: GraduationCap,
    color: "from-primary to-blue-600",
  },
  {
    name: "DehraMoon Connect",
    category: "Safety-First Social Discovery PWA",
    features: ['"God Mode" Surveillance', "Live Selfie Verification", '"Date Guardian" Timer', "Geo-Fencing"],
    icon: Heart,
    color: "from-pink-500 to-rose-600",
  },
  {
    name: "C Drive Locker",
    category: "Windows Kernel Utility",
    features: ["Registry Automation", "Partition Locking", "Lightweight C++ Architecture"],
    icon: Shield,
    color: "from-slate-500 to-slate-700",
  },
  {
    name: "JP Jewellers",
    category: "Hyper-Local E-Commerce",
    features: ["Digital Catalog", "Cart Logic", "Showroom Synchronization"],
    icon: Gem,
    color: "from-yellow-500 to-amber-600",
  },
  {
    name: "Swadheen Darpan News",
    category: "Digital News Aggregator",
    features: ["E-Paper CMS", "Regional Localization", "High-Volume Content Delivery"],
    icon: Newspaper,
    color: "from-accent to-teal-600",
  },
  {
    name: "MDS Solutions",
    category: "Enterprise EOD Reporting System",
    features: ["Automated Slip Validation", "QR Verification", "RBAC (Role-Based Access)", "Real-time Analytics"],
    icon: Database,
    color: "from-violet-500 to-purple-600",
  },
];

const Portfolio = () => {
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);

  return (
    <section id="portfolio" className="py-24 bg-card/30">
      <div className="container mx-auto px-6">
        {/* Section header */}
        <div className="text-center mb-16">
          <span className="text-primary text-sm font-medium uppercase tracking-wider font-mono">
            // Production Deployments
          </span>
          <h2 className="font-heading text-3xl md:text-4xl lg:text-5xl font-bold mt-4 mb-6">
            The <span className="text-gradient">Blueprint</span> Portfolio
          </h2>
          <p className="text-muted-foreground max-w-2xl mx-auto">
            8 production-grade systems. Zero templates. Pure architecture.
          </p>
        </div>

        {/* Masonry grid */}
        <div className="columns-1 md:columns-2 lg:columns-3 gap-6 space-y-6">
          {portfolio.map((project, index) => {
            const Icon = project.icon;
            const isHovered = hoveredIndex === index;
            
            return (
              <div
                key={project.name}
                className="break-inside-avoid group relative rounded-xl overflow-hidden bg-slate-900/60 backdrop-blur-sm border border-border hover:border-primary/50 transition-all duration-500"
                onMouseEnter={() => setHoveredIndex(index)}
                onMouseLeave={() => setHoveredIndex(null)}
                style={{
                  boxShadow: isHovered ? '0 0 30px rgba(59, 130, 246, 0.3)' : 'none',
                }}
              >
                {/* Background gradient */}
                <div
                  className={`absolute inset-0 bg-gradient-to-br ${project.color} opacity-10 group-hover:opacity-20 transition-opacity duration-500`}
                />

                {/* Main content */}
                <div className="relative z-10 p-6">
                  {/* Icon & Category */}
                  <div className="flex items-start justify-between mb-4">
                    <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center group-hover:bg-primary/20 transition-colors">
                      <Icon className="w-6 h-6 text-primary" />
                    </div>
                    <span className="text-xs font-mono text-muted-foreground uppercase tracking-wider">
                      #{String(index + 1).padStart(2, '0')}
                    </span>
                  </div>

                  {/* Title */}
                  <h3 className="font-heading text-xl md:text-2xl font-bold text-foreground mb-2">
                    {project.name}
                  </h3>

                  {/* Category - Technical style */}
                  <p className="text-sm font-mono text-primary/80 mb-4 leading-relaxed">
                    {project.category}
                  </p>

                  {/* System Specs Drawer - Slides up on hover */}
                  <div
                    className={`overflow-hidden transition-all duration-500 ease-out ${
                      isHovered ? "max-h-[300px] opacity-100" : "max-h-0 opacity-0"
                    }`}
                  >
                    <div className="pt-4 border-t border-primary/20">
                      <span className="text-xs font-mono text-accent uppercase tracking-wider mb-3 block">
                        {">"} System Specs
                      </span>
                      <ul className="space-y-2">
                        {project.features.map((feature, featureIndex) => (
                          <li
                            key={featureIndex}
                            className="flex items-start gap-2 text-sm text-muted-foreground"
                          >
                            <span className="text-accent mt-1">▸</span>
                            <span>{feature}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                </div>

                {/* Hover glow overlay */}
                <div
                  className={`absolute inset-0 pointer-events-none transition-opacity duration-500 ${
                    isHovered ? "opacity-100" : "opacity-0"
                  }`}
                  style={{
                    background: 'radial-gradient(circle at 50% 0%, rgba(59, 130, 246, 0.1) 0%, transparent 70%)',
                  }}
                />
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};

export default Portfolio;
