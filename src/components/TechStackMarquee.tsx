import { useState } from "react";

const technologies = [
  { name: "React", icon: "⚛️" },
  { name: "Next.js", icon: "▲" },
  { name: "Supabase", icon: "⚡" },
  { name: "Python", icon: "🐍" },
  { name: "C++", icon: "⧺" },
  { name: "Salesforce", icon: "☁️" },
  { name: "AWS", icon: "🔶" },
  { name: "Docker", icon: "🐳" },
];

const TechStackMarquee = () => {
  const [isPaused, setIsPaused] = useState(false);

  const TechItem = ({ name, icon }: { name: string; icon: string }) => (
    <div
      className="flex items-center gap-3 px-8 py-4 text-muted-foreground grayscale hover:grayscale-0 hover:text-primary transition-all duration-300 cursor-default group"
    >
      <span className="text-2xl group-hover:scale-110 transition-transform duration-300">{icon}</span>
      <span className="font-heading text-lg font-medium whitespace-nowrap">{name}</span>
    </div>
  );

  return (
    <section className="py-12 bg-background border-y border-white/5 overflow-hidden">
      <div
        className="flex"
        onMouseEnter={() => setIsPaused(true)}
        onMouseLeave={() => setIsPaused(false)}
      >
        <div
          className={`flex animate-marquee ${isPaused ? "[animation-play-state:paused]" : ""}`}
        >
          {[...technologies, ...technologies, ...technologies].map((tech, index) => (
            <TechItem key={`${tech.name}-${index}`} name={tech.name} icon={tech.icon} />
          ))}
        </div>
        <div
          className={`flex animate-marquee ${isPaused ? "[animation-play-state:paused]" : ""}`}
          aria-hidden="true"
        >
          {[...technologies, ...technologies, ...technologies].map((tech, index) => (
            <TechItem key={`${tech.name}-dup-${index}`} name={tech.name} icon={tech.icon} />
          ))}
        </div>
      </div>
    </section>
  );
};

export default TechStackMarquee;
