import { useState } from "react";
import { ExternalLink } from "lucide-react";

const portfolio = [
  {
    name: "Luxeholic",
    tag: "E-commerce",
    stack: ["WooCommerce", "Custom API"],
    color: "from-rose-500 to-pink-600",
  },
  {
    name: "Indian Delhi Darbar",
    tag: "Hospitality",
    stack: ["Global CDN", "Modern UI"],
    color: "from-amber-500 to-orange-600",
  },
  {
    name: "Diginiee",
    tag: "Agency",
    stack: ["Legacy Migration", "React"],
    color: "from-primary to-blue-600",
  },
  {
    name: "DehraMoon",
    tag: "Mobile App",
    stack: ["Supabase", "Dating Platform"],
    color: "from-accent to-emerald-500",
  },
];

const Portfolio = () => {
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);

  return (
    <section id="portfolio" className="py-24 bg-card/30">
      <div className="container mx-auto px-6">
        {/* Section header */}
        <div className="text-center mb-16">
          <span className="text-primary text-sm font-medium uppercase tracking-wider">
            Featured Projects
          </span>
          <h2 className="font-heading text-3xl md:text-4xl lg:text-5xl font-bold mt-4 mb-6">
            Work That <span className="text-gradient">Speaks</span>
          </h2>
          <p className="text-muted-foreground max-w-2xl mx-auto">
            Real projects. Real results. No templates or shortcuts.
          </p>
        </div>

        {/* Masonry-style grid */}
        <div className="grid md:grid-cols-2 gap-6 max-w-5xl mx-auto">
          {portfolio.map((project, index) => (
            <div
              key={project.name}
              className={`group relative rounded-xl overflow-hidden bg-card border border-border aspect-[4/3] ${
                index === 1 || index === 2 ? "md:translate-y-12" : ""
              }`}
              onMouseEnter={() => setHoveredIndex(index)}
              onMouseLeave={() => setHoveredIndex(null)}
            >
              {/* Background gradient */}
              <div
                className={`absolute inset-0 bg-gradient-to-br ${project.color} opacity-20 group-hover:opacity-40 transition-opacity duration-500`}
              />

              {/* Content */}
              <div className="absolute inset-0 p-6 flex flex-col justify-between">
                <div>
                  <span className="inline-block px-3 py-1 text-xs font-medium bg-background/50 backdrop-blur-sm rounded-full text-foreground">
                    {project.tag}
                  </span>
                </div>

                <div>
                  <h3 className="font-heading text-2xl md:text-3xl font-bold text-foreground mb-3">
                    {project.name}
                  </h3>

                  {/* Tech stack - revealed on hover */}
                  <div
                    className={`flex flex-wrap gap-2 transition-all duration-300 ${
                      hoveredIndex === index
                        ? "opacity-100 translate-y-0"
                        : "opacity-0 translate-y-4"
                    }`}
                  >
                    {project.stack.map((tech) => (
                      <span
                        key={tech}
                        className="px-3 py-1.5 text-xs font-medium bg-primary/20 text-primary rounded-md border border-primary/30"
                      >
                        {tech}
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              {/* Hover overlay */}
              <div
                className={`absolute inset-0 bg-gradient-to-t from-background/90 via-background/50 to-transparent transition-opacity duration-300 ${
                  hoveredIndex === index ? "opacity-100" : "opacity-0"
                }`}
              />

              {/* View button */}
              <div
                className={`absolute top-6 right-6 transition-all duration-300 ${
                  hoveredIndex === index
                    ? "opacity-100 scale-100"
                    : "opacity-0 scale-90"
                }`}
              >
                <button className="p-3 rounded-full bg-primary text-primary-foreground hover:bg-primary/90 transition-colors">
                  <ExternalLink className="w-5 h-5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default Portfolio;
