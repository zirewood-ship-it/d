import { useEffect, useState, useCallback } from "react";
import { supabase } from "@/integrations/supabase/client";
import ProjectCard3D from "./ProjectCard3D";
import ProjectCardSkeleton from "./ProjectCardSkeleton";
import PullToRefreshIndicator from "./PullToRefreshIndicator";
import ScrollReveal from "./ScrollReveal";
import { usePullToRefresh } from "@/hooks/usePullToRefresh";

interface Project {
  id: string;
  title: string;
  category: string;
  image_url: string | null;
  project_link: string | null;
  tech_stack: string[];
  description: string | null;
  is_featured: boolean;
}

// Fallback static data for initial render
const fallbackProjects: Project[] = [
  {
    id: "1",
    title: "Woodzire",
    category: "B2C Woodcraft Platform",
    image_url: null,
    project_link: null,
    tech_stack: ["React", "Node.js", "MongoDB"],
    description: "Automated order logic with inventory sync and transactional mailer system.",
    is_featured: true,
  },
  {
    id: "2",
    title: "Indian Delhi Darbar",
    category: "Restaurant OS",
    image_url: null,
    project_link: null,
    tech_stack: ["Next.js", "Shopify", "Firebase"],
    description: "Hybrid architecture with gamification engine and live order tracking.",
    is_featured: true,
  },
  {
    id: "3",
    title: "Clouds Trail",
    category: "EdTech Ecosystem",
    image_url: null,
    project_link: null,
    tech_stack: ["React", "Salesforce", "Python"],
    description: "Salesforce training pipeline with skill-gap analysis engine.",
    is_featured: true,
  },
  {
    id: "4",
    title: "DehraMoon Connect",
    category: "Social Discovery PWA",
    image_url: null,
    project_link: null,
    tech_stack: ["React", "Supabase", "WebRTC"],
    description: "Safety-first social platform with live selfie verification.",
    is_featured: true,
  },
];

const Portfolio3D = () => {
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchProjects = useCallback(async () => {
    setLoading(true);
    const { data, error } = await supabase
      .from("projects")
      .select("*")
      .order("created_at", { ascending: false });

    if (!error && data && data.length > 0) {
      setProjects(data);
    } else {
      setProjects(fallbackProjects);
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    fetchProjects();
  }, [fetchProjects]);

  const handleRefresh = useCallback(async () => {
    await fetchProjects();
  }, [fetchProjects]);

  const { containerRef, pullDistance, isRefreshing, isReadyToRefresh } = usePullToRefresh({
    onRefresh: handleRefresh,
    threshold: 80,
  });

  return (
    <section id="portfolio" className="py-24 bg-card/30 relative" ref={containerRef}>
      <PullToRefreshIndicator
        pullDistance={pullDistance}
        isRefreshing={isRefreshing}
        isReadyToRefresh={isReadyToRefresh}
      />

      <div
        className="container mx-auto px-6 transition-transform duration-200"
        style={{
          transform: pullDistance > 0 ? `translateY(${pullDistance}px)` : undefined,
        }}
      >
        {/* Section header */}
        <ScrollReveal>
          <div className="text-center mb-16">
            <span className="text-primary text-sm font-medium uppercase tracking-wider font-mono">
              // Production Deployments
            </span>
            <h2 className="font-heading text-3xl md:text-4xl lg:text-5xl font-bold mt-4 mb-6">
              The <span className="text-gradient">Blueprint</span> Portfolio
            </h2>
            <p className="text-muted-foreground max-w-2xl mx-auto">
              {loading ? "Loading projects..." : `${projects.length} production-grade systems. Zero templates. Pure architecture.`}
            </p>
          </div>
        </ScrollReveal>

        {/* 3D Flip Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {loading
            ? Array.from({ length: 8 }).map((_, index) => (
                <ScrollReveal key={`skeleton-${index}`} delay={index * 0.05}>
                  <ProjectCardSkeleton />
                </ScrollReveal>
              ))
            : projects.map((project, index) => (
                <ScrollReveal key={project.id} delay={index * 0.1}>
                  <ProjectCard3D
                    title={project.title}
                    category={project.category}
                    imageUrl={project.image_url || undefined}
                    projectLink={project.project_link || undefined}
                    techStack={project.tech_stack || []}
                    description={project.description || undefined}
                  />
                </ScrollReveal>
              ))}
        </div>
      </div>
    </section>
  );
};

export default Portfolio3D;
