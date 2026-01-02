import { useState } from "react";
import { ExternalLink } from "lucide-react";
import { Button } from "./ui/button";

interface ProjectCardProps {
  title: string;
  category: string;
  imageUrl?: string;
  projectLink?: string;
  techStack: string[];
  description?: string;
}

const ProjectCard3D = ({
  title,
  category,
  imageUrl,
  projectLink,
  techStack,
  description,
}: ProjectCardProps) => {
  const [isFlipped, setIsFlipped] = useState(false);

  return (
    <div
      className="group relative h-80 w-full cursor-pointer"
      style={{ perspective: "1000px" }}
      onMouseEnter={() => setIsFlipped(true)}
      onMouseLeave={() => setIsFlipped(false)}
    >
      <div
        className="relative w-full h-full"
        style={{
          transformStyle: "preserve-3d",
          transform: isFlipped ? "rotateY(180deg)" : "rotateY(0deg)",
          transition: "transform 0.6s ease-out",
          willChange: "transform",
        }}
      >
        {/* Front - Project Image */}
        <div
          className="absolute inset-0 rounded-xl overflow-hidden border border-border"
          style={{ backfaceVisibility: "hidden" }}
        >
          {imageUrl ? (
            <img
              src={imageUrl}
              alt={title}
              className="w-full h-full object-cover"
              loading="lazy"
            />
          ) : (
            <div className="w-full h-full bg-gradient-to-br from-primary/20 to-accent/20 flex items-center justify-center">
              <span className="font-heading text-2xl font-bold text-foreground/50">
                {title}
              </span>
            </div>
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-background/90 via-background/20 to-transparent" />
          <div className="absolute bottom-4 left-4 right-4">
            <h3 className="font-heading text-xl font-bold text-foreground mb-1">
              {title}
            </h3>
            <p className="text-sm text-muted-foreground font-mono">{category}</p>
          </div>
        </div>

        {/* Back - Solid Color Surface with Details (No backdrop-blur for performance) */}
        <div
          className="absolute inset-0 rounded-xl bg-slate-900 border border-primary/30 p-6 flex flex-col justify-between project-card-back"
          style={{
            backfaceVisibility: "hidden",
            transform: "rotateY(180deg)",
          }}
        >
          <div>
            <span className="text-xs font-mono text-accent uppercase tracking-wider mb-2 block">
              {">"} Tech Stack
            </span>
            <div className="flex flex-wrap gap-2 mb-4">
              {techStack.map((tech, index) => (
                <span
                  key={index}
                  className="px-2 py-1 text-xs font-mono bg-primary/20 text-primary rounded border border-primary/30"
                >
                  {tech}
                </span>
              ))}
            </div>

            {description && (
              <>
                <span className="text-xs font-mono text-accent uppercase tracking-wider mb-2 block">
                  {">"} Key Mechanics
                </span>
                <p className="text-sm text-slate-300 muted-text leading-relaxed">
                  {description}
                </p>
              </>
            )}
          </div>

          {projectLink && (
            <Button
              variant="outline"
              className="w-full mt-4 bg-white/10 border-white/30 text-white hover:bg-white hover:text-slate-900 hover:border-white transition-all duration-300"
              asChild
            >
              <a href={projectLink} target="_blank" rel="noopener noreferrer">
                <ExternalLink className="w-4 h-4 mr-2" />
                Visit Project
              </a>
            </Button>
          )}
        </div>
      </div>
    </div>
  );
};

export default ProjectCard3D;
