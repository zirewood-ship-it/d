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
    <section id="services" className="section-spacing relative bg-background">
      <div className="section-container">
        
        <ScrollReveal>
          <div className="text-center mb-12 md:mb-16 lg:mb-20">
            <h2 className="font-heading text-fluid-2xl md:text-fluid-3xl font-bold mb-4 md:mb-6">
              Our <span className="text-gradient">Capabilities</span>
            </h2>
            <p className="text-muted-foreground max-w-2xl mx-auto text-fluid-base">
              Custom-engineered digital products that optimize for speed, scalability, and impact.
            </p>
          </div>
        </ScrollReveal>

        {/* Responsive grid: 1 col mobile, 2 col tablet, 3 col desktop */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6 lg:gap-8">
          {services.map((service, i) => {
            const Icon = iconMap[service.icon_name] || Code2;
            return (
              <ScrollReveal key={service.id} delay={i * 0.1}>
                <div 
                  onClick={() => navigate(`/services/${service.title.toLowerCase().replace(/\s+/g, '-')}`)}
                  className="group agency-card p-6 sm:p-7 lg:p-8 h-full cursor-pointer"
                >
                  {/* Icon */}
                  <div className="relative z-10 w-12 h-12 sm:w-14 sm:h-14 rounded-xl bg-primary/10 flex items-center justify-center mb-4 sm:mb-6 text-primary group-hover:scale-110 transition-transform duration-500">
                    <Icon className="w-6 h-6 sm:w-7 sm:h-7" />
                  </div>

                  {/* Content */}
                  <div className="relative z-10">
                    <h3 className="text-xl sm:text-2xl font-bold mb-2 sm:mb-3">{service.title}</h3>
                    <p className="text-xs sm:text-sm text-primary mb-4 sm:mb-6 font-mono opacity-80">{service.focus_text}</p>
                    
                    <ul className="space-y-2 sm:space-y-3">
                      {service.features?.slice(0, 3).map((feat: string, idx: number) => (
                        <li key={idx} className="flex items-start gap-2 sm:gap-3 text-xs sm:text-sm text-muted-foreground group-hover:text-foreground transition-colors">
                          <Check className="w-4 h-4 text-green-500 mt-0.5 shrink-0" />
                          <span className="line-clamp-2">{feat}</span>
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
