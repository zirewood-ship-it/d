import { 
  FolderOpen, Wrench, Mail, LogOut, Home, Database, 
  Building2, Users, Quote, FileText, HardDrive, Globe, 
  Settings2, HelpCircle, Megaphone, Code, UserPlus, Search, Bot 
} from "lucide-react";
import { NavLink } from "react-router-dom";
import { useAuth } from "@/hooks/useAuth";
import { Button } from "@/components/ui/button";

const AdminSidebar = () => {
  const { signOut, isAdmin } = useAuth();

  const navItems = [
    { to: "/admin", icon: Home, label: "Dashboard", end: true },
    { to: "/admin/projects", icon: FolderOpen, label: "Projects" },
    { to: "/admin/services", icon: Wrench, label: "Services" },
    { to: "/admin/agency", icon: Building2, label: "Agency Profile" },
    
    // Marketing Section
    { to: "/admin/blog", icon: FileText, label: "Blog Posts" },
    { to: "/admin/seo", icon: Globe, label: "SEO Settings" },
    { to: "/admin/indexing", icon: Search, label: "Google Indexing" },
    { to: "/admin/topic-queue", icon: Bot, label: "Topic Queue" },
    { to: "/admin/ads", icon: Megaphone, label: "Ad Units" },
    { to: "/admin/scripts", icon: Code, label: "Script Injection" },
    
    // Growth Section
    { to: "/admin/inquiries", icon: Mail, label: "Inquiries" },
    { to: "/admin/subscribers", icon: UserPlus, label: "Newsletter" },
    { to: "/admin/faqs", icon: HelpCircle, label: "FAQs" },
    { to: "/admin/testimonials", icon: Quote, label: "Testimonials" },
    
    // System Section
    { to: "/admin/team", icon: Users, label: "Team Access" },
    { to: "/admin/integrations", icon: Settings2, label: "Integrations" },
    { to: "/admin/cache", icon: HardDrive, label: "Cache & System" },
  ];
  return (
    <aside className="w-64 min-h-screen bg-sidebar border-r border-sidebar-border p-4 flex flex-col">
      <div className="mb-8">
        <h2 className="font-heading text-xl font-bold text-sidebar-foreground flex items-center gap-2">
          <Database className="w-5 h-5 text-primary" />
          <span>CMS Admin</span>
        </h2>
        {!isAdmin && (
          <span className="text-xs text-yellow-500 mt-1 block">
            Note: Limited access (not admin)
          </span>
        )}
      </div>

      <nav className="flex-1 space-y-1 overflow-y-auto pr-2 custom-scrollbar">
        {navItems.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.end}
            className={({ isActive }) =>
              `flex items-center gap-3 px-4 py-2.5 rounded-lg transition-all duration-200 text-sm font-medium ${
                isActive
                  ? "bg-primary/10 text-primary border border-primary/20 shadow-sm"
                  : "text-muted-foreground hover:bg-sidebar-accent hover:text-sidebar-foreground"
              }`
            }
          >
            <item.icon className={`w-4 h-4 ${item.label === "Dashboard" ? "w-5 h-5" : ""}`} />
            {item.label}
          </NavLink>
        ))}
      </nav>

      <div className="pt-4 border-t border-sidebar-border space-y-2 mt-auto">
        <a
          href="/"
          target="_blank"
          rel="noreferrer"
          className="flex items-center gap-3 px-4 py-3 rounded-lg text-sidebar-foreground hover:bg-sidebar-accent transition-colors text-sm"
        >
          <Home className="w-4 h-4" />
          View Live Site
        </a>
        <Button
          variant="ghost"
          className="w-full justify-start gap-3 text-destructive hover:text-destructive hover:bg-destructive/10"
          onClick={signOut}
        >
          <LogOut className="w-4 h-4" />
          Sign Out
        </Button>
      </div>
    </aside>
  );
};

export default AdminSidebar;