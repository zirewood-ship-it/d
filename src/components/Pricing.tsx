import { Check, Zap } from "lucide-react";

const pricingTiers = [
  {
    name: "Starter",
    description: "Perfect for new brands",
    price: "₹14,999",
    period: "one-time",
    features: [
      "Brand Identity Package",
      "Logo + Brand Guidelines",
      "Social Media Kit",
      "2 Revision Rounds",
    ],
    highlight: false,
  },
  {
    name: "Pro",
    description: "For serious businesses",
    price: "₹29,999",
    period: "one-time",
    features: [
      "Custom Web Application",
      "React/Next.js Stack",
      "Responsive Design",
      "Performance Optimized",
      "3 Months Support",
    ],
    highlight: true,
  },
  {
    name: "Enterprise",
    description: "Full digital ecosystem",
    price: "₹1.5L+",
    period: "project",
    features: [
      "MVP Development",
      "Scalable Architecture",
      "Database Design",
      "API Integration",
      "6 Months Support",
      "Priority Requests",
    ],
    highlight: false,
  },
];

const Pricing = () => {
  return (
    <section id="pricing" className="py-24">
      <div className="container mx-auto px-6">
        {/* Section header */}
        <div className="text-center mb-16">
          <span className="text-primary text-sm font-medium uppercase tracking-wider">
            Investment
          </span>
          <h2 className="font-heading text-3xl md:text-4xl lg:text-5xl font-bold mt-4 mb-6">
            Clear <span className="text-gradient">Pricing</span>
          </h2>
          <p className="text-muted-foreground max-w-2xl mx-auto">
            No hidden fees. No surprises. Just transparent value for your investment.
          </p>
        </div>

        {/* Pricing cards */}
        <div className="grid md:grid-cols-3 gap-8 max-w-6xl mx-auto">
          {pricingTiers.map((tier) => (
            <div
              key={tier.name}
              className={`relative rounded-xl p-8 ${
                tier.highlight
                  ? "bg-gradient-to-b from-primary/10 to-card border-primary/50 glow-primary"
                  : "bg-card border-border"
              } border transition-all duration-300 hover:border-primary/30`}
            >
              {tier.highlight && (
                <div className="absolute -top-4 left-1/2 -translate-x-1/2">
                  <span className="inline-flex items-center gap-1 px-4 py-1 bg-primary text-primary-foreground text-sm font-medium rounded-full">
                    <Zap className="w-4 h-4" />
                    Most Popular
                  </span>
                </div>
              )}

              <div className="text-center mb-8">
                <h3 className="font-heading text-xl font-semibold text-foreground mb-2">
                  {tier.name}
                </h3>
                <p className="text-muted-foreground text-sm mb-4">
                  {tier.description}
                </p>
                <div className="flex items-baseline justify-center gap-1">
                  <span className="text-4xl font-bold text-gradient">
                    {tier.price}
                  </span>
                  <span className="text-muted-foreground text-sm">
                    /{tier.period}
                  </span>
                </div>
              </div>

              <ul className="space-y-4 mb-8">
                {tier.features.map((feature) => (
                  <li key={feature} className="flex items-center gap-3">
                    <div className="w-5 h-5 rounded-full bg-primary/20 flex items-center justify-center flex-shrink-0">
                      <Check className="w-3 h-3 text-primary" />
                    </div>
                    <span className="text-muted-foreground text-sm">
                      {feature}
                    </span>
                  </li>
                ))}
              </ul>

              <a
                href="#contact"
                className={`block w-full py-3 rounded-lg font-medium text-center transition-all duration-300 ${
                  tier.highlight
                    ? "bg-primary text-primary-foreground hover:bg-primary/90 glow-card"
                    : "bg-card border border-border text-foreground hover:bg-muted"
                }`}
              >
                Get Started
              </a>
            </div>
          ))}
        </div>

        {/* Retainer callout */}
        <div className="mt-16 max-w-3xl mx-auto text-center glassmorphism rounded-xl p-8">
          <h3 className="font-heading text-xl font-semibold mb-2">
            Need Ongoing Support?
          </h3>
          <p className="text-muted-foreground mb-4">
            Monthly retainers starting at ₹25k/mo for continuous growth and maintenance.
          </p>
          <a
            href="#contact"
            className="inline-flex items-center gap-2 text-primary hover:text-accent transition-colors font-medium"
          >
            Discuss Retainer Options
            <span className="text-lg">→</span>
          </a>
        </div>
      </div>
    </section>
  );
};

export default Pricing;
