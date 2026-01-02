import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { FolderOpen, Wrench, Mail, Zap } from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";

const seedData = {
  projects: [
    {
      title: "Woodzire",
      category: "B2C Woodcraft Platform",
      tech_stack: ["React", "Node.js", "MongoDB"],
      description: "Automated order logic with inventory sync and transactional mailer system.",
      is_featured: true,
    },
    {
      title: "Indian Delhi Darbar",
      category: "Restaurant OS",
      tech_stack: ["Next.js", "Shopify", "Firebase"],
      description: "Hybrid architecture with gamification engine and live order tracking.",
      is_featured: true,
    },
    {
      title: "Clouds Trail",
      category: "EdTech Ecosystem",
      tech_stack: ["React", "Salesforce", "Python"],
      description: "Salesforce training pipeline with skill-gap analysis engine.",
      is_featured: true,
    },
    {
      title: "DehraMoon Connect",
      category: "Social Discovery PWA",
      tech_stack: ["React", "Supabase", "WebRTC"],
      description: "Safety-first social platform with live selfie verification and geo-fencing.",
      is_featured: true,
    },
    {
      title: "C Drive Locker",
      category: "Windows Kernel Utility",
      tech_stack: ["C++", "Windows API"],
      description: "Registry automation with partition locking for system security.",
      is_featured: false,
    },
    {
      title: "JP Jewellers",
      category: "Hyper-Local E-Commerce",
      tech_stack: ["React", "Node.js", "PostgreSQL"],
      description: "Digital catalog with cart logic and showroom synchronization.",
      is_featured: true,
    },
    {
      title: "Swadheen Darpan News",
      category: "Digital News Aggregator",
      tech_stack: ["Next.js", "Headless CMS", "CDN"],
      description: "E-Paper CMS with regional localization and high-volume delivery.",
      is_featured: true,
    },
    {
      title: "MDS Solutions",
      category: "Enterprise EOD Reporting",
      tech_stack: ["React", "Python", "PostgreSQL"],
      description: "Automated slip validation with QR verification and real-time analytics.",
      is_featured: true,
    },
  ],
  services: [
    {
      title: "Brand Identity",
      description: "No Canva. Pure custom design systems built for scale.",
      icon_name: "Palette",
    },
    {
      title: "Web Engineering",
      description: "React/Next.js architecture that performs at scale.",
      icon_name: "Code2",
    },
    {
      title: "App Development",
      description: "Scalable mobile-first applications from day one.",
      icon_name: "Smartphone",
    },
    {
      title: "Retainers",
      description: "Continuous growth partner for your digital ecosystem.",
      icon_name: "Repeat",
    },
  ],
};

const AdminDashboard = () => {
  const [stats, setStats] = useState({ projects: 0, services: 0, inquiries: 0 });
  const [seeding, setSeeding] = useState(false);
  const { isAdmin } = useAuth();
  const { toast } = useToast();

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    const [projectsRes, servicesRes, contactsRes] = await Promise.all([
      supabase.from("projects").select("id", { count: "exact", head: true }),
      supabase.from("services").select("id", { count: "exact", head: true }),
      supabase.from("contacts").select("id", { count: "exact", head: true }),
    ]);

    setStats({
      projects: projectsRes.count || 0,
      services: servicesRes.count || 0,
      inquiries: contactsRes.count || 0,
    });
  };

  const handleSeedData = async () => {
    if (!isAdmin) {
      toast({
        title: "Access Denied",
        description: "Only admins can seed data.",
        variant: "destructive",
      });
      return;
    }

    setSeeding(true);

    try {
      // Insert projects
      const { error: projectsError } = await supabase
        .from("projects")
        .insert(seedData.projects);

      if (projectsError) throw projectsError;

      // Insert services
      const { error: servicesError } = await supabase
        .from("services")
        .insert(seedData.services);

      if (servicesError) throw servicesError;

      toast({
        title: "Data Seeded Successfully",
        description: "8 projects and 4 services have been added.",
      });

      fetchStats();
    } catch (error: any) {
      toast({
        title: "Seed Error",
        description: error.message,
        variant: "destructive",
      });
    } finally {
      setSeeding(false);
    }
  };

  const statCards = [
    { label: "Projects", value: stats.projects, icon: FolderOpen, color: "text-primary" },
    { label: "Services", value: stats.services, icon: Wrench, color: "text-accent" },
    { label: "Inquiries", value: stats.inquiries, icon: Mail, color: "text-yellow-500" },
  ];

  return (
    <div className="p-8">
      <div className="mb-8">
        <h1 className="font-heading text-3xl font-bold text-foreground">Dashboard</h1>
        <p className="text-muted-foreground mt-1">Overview of your CMS content</p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        {statCards.map((stat) => (
          <div
            key={stat.label}
            className="p-6 rounded-xl bg-card border border-border"
          >
            <div className="flex items-center justify-between mb-4">
              <stat.icon className={`w-8 h-8 ${stat.color}`} />
              <span className="text-3xl font-bold text-foreground">{stat.value}</span>
            </div>
            <p className="text-muted-foreground">{stat.label}</p>
          </div>
        ))}
      </div>

      {/* Seed Data Section */}
      {stats.projects === 0 && stats.services === 0 && (
        <div className="p-6 rounded-xl bg-card border border-primary/20 mb-8">
          <div className="flex items-start gap-4">
            <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center flex-shrink-0">
              <Zap className="w-6 h-6 text-primary" />
            </div>
            <div className="flex-1">
              <h3 className="font-heading text-lg font-semibold text-foreground mb-2">
                Initialize Database
              </h3>
              <p className="text-muted-foreground text-sm mb-4">
                Your database is empty. Click below to seed it with 8 portfolio projects and 4 services.
              </p>
              <Button
                onClick={handleSeedData}
                disabled={seeding || !isAdmin}
                className="bg-primary hover:bg-primary/90"
              >
                {seeding ? "Seeding..." : "Seed Initial Data"}
              </Button>
              {!isAdmin && (
                <p className="text-yellow-500 text-xs mt-2">
                  You need admin privileges to seed data.
                </p>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Quick Actions */}
      <div className="p-6 rounded-xl bg-card border border-border">
        <h3 className="font-heading text-lg font-semibold text-foreground mb-4">
          Quick Actions
        </h3>
        <div className="flex flex-wrap gap-4">
          <a
            href="/admin/projects"
            className="px-4 py-2 rounded-lg bg-primary/10 text-primary hover:bg-primary/20 transition-colors"
          >
            Manage Projects
          </a>
          <a
            href="/admin/services"
            className="px-4 py-2 rounded-lg bg-accent/10 text-accent hover:bg-accent/20 transition-colors"
          >
            Edit Services
          </a>
          <a
            href="/admin/inquiries"
            className="px-4 py-2 rounded-lg bg-yellow-500/10 text-yellow-500 hover:bg-yellow-500/20 transition-colors"
          >
            View Inquiries
          </a>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
