import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Palette, Code2, Smartphone, TrendingUp, Bot, Server, Check } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import ScrollReveal from "./ScrollReveal";

const iconMap: Record<string, React.ElementType> = {
  Palette, Code2, Smartphone, TrendingUp, Bot, Server
};

const ServicesBento = () => {
  const [services, setServices] = useState<any[]>([]);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchServices = async () => {
      const { data } = await supabase.from("services").select("*").order("created_at", { ascending: true });
      if (data) setServices(data);
    };
    fetchServices();
  }, []);

  return (
    <section id="services" className="py-32 relative bg-background">
      <div className="container mx-auto px-6">
        
        <ScrollReveal>
          <div className="text-center mb-20">
            <h2 className="font-heading text-4xl md:text-6xl font-bold mb-6">
              Our <span className="text-gradient">Capabilities</span>
            </h2>
            <p className="text-muted-foreground max-w-2xl mx-auto text-lg">
              Custom-engineered digital products that optimize for speed, scalability, and impact.
            </p>
          </div>
        </ScrollReveal>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {services.map((service, i) => {
            const Icon = iconMap[service.icon_name] || Code2;
            return (
              <ScrollReveal key={service.id} delay={i * 0.1}>
                <div 
                  onClick={() => navigate(`/services/${service.title.toLowerCase().replace(/\s+/g, '-')}`)}
                  className="group relative p-8 h-full rounded-2xl bg-card border border-border/50 hover:border-primary/50 transition-all duration-500 overflow-hidden cursor-pointer"
                >
                  {/* Holographic Gradient Overlay */}
                  <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                  
                  {/* Icon */}
                  <div className="relative z-10 w-14 h-14 rounded-xl bg-primary/10 flex items-center justify-center mb-6 text-primary group-hover:scale-110 transition-transform duration-500">
                    <Icon className="w-7 h-7" />
                  </div>

                  {/* Content */}
                  <div className="relative z-10">
                    <h3 className="text-2xl font-bold mb-3">{service.title}</h3>
                    <p className="text-sm text-primary mb-6 font-mono opacity-80">{service.focus_text}</p>
                    
                    <ul className="space-y-3">
                      {service.features?.slice(0, 3).map((feat: string, idx: number) => (
                        <li key={idx} className="flex items-start gap-3 text-sm text-muted-foreground group-hover:text-foreground transition-colors">
                          <Check className="w-4 h-4 text-green-500 mt-0.5 shrink-0" />
                          {feat}
                        </li>
                      ))}
                    </ul>
                  </div>

                  {/* Corner Accent */}
                  <div className="absolute top-0 right-0 p-4 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                     <div className="w-2 h-2 rounded-full bg-primary animate-pulse" />
                  </div>
                </div>
              </ScrollReveal>
            );
          })}
        </div>
      </div>
    </section>
  );
};

export default ServicesBento;