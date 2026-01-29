import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { Palette, Code2, Smartphone, TrendingUp, Bot, Server, ArrowUpRight } from "lucide-react";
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

  // Dynamic grid sizes for bento layout
  const getGridClass = (index: number) => {
    const patterns = [
      "col-span-1 md:col-span-2 md:row-span-2", // Large featured
      "col-span-1",
      "col-span-1",
      "col-span-1 md:col-span-2",
      "col-span-1",
      "col-span-1",
    ];
    return patterns[index % patterns.length];
  };

  const getCardHeight = (index: number) => {
    if (index === 0) return "min-h-[320px] md:min-h-[400px]";
    if (index === 3) return "min-h-[200px] md:min-h-[220px]";
    return "min-h-[200px] md:min-h-[250px]";
  };

  return (
    <section id="services" className="section-spacing relative bg-background overflow-hidden">
      {/* Background decoration */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-0 right-0 w-[600px] h-[600px] bg-primary/5 rounded-full blur-[150px]" />
        <div className="absolute bottom-0 left-0 w-[400px] h-[400px] bg-accent/5 rounded-full blur-[120px]" />
      </div>

      <div className="section-container relative z-10">
        <ScrollReveal>
          <div className="text-center mb-14 md:mb-20">
            <motion.span
              initial={{ opacity: 0, y: 10 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="inline-block px-4 py-1.5 rounded-full bg-primary/10 text-primary text-xs font-mono mb-4"
            >
              // WHAT WE BUILD
            </motion.span>
            <h2 className="font-heading text-fluid-2xl md:text-fluid-3xl font-bold mb-4 md:mb-6">
              Our <span className="text-gradient">Capabilities</span>
            </h2>
            <p className="text-muted-foreground max-w-2xl mx-auto text-fluid-base">
              Custom-engineered digital products that optimize for speed, scalability, and impact.
            </p>
          </div>
        </ScrollReveal>

        {/* Bento Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 md:gap-5">
          {services.map((service, i) => {
            const Icon = iconMap[service.icon_name] || Code2;
            const isLarge = i === 0;
            
            return (
              <motion.div
                key={service.id}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-50px" }}
                transition={{ duration: 0.5, delay: i * 0.08 }}
                onClick={() => navigate(`/services/${service.title.toLowerCase().replace(/\s+/g, '-')}`)}
                className={`
                  ${getGridClass(i)} ${getCardHeight(i)}
                  group relative rounded-2xl md:rounded-3xl cursor-pointer overflow-hidden
                  bg-gradient-to-br from-card/80 to-card/40 backdrop-blur-sm
                  border border-border/50 hover:border-primary/40
                  transition-all duration-500
                `}
              >
                {/* Hover gradient overlay */}
                <div className="absolute inset-0 bg-gradient-to-br from-primary/10 via-transparent to-accent/10 opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                
                {/* Animated corner glow */}
                <motion.div
                  className="absolute -top-20 -right-20 w-40 h-40 bg-primary/20 rounded-full blur-3xl opacity-0 group-hover:opacity-100"
                  transition={{ duration: 0.5 }}
                />

                {/* Content */}
                <div className="relative z-10 h-full p-6 md:p-8 flex flex-col">
                  {/* Icon with animated background */}
                  <div className="relative mb-auto">
                    <motion.div
                      whileHover={{ scale: 1.1, rotate: 5 }}
                      className={`
                        ${isLarge ? 'w-16 h-16 md:w-20 md:h-20' : 'w-12 h-12 md:w-14 md:h-14'}
                        rounded-2xl bg-primary/10 border border-primary/20
                        flex items-center justify-center text-primary
                        group-hover:bg-primary/20 group-hover:border-primary/40
                        transition-all duration-300
                      `}
                    >
                      <Icon className={isLarge ? "w-8 h-8 md:w-10 md:h-10" : "w-6 h-6 md:w-7 md:h-7"} />
                    </motion.div>
                  </div>

                  {/* Text content */}
                  <div className="mt-auto">
                    <h3 className={`font-heading font-bold text-foreground mb-2 group-hover:text-primary transition-colors ${isLarge ? 'text-2xl md:text-3xl' : 'text-lg md:text-xl'}`}>
                      {service.title}
                    </h3>
                    
                    {service.focus_text && (
                      <p className="text-muted-foreground text-xs md:text-sm line-clamp-2 mb-4">
                        {service.focus_text}
                      </p>
                    )}

                    {/* Features - only on large card */}
                    {isLarge && service.features?.slice(0, 3).map((feat: string, idx: number) => (
                      <motion.div
                        key={idx}
                        initial={{ opacity: 0, x: -10 }}
                        whileInView={{ opacity: 1, x: 0 }}
                        viewport={{ once: true }}
                        transition={{ delay: 0.3 + idx * 0.1 }}
                        className="flex items-center gap-2 text-sm text-muted-foreground mb-2"
                      >
                        <div className="w-1.5 h-1.5 rounded-full bg-accent" />
                        <span className="line-clamp-1">{feat}</span>
                      </motion.div>
                    ))}

                    {/* Arrow indicator */}
                    <div className="flex items-center gap-2 text-primary mt-4">
                      <span className="text-xs font-mono opacity-0 group-hover:opacity-100 -translate-x-2 group-hover:translate-x-0 transition-all duration-300">
                        Learn more
                      </span>
                      <ArrowUpRight className="w-4 h-4 group-hover:translate-x-1 group-hover:-translate-y-1 transition-transform duration-300" />
                    </div>
                  </div>
                </div>

                {/* Bottom border glow */}
                <div className="absolute bottom-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-primary/50 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
};

export default ServicesBento;
