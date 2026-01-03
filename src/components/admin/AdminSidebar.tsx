import { FolderOpen, Wrench, Mail, LogOut, Home, Database, Building2, Users, Quote, FileText, HardDrive } from "lucide-react";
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
    { to: "/admin/team", icon: Users, label: "Team" },
    { to: "/admin/testimonials", icon: Quote, label: "Testimonials" },
    { to: "/admin/blog", icon: FileText, label: "Blog" },
    { to: "/admin/inquiries", icon: Mail, label: "Inquiries" },
    { to: "/admin/cache", icon: HardDrive, label: "Cache Management" },
  ];

  return (
    <aside className="w-64 min-h-screen bg-sidebar border-r border-sidebar-border p-4 flex flex-col">
      <div className="mb-8">
        <h2 className="font-heading text-xl font-bold text-sidebar-foreground flex items-center gap-2">
          <Database className="w-5 h-5 text-primary" />
          CMS Admin
        </h2>
        {!isAdmin && (
          <span className="text-xs text-yellow-500 mt-1 block">
            Note: Limited access (not admin)
          </span>
        )}
      </div>

      <nav className="flex-1 space-y-2">
        {navItems.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.end}
            className={({ isActive }) =>
              `flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${
                isActive
                  ? "bg-primary/10 text-primary border border-primary/20"
                  : "text-sidebar-foreground hover:bg-sidebar-accent"
              }`
            }
          >
            <item.icon className="w-5 h-5" />
            {item.label}
          </NavLink>
        ))}
      </nav>

      <div className="pt-4 border-t border-sidebar-border space-y-2">
        <a
          href="/"
          className="flex items-center gap-3 px-4 py-3 rounded-lg text-sidebar-foreground hover:bg-sidebar-accent transition-colors"
        >
          <Home className="w-5 h-5" />
          View Site
        </a>
        <Button
          variant="ghost"
          className="w-full justify-start gap-3 text-destructive hover:text-destructive hover:bg-destructive/10"
          onClick={signOut}
        >
          <LogOut className="w-5 h-5" />
          Sign Out
        </Button>
      </div>
    </aside>
  );
};

export default AdminSidebar;
