import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";
import { FileText, Briefcase, MessageSquare, Users, ArrowRight, Loader2 } from "lucide-react";

export default function DashboardHome() {
  const [stats, setStats] = useState({
    projects: 0,
    blogs: 0,
    inquiries: 0,
    subscribers: 0 // We will build this table next
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchStats() {
      // Helper to fetch count safely
      const getCount = async (table: 'projects' | 'blogs' | 'contacts') => {
        try {
          const { count, error } = await supabase
            .from(table)
            .select('*', { count: 'exact', head: true });
          return error ? 0 : count || 0;
        } catch {
          return 0;
        }
      };

      // Run parallel fetches
      const [projects, blogs, inquiries] = await Promise.all([
        getCount('projects'),
        getCount('blogs'),
        getCount('contacts')
      ]);

      // We haven't created the 'subscribers' table yet, so hardcode 0 for now to prevent crash
      setStats({ projects, blogs, inquiries, subscribers: 0 });
      setLoading(false);
    }
    fetchStats();
  }, []);

  if (loading) {
    return (
      <div className="p-8 flex items-center justify-center h-full">
        <Loader2 className="w-8 h-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  return (
    <div className="p-8 space-y-8">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Dashboard Overview</h1>
        <p className="text-muted-foreground">Welcome back. Here is what's happening today.</p>
      </div>

      {/* Stats Grid */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <StatsCard 
          title="Total Projects" 
          value={stats.projects} 
          icon={<Briefcase className="h-4 w-4 text-muted-foreground" />} 
        />
        <StatsCard 
          title="Blog Posts" 
          value={stats.blogs} 
          icon={<FileText className="h-4 w-4 text-muted-foreground" />} 
        />
        <StatsCard 
          title="Inquiries" 
          value={stats.inquiries} 
          icon={<MessageSquare className="h-4 w-4 text-muted-foreground" />} 
          highlight={stats.inquiries > 0}
        />
        <StatsCard 
          title="Subscribers" 
          value={stats.subscribers} 
          icon={<Users className="h-4 w-4 text-muted-foreground" />} 
        />
      </div>

      {/* Quick Actions */}
      <div>
        <h3 className="text-lg font-medium mb-4">Quick Actions</h3>
        <div className="flex gap-4 flex-wrap">
          <Link to="/admin/blog">
            <Button>
              Write New Blog <ArrowRight className="ml-2 h-4 w-4" />
            </Button>
          </Link>
          <Link to="/admin/inquiries">
            <Button variant="outline">
              Check Inbox
            </Button>
          </Link>
          <Link to="/admin/projects">
            <Button variant="secondary">
              Manage Projects
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
}

function StatsCard({ title, value, icon, highlight }: any) {
  return (
    <Card className={highlight ? "border-primary bg-primary/5" : ""}>
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-sm font-medium">{title}</CardTitle>
        {icon}
      </CardHeader>
      <CardContent>
        <div className="text-2xl font-bold">{value}</div>
      </CardContent>
    </Card>
  );
}