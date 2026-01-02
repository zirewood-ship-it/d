import { useEffect, useState } from "react";
import { Palette, Code2, Smartphone, Repeat, Zap, Database, Shield, Cloud } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";

const iconMap: Record<string, React.ElementType> = {
  Palette,
  Code2,
  Smartphone,
  Repeat,
  Zap,
  Database,
  Shield,
  Cloud,
};

interface Service {
  id: string;
  title: string;
  description: string | null;
  icon_name: string;
}

const defaultServices: Service[] = [
  {
    id: "1",
    title: "Brand Identity",
    description: "No Canva. Pure custom design systems built for scale.",
    icon_name: "Palette",
  },
  {
    id: "2",
    title: "Web Engineering",
    description: "React/Next.js architecture that performs at scale.",
    icon_name: "Code2",
  },
  {
    id: "3",
    title: "App Development",
    description: "Scalable mobile-first applications from day one.",
    icon_name: "Smartphone",
  },
  {
    id: "4",
    title: "Retainers",
    description: "Continuous growth partner for your digital ecosystem.",
    icon_name: "Repeat",
  },
];

const ServicesBento = () => {
  const [services, setServices] = useState<Service[]>(defaultServices);
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);

  useEffect(() => {
    const fetchServices = async () => {
      const { data, error } = await supabase
        .from("services")
        .select("*")
        .order("created_at", { ascending: true });

      if (!error && data && data.length > 0) {
        setServices(data);
      }
    };

    fetchServices();
  }, []);

  return (
    <section id="services" className="py-24 relative">
      <div className="container mx-auto px-6">
        {/* Section header */}
        <div className="text-center mb-16">
          <span className="text-primary text-sm font-medium uppercase tracking-wider">
            What I Build
          </span>
          <h2 className="font-heading text-3xl md:text-4xl lg:text-5xl font-bold mt-4 mb-6">
            Services & <span className="text-gradient">Solutions</span>
          </h2>
          <p className="text-muted-foreground max-w-2xl mx-auto">
            Custom-engineered digital products that don't compromise on quality, scalability, or design.
          </p>
        </div>

        {/* Bento grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {services.map((service, index) => {
            const Icon = iconMap[service.icon_name] || Code2;
            const isHovered = hoveredIndex === index;

            return (
              <div
                key={service.id}
                className="group relative p-6 rounded-xl bg-card border border-border transition-all duration-500"
                onMouseEnter={() => setHoveredIndex(index)}
                onMouseLeave={() => setHoveredIndex(null)}
                style={{
                  transform: isHovered ? "scale(1.02)" : "scale(1)",
                  boxShadow: isHovered
                    ? "0 0 40px rgba(59, 130, 246, 0.3)"
                    : "none",
                }}
              >
                <div className="relative z-10">
                  {/* Icon with neon glow on hover */}
                  <div
                    className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center mb-4 transition-all duration-500"
                    style={{
                      filter: isHovered
                        ? "drop-shadow(0 0 10px rgba(59, 130, 246, 0.7))"
                        : "none",
                    }}
                  >
                    <Icon
                      className={`w-6 h-6 transition-all duration-500 ${
                        isHovered ? "text-primary scale-110" : "text-primary/80"
                      }`}
                    />
                  </div>

                  {/* Content */}
                  <h3 className="font-heading text-xl font-semibold mb-2 text-foreground">
                    {service.title}
                  </h3>
                  <p className="text-sm text-muted-foreground leading-relaxed">
                    {service.description}
                  </p>
                </div>

                {/* Glow overlay */}
                <div
                  className="absolute inset-0 rounded-xl transition-opacity duration-500 pointer-events-none"
                  style={{
                    background: isHovered
                      ? "radial-gradient(circle at 50% 0%, rgba(59, 130, 246, 0.15) 0%, transparent 70%)"
                      : "transparent",
                    opacity: isHovered ? 1 : 0,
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

export default ServicesBento;
