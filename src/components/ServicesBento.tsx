import { useEffect, useState } from "react";
import { Palette, Code2, Smartphone, TrendingUp, Bot, Server, Check } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";

const iconMap: Record<string, React.ElementType> = {
  Palette,
  Code2,
  Smartphone,
  TrendingUp,
  Bot,
  Server,
};

interface Service {
  id: string;
  title: string;
  description: string | null;
  icon_name: string;
  focus_text: string | null;
  features: string[] | null;
}

const defaultServices: Service[] = [
  {
    id: "1",
    title: "Web Engineering (The Core)",
    description: null,
    icon_name: "Code2",
    focus_text: "High-performance platforms, not just 'websites'.",
    features: [
      "Custom React.js / Next.js Development",
      "Enterprise CMS (Advanced WordPress/Bricks)",
      "E-Commerce (WooCommerce/Shopify/Stripe)",
      "High-Conversion Landing Pages"
    ]
  },
  {
    id: "2",
    title: "App & SaaS Development",
    description: null,
    icon_name: "Smartphone",
    focus_text: "Functional software for mobile and web.",
    features: [
      "Native iOS/Android Apps (Flutter/React Native)",
      "SaaS Admin Dashboards (Supabase)",
      "MVP Rapid Prototyping",
      "PWA (Offline-First Web Apps)"
    ]
  },
  {
    id: "3",
    title: "Digital Growth & Marketing",
    description: null,
    icon_name: "TrendingUp",
    focus_text: "ROI-driven traffic and lead generation.",
    features: [
      "Performance Marketing (Google/Meta Ads)",
      "Technical & Local SEO (Map Pack)",
      "Content Strategy & Traffic Growth"
    ]
  },
  {
    id: "4",
    title: "Creative & Brand Identity",
    description: null,
    icon_name: "Palette",
    focus_text: "Building trust through professional design.",
    features: [
      "Brand Systems (Logo, Typography, Brand Books)",
      "Marketing Collateral (Menus, Brochures)",
      "Social Media Creative (High-CTR Banners)",
      "UI/UX Prototyping (Figma)"
    ]
  },
  {
    id: "5",
    title: "Automation & AI",
    description: null,
    icon_name: "Bot",
    focus_text: "Operational efficiency and modern tech.",
    features: [
      "Workflow Automation (Zapier/Make/n8n)",
      "Custom AI Agents (Support/Cybersecurity Bots)",
      "Business Logic Integration"
    ]
  },
  {
    id: "6",
    title: "Backend & Infrastructure",
    description: null,
    icon_name: "Server",
    focus_text: "Stability and security.",
    features: [
      "API Integration (Shipping, SMS, CRM)",
      "Database Design (SQL/NoSQL)",
      "Linux VPS Security & Hosting Migration"
    ]
  }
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

        {/* Service Grid - Tech Spec Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {services.map((service, index) => {
            const Icon = iconMap[service.icon_name] || Code2;
            const isHovered = hoveredIndex === index;
            const features = service.features || [];

            return (
              <div
                key={service.id}
                className="group relative p-6 rounded-xl bg-card border border-border transition-all duration-300 cursor-default"
                onMouseEnter={() => setHoveredIndex(index)}
                onMouseLeave={() => setHoveredIndex(null)}
                style={{
                  transform: isHovered ? "translateY(-8px)" : "translateY(0)",
                  boxShadow: isHovered
                    ? "0 0 30px hsl(var(--primary) / 0.3), 0 20px 40px -20px hsl(var(--primary) / 0.2)"
                    : "none",
                  borderColor: isHovered ? "hsl(var(--primary) / 0.5)" : undefined,
                  background: isHovered ? "hsl(var(--card) / 0.9)" : undefined,
                }}
              >
                {/* Header: Icon + Title */}
                <div className="flex items-center gap-4 mb-3">
                  <div
                    className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center flex-shrink-0 transition-all duration-300"
                    style={{
                      filter: isHovered
                        ? "drop-shadow(0 0 8px hsl(var(--primary) / 0.6))"
                        : "none",
                    }}
                  >
                    <Icon
                      className={`w-5 h-5 transition-all duration-300 ${
                        isHovered ? "text-primary scale-110" : "text-primary/80"
                      }`}
                    />
                  </div>
                  <h3 className="font-heading text-lg font-semibold text-foreground leading-tight">
                    {service.title}
                  </h3>
                </div>

                {/* Focus Text */}
                {service.focus_text && (
                  <p className="text-primary/80 text-sm mb-4 pl-14">
                    {service.focus_text}
                  </p>
                )}

                {/* Divider */}
                <div className="border-t border-border/50 my-4" />

                {/* Features Checklist */}
                <ul className="space-y-2">
                  {features.map((feature, featureIndex) => (
                    <li
                      key={featureIndex}
                      className="flex items-start gap-2 text-sm text-muted-foreground"
                    >
                      <Check className="w-4 h-4 text-emerald-500 flex-shrink-0 mt-0.5" />
                      <span>{feature}</span>
                    </li>
                  ))}
                </ul>

                {/* Glow overlay */}
                <div
                  className="absolute inset-0 rounded-xl transition-opacity duration-300 pointer-events-none"
                  style={{
                    background: isHovered
                      ? "radial-gradient(circle at 50% 0%, hsl(var(--primary) / 0.1) 0%, transparent 60%)"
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
