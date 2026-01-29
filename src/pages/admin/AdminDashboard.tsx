import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { FolderOpen, Wrench, Mail, Zap, AlertTriangle, RotateCcw, FileText, Star, TrendingUp } from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";

const portfolioData = [
  {
    title: "Woodzire",
    category: "B2C E-Commerce & Admin Suite",
    project_link: "#",
    image_url: "https://images.unsplash.com/photo-1617104424032-b9bd6972d0e4?auto=format&fit=crop&q=80",
    tech_stack: ["React", "Node.js", "Mailer", "Inventory Logic"],
    description:
      "Full-stack woodcraft platform with automated order checking, inventory management, and transactional email automations.",
    is_featured: true,
  },
  {
    title: "Indian Delhi Darbar",
    category: "Restaurant Operating System",
    project_link: "#",
    image_url: "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&q=80",
    tech_stack: ["Shopify API", "Gamification", "Real-time Tracking"],
    description:
      "Tier-1 Restaurant OS combining UberEats utility with Shopify backend power and gamified engagement mechanics.",
    is_featured: true,
  },
  {
    title: "Clouds Trail",
    category: "EdTech Career Ecosystem",
    project_link: "#",
    image_url: "https://images.unsplash.com/photo-1522202176988-66273c2fd55f?auto=format&fit=crop&q=80",
    tech_stack: ["Salesforce", "LMS", "Career Logic"],
    description:
      "Specialized training institute bridging the skills gap in the Salesforce ecosystem with end-to-end placement support.",
    is_featured: true,
  },
  {
    title: "DehraMoon Connect",
    category: "Safety-First Social Discovery PWA",
    project_link: "#",
    image_url: "https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&q=80",
    tech_stack: ["PWA", "Geo-Fencing", "God Mode", "Identity Verification"],
    description:
      "Hyper-local dating PWA merging gamified mechanics with high-security surveillance and mandatory verification.",
    is_featured: true,
  },
  {
    title: "C Drive Locker",
    category: "Windows Kernel Utility",
    project_link: "#",
    image_url: "https://images.unsplash.com/photo-1555949963-ff9fe0c870eb?auto=format&fit=crop&q=80",
    tech_stack: ["C++", "WinAPI", "Registry Automation"],
    description:
      "Lightweight security tool to lock system partitions and restrict unauthorized access via registry policy automation.",
    is_featured: false,
  },
  {
    title: "JP Jewellers",
    category: "Hyper-Local E-Commerce",
    project_link: "#",
    image_url: "https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?auto=format&fit=crop&q=80",
    tech_stack: ["React", "Cart Logic", "Showroom Sync"],
    description: "Digital brochureware and e-commerce gallery for a physical jewelry showroom with cart functionality.",
    is_featured: false,
  },
  {
    title: "Swadheen Darpan News",
    category: "Regional Digital News Portal",
    project_link: "#",
    image_url: "https://images.unsplash.com/photo-1504711434969-e33886168f5c?auto=format&fit=crop&q=80",
    tech_stack: ["CMS", "High-Volume CDN", "Localization"],
    description: "Digital extension of a regional weekly newspaper serving the Hindi heartland diaspora.",
    is_featured: false,
  },
  {
    title: "MDS Solutions",
    category: "Enterprise EOD Reporting System",
    project_link: "#",
    image_url: "https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&q=80",
    tech_stack: ["RBAC", "Data Validation", "Automated Analytics"],
    description:
      "Enterprise web app automating end-of-day operational reporting with QR verification and role-based access control.",
    is_featured: true,
  },
];

const servicesData = [
  {
    title: "Web Engineering (The Core)",
    icon_name: "Code2",
    focus_text: "High-performance platforms, not just 'websites'.",
    features: [
      "Custom React.js / Next.js Development",
      "Enterprise CMS (Advanced WordPress/Bricks)",
      "E-Commerce (WooCommerce/Shopify/Stripe)",
      "High-Conversion Landing Pages",
    ],
  },
  {
    title: "App & SaaS Development",
    icon_name: "Smartphone",
    focus_text: "Functional software for mobile and web.",
    features: [
      "Native iOS/Android Apps (Flutter/React Native)",
      "SaaS Admin Dashboards (Supabase)",
      "MVP Rapid Prototyping",
      "PWA (Offline-First Web Apps)",
    ],
  },
  {
    title: "Etsy Shop & Listing Optimization",
    icon_name: "Tag",
    focus_text: "Dominating search algorithms for maximum sales.",
    features: [
      "SEO-Driven Titles & Tags (Rank #1 Strategy)",
      "High-Conversion Copywriting",
      "Competitor Pricing Analysis",
      "Shop Branding & Policy Architecture",
    ],
  },
  {
    title: "Digital Growth & Marketing",
    icon_name: "TrendingUp",
    focus_text: "ROI-driven traffic and lead generation.",
    features: [
      "Performance Marketing (Google/Meta Ads)",
      "Technical & Local SEO (Map Pack)",
      "Content Strategy & Traffic Growth",
    ],
  },
  {
    title: "Creative & Brand Identity",
    icon_name: "Palette",
    focus_text: "Building trust through professional design.",
    features: [
      "Brand Systems (Logo, Typography, Brand Books)",
      "Marketing Collateral & Menus",
      "Social Media Creative",
      "UI/UX Prototyping (Figma)",
    ],
  },
  {
    title: "Automation & AI",
    icon_name: "Bot",
    focus_text: "Operational efficiency and modern tech.",
    features: [
      "Workflow Automation (Zapier/Make)",
      "Custom AI Agents (Support/Cybersecurity)",
      "Business Logic Integration",
    ],
  },
  {
    title: "Backend & Infrastructure",
    icon_name: "Server",
    focus_text: "Stability and security.",
    features: [
      "API Integration (Shipping, SMS, CRM)",
      "Database Design (SQL/NoSQL)",
      "Linux VPS Security & Hosting Migration",
    ],
  },
];

const aboutData = {
  headline: "We Are The Architects of The Digital Future.",
  story_text:
    "Codaptive Solutions is not a freelancer. We are a collective of engineering logic and creative chaos. Born from the belief that templates kill ambition, we build bespoke digital ecosystems that scale with your vision.",
  mission_statement: "To delete the gap between 'Idea' and 'Execution' for the world's most ambitious brands.",
  image_url: "https://images.unsplash.com/photo-1522071820081-009f0129c71c?auto=format&fit=crop&q=80",
};

const socialsData = [
  { platform_name: "LinkedIn", url: "#", icon_name: "Linkedin", is_active: true },
  { platform_name: "GitHub", url: "#", icon_name: "Github", is_active: true },
  { platform_name: "Twitter", url: "#", icon_name: "Twitter", is_active: true },
];

const teamData = [
  {
    name: "Aryan Sharma",
    role: "Founder & Architect",
    bio: "Full-stack engineer obsessed with performance and scalability. Leads the technical vision and ensures every pixel has purpose.",
    image_url: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80",
    is_visible: true,
  },
  {
    name: "Priya Verma",
    role: "Creative Lead",
    bio: "Brand strategist and UI/UX specialist. Transforms complex ideas into intuitive, beautiful experiences.",
    image_url: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&q=80",
    is_visible: true,
  },
];

const testimonialsData: { client_name: string; company_name: string; quote: string; status: "approved" | "pending" }[] =
  [
    {
      client_name: "Rajesh Gupta",
      company_name: "Woodzire",
      quote:
        "Codaptive Solutions transformed our entire e-commerce operation. The inventory automation alone saved us 20+ hours weekly. Absolutely phenomenal work.",
      status: "approved",
    },
    {
      client_name: "Sarah Mitchell",
      company_name: "Clouds Trail",
      quote:
        "Working with Codaptive Solutions was unlike any agency experience. They didn't just build our platform—they engineered our future.",
      status: "approved",
    },
    {
      client_name: "Amit Patel",
      company_name: "JP Jewellers",
      quote:
        "From concept to launch in 3 weeks. The attention to detail and understanding of our local market was impressive.",
      status: "approved",
    },
  ];

const blogsData = [
  {
    title: "Why Templates Are Killing Your Conversion Rate",
    slug: "why-templates-are-killing-your-conversion-rate",
    excerpt:
      "Generic templates might seem cost-effective, but they're silently destroying your brand's unique value proposition and costing you conversions.",
    content: `<p>In the race to launch quickly, many businesses reach for pre-built templates. The logic seems sound: why reinvent the wheel when you can get a "professional" design for $49?</p>
    <p>But here's the uncomfortable truth: <strong>templates are conversion killers</strong>.</p>
    <h2>The Template Trap</h2>
    <p>When everyone uses the same templates, everyone looks the same. Your potential customers have seen that hero section before. They've scrolled past that exact grid layout on three other sites today. There's no pattern interrupt, no memorable moment, no reason to remember you.</p>
    <h2>The Data Speaks</h2>
    <p>Our analysis of 50+ client projects shows that custom-designed landing pages outperform template-based pages by an average of 2.3x in conversion rate. The investment in custom design pays for itself within the first quarter.</p>
    <h2>The Solution</h2>
    <p>Custom doesn't mean expensive or slow. With modern tools and AI-augmented workflows, we can deliver unique, high-converting designs in the same timeframe as template customization.</p>`,
    cover_image: "https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&q=80",
    author: "Codaptive Solutions Team",
    is_published: true,
    published_at: new Date().toISOString(),
  },
  {
    title: "The Future of Agentic Coding: How We Build Faster",
    slug: "future-of-agentic-coding-how-we-build-faster",
    excerpt:
      "AI isn't replacing developers—it's supercharging them. Here's how we leverage agentic workflows to deliver 10x faster without sacrificing quality.",
    content: `<p>The development landscape has fundamentally shifted. AI agents aren't just autocomplete tools anymore—they're collaborative partners in the creative process.</p>
    <h2>What is Agentic Coding?</h2>
    <p>Agentic coding refers to AI systems that can take high-level instructions and autonomously execute multi-step development tasks. Unlike simple code completion, these agents understand context, make decisions, and iterate on their own work.</p>
    <h2>Our Workflow</h2>
    <p>At Codaptive Solutions, we've integrated AI agents into every phase of development:</p>
    <ul>
    <li><strong>Planning:</strong> AI helps analyze requirements and suggest architectures</li>
    <li><strong>Development:</strong> Pair programming with AI accelerates feature delivery</li>
    <li><strong>Testing:</strong> Automated test generation catches edge cases humans miss</li>
    <li><strong>Deployment:</strong> AI-assisted infrastructure management reduces ops overhead</li>
    </ul>
    <h2>The Results</h2>
    <p>Projects that once took 3 months now ship in 3 weeks. Not because we're cutting corners, but because AI handles the repetitive work while we focus on architecture and innovation.</p>`,
    cover_image: "https://images.unsplash.com/photo-1677442136019-21780ecad995?auto=format&fit=crop&q=80",
    author: "Codaptive Solutions Team",
    is_published: true,
    published_at: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString(),
  },
  {
    title: "E-Commerce SEO: The 'Indian Delhi Darbar' Case Study",
    slug: "ecommerce-seo-indian-delhi-darbar-case-study",
    excerpt:
      "How we helped a local restaurant chain achieve 340% organic traffic growth through technical SEO and local optimization strategies.",
    content: `<p>When Indian Delhi Darbar approached us, they were invisible online. Despite having 4 locations and excellent reviews, they weren't appearing in local search results.</p>
    <h2>The Challenge</h2>
    <p>The restaurant had a basic website with no SEO foundation. No structured data, no local optimization, and loading times that would make Google weep.</p>
    <h2>Our Approach</h2>
    <p><strong>1. Technical Foundation</strong></p>
    <p>We rebuilt the site with performance-first architecture. Core Web Vitals went from failing to exceptional.</p>
    <p><strong>2. Local SEO Domination</strong></p>
    <p>Implemented comprehensive local schema, optimized Google Business Profiles, and built a review generation system.</p>
    <p><strong>3. Content Strategy</strong></p>
    <p>Created location-specific landing pages targeting neighborhood-level search intent.</p>
    <h2>The Results</h2>
    <ul>
    <li>340% increase in organic traffic</li>
    <li>Top 3 rankings for 47 local keywords</li>
    <li>58% increase in online orders</li>
    <li>4.8 average rating with 2x more reviews</li>
    </ul>`,
    cover_image: "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&q=80",
    author: "Codaptive Solutions Team",
    is_published: true,
    published_at: new Date(Date.now() - 14 * 24 * 60 * 60 * 1000).toISOString(),
  },
];

const AdminDashboard = () => {
  const [stats, setStats] = useState({
    projects: 0,
    services: 0,
    inquiries: 0,
    blogs: 0,
    publishedBlogs: 0,
    testimonials: 0,
    verifiedTestimonials: 0,
    integrations: 0,
  });
  const [seeding, setSeeding] = useState(false);
  const [resetting, setResetting] = useState(false);
  const { isAdmin } = useAuth();
  const { toast } = useToast();

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    const [projectsRes, servicesRes, contactsRes, blogsRes, testimonialsRes, integrationsRes] = await Promise.all([
      supabase.from("projects").select("id", { count: "exact", head: true }),
      supabase.from("services").select("id", { count: "exact", head: true }),
      supabase.from("contacts").select("id", { count: "exact", head: true }),
      supabase.from("blogs").select("id", { count: "exact", head: true }),
      supabase.from("testimonials").select("id", { count: "exact", head: true }),
      supabase.from("integrations" as any).select("id", { count: "exact", head: true }),
    ]);

    const publishedBlogsRes = await supabase
      .from("blogs")
      .select("id", { count: "exact", head: true })
      .eq("is_published", true);

    const verifiedTestimonialsRes = await supabase
      .from("testimonials" as any)
      .select("id", { count: "exact", head: true })
      .eq("is_verified", true);

    setStats({
      projects: projectsRes.count || 0,
      services: servicesRes.count || 0,
      inquiries: contactsRes.count || 0,
      blogs: blogsRes.count || 0,
      publishedBlogs: publishedBlogsRes.count || 0,
      testimonials: testimonialsRes.count || 0,
      verifiedTestimonials: verifiedTestimonialsRes.count || 0,
      integrations: integrationsRes.count || 0,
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
      const { error: projectsError } = await supabase.from("projects").insert(portfolioData);

      if (projectsError) throw projectsError;

      // Insert services
      const { error: servicesError } = await supabase.from("services").insert(servicesData);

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

  const handleResetAndSeed = async () => {
    if (!isAdmin) {
      toast({
        title: "Access Denied",
        description: "Only admins can reset data.",
        variant: "destructive",
      });
      return;
    }

    if (
      !confirm("⚠️ WARNING: This will DELETE all existing projects and services, then inject fresh data. Continue?")
    ) {
      return;
    }

    setResetting(true);

    try {
      // Clear existing data
      const [deleteProjects, deleteServices, deleteAbout, deleteSocials, deleteTeam, deleteTestimonials, deleteBlogs] =
        await Promise.all([
          supabase.from("projects").delete().neq("id", "00000000-0000-0000-0000-000000000000"),
          supabase.from("services").delete().neq("id", "00000000-0000-0000-0000-000000000000"),
          supabase.from("about_page").delete().neq("id", "00000000-0000-0000-0000-000000000000"),
          supabase.from("social_links").delete().neq("id", "00000000-0000-0000-0000-000000000000"),
          supabase.from("team_members").delete().neq("id", "00000000-0000-0000-0000-000000000000"),
          supabase.from("testimonials").delete().neq("id", "00000000-0000-0000-0000-000000000000"),
          supabase.from("blogs").delete().neq("id", "00000000-0000-0000-0000-000000000000"),
        ]);

      if (deleteProjects.error) throw deleteProjects.error;
      if (deleteServices.error) throw deleteServices.error;
      if (deleteAbout.error) throw deleteAbout.error;
      if (deleteSocials.error) throw deleteSocials.error;
      if (deleteTeam.error) throw deleteTeam.error;
      if (deleteTestimonials.error) throw deleteTestimonials.error;
      if (deleteBlogs.error) throw deleteBlogs.error;

      // Insert fresh data
      const [insertProjects, insertServices, insertAbout, insertSocials, insertTeam, insertTestimonials, insertBlogs] =
        await Promise.all([
          supabase.from("projects").insert(portfolioData),
          supabase.from("services").insert(servicesData),
          supabase.from("about_page").insert(aboutData),
          supabase.from("social_links").insert(socialsData),
          supabase.from("team_members").insert(teamData),
          supabase.from("testimonials").insert(testimonialsData),
          supabase.from("blogs").insert(blogsData),
        ]);

      if (insertProjects.error) throw insertProjects.error;
      if (insertServices.error) throw insertServices.error;
      if (insertAbout.error) throw insertAbout.error;
      if (insertSocials.error) throw insertSocials.error;
      if (insertTeam.error) throw insertTeam.error;
      if (insertTestimonials.error) throw insertTestimonials.error;
      if (insertBlogs.error) throw insertBlogs.error;

      toast({
        title: "Database Seeded: Full Agency Data Injected",
        description: "8 projects, 7 services, agency profile, 2 team members, 3 testimonials, 3 blog posts loaded.",
      });

      // Reload page to show fresh data
      setTimeout(() => {
        window.location.reload();
      }, 1500);
    } catch (error: any) {
      toast({
        title: "Reset Error",
        description: error.message,
        variant: "destructive",
      });
      setResetting(false);
    }
  };

  const statCards = [
    { label: "Projects", value: stats.projects, icon: FolderOpen, color: "text-primary" },
    { label: "Services", value: stats.services, icon: Wrench, color: "text-accent" },
    { label: "Inquiries", value: stats.inquiries, icon: Mail, color: "text-yellow-500" },
    { label: "Published Blogs", value: stats.publishedBlogs, icon: FileText, color: "text-blue-500" },
    { label: "Verified Testimonials", value: stats.verifiedTestimonials, icon: Star, color: "text-green-500" },
    { label: "Active Integrations", value: stats.integrations, icon: Zap, color: "text-purple-500" },
  ];

  return (
    <div className="p-8 bg-background min-h-full">
      <div className="mb-8">
        <h1 className="font-heading text-3xl font-bold text-foreground">Dashboard</h1>
        <p className="text-muted-foreground mt-1">Overview of your CMS content</p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-6 gap-4 mb-8">
        {statCards.map((stat) => (
          <div key={stat.label} className="p-6 rounded-xl bg-card border border-border">
            <div className="flex items-center justify-between mb-4">
              <stat.icon className={`w-8 h-8 ${stat.color}`} />
              <span className="text-3xl font-bold text-foreground">{stat.value}</span>
            </div>
            <p className="text-muted-foreground">{stat.label}</p>
          </div>
        ))}
      </div>

      {/* Seed Data Section - Show when empty */}
      {stats.projects === 0 && stats.services === 0 && (
        <div className="p-6 rounded-xl bg-card border border-primary/20 mb-8">
          <div className="flex items-start gap-4">
            <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center flex-shrink-0">
              <Zap className="w-6 h-6 text-primary" />
            </div>
            <div className="flex-1">
              <h3 className="font-heading text-lg font-semibold text-foreground mb-2">Initialize Database</h3>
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
              {!isAdmin && <p className="text-yellow-500 text-xs mt-2">You need admin privileges to seed data.</p>}
            </div>
          </div>
        </div>
      )}

      {/* Quick Actions */}
      <div className="p-6 rounded-xl bg-card border border-border mb-8">
        <h3 className="font-heading text-lg font-semibold text-foreground mb-4">Quick Actions</h3>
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

      {/* System Maintenance Section */}
      <div className="p-6 rounded-xl bg-card border border-destructive/30">
        <div className="flex items-start gap-4">
          <div className="w-12 h-12 rounded-lg bg-destructive/10 flex items-center justify-center flex-shrink-0">
            <AlertTriangle className="w-6 h-6 text-destructive" />
          </div>
          <div className="flex-1">
            <h3 className="font-heading text-lg font-semibold text-foreground mb-2">System Maintenance</h3>
            <p className="text-muted-foreground text-sm mb-4">
              Danger zone. Use these tools to reset and reinitialize your database with fresh portfolio data.
            </p>
            <Button
              onClick={handleResetAndSeed}
              disabled={resetting || !isAdmin}
              variant="destructive"
              className="bg-destructive hover:bg-destructive/90"
            >
              {resetting ? (
                <>
                  <RotateCcw className="w-4 h-4 mr-2 animate-spin" />
                  Resetting...
                </>
              ) : (
                <>
                  <AlertTriangle className="w-4 h-4 mr-2" />
                  ⚠️ Reset & Seed Database
                </>
              )}
            </Button>
            {!isAdmin && (
              <p className="text-yellow-500 text-xs mt-2">You need admin privileges to perform this action.</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
