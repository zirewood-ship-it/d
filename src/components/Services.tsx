import { Palette, Code2, Smartphone, Repeat } from "lucide-react";

const services = [
  {
    type: "Brand Identity",
    price: "₹14,999",
    feature: "No Canva. Pure custom design.",
    icon: Palette,
    gradient: "from-pink-500/20 to-rose-500/20",
  },
  {
    type: "Web Engineering",
    price: "₹29,999",
    feature: "React/Next.js architecture",
    icon: Code2,
    gradient: "from-primary/20 to-blue-600/20",
  },
  {
    type: "App MVP",
    price: "₹1.5 Lakh",
    feature: "Scalable from day one",
    icon: Smartphone,
    gradient: "from-accent/20 to-emerald-500/20",
  },
  {
    type: "Retainers",
    price: "₹25k/mo",
    feature: "Continuous growth partner",
    icon: Repeat,
    gradient: "from-amber-500/20 to-orange-500/20",
  },
];

const Services = () => {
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
          {services.map((service, index) => (
            <div
              key={service.type}
              className="group relative p-6 rounded-xl bg-card border border-border glow-card"
              style={{ animationDelay: `${index * 0.1}s` }}
            >
              {/* Gradient background on hover */}
              <div
                className={`absolute inset-0 bg-gradient-to-br ${service.gradient} opacity-0 group-hover:opacity-100 rounded-xl transition-opacity duration-500`}
              />

              <div className="relative z-10">
                {/* Icon */}
                <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center mb-4 group-hover:bg-primary/20 transition-colors">
                  <service.icon className="w-6 h-6 text-primary" />
                </div>

                {/* Content */}
                <h3 className="font-heading text-xl font-semibold mb-2 text-foreground">
                  {service.type}
                </h3>
                <p className="text-2xl font-bold text-gradient mb-3">
                  {service.price}
                </p>
                <p className="text-sm text-muted-foreground">
                  {service.feature}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default Services;
