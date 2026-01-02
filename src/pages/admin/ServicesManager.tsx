import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { Pencil, Save, X } from "lucide-react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Palette, Code2, Smartphone, Repeat, Zap, Database, Shield, Cloud, TrendingUp, Bot, Server, Tag } from "lucide-react";

const iconOptions = [
  { value: "Code2", icon: Code2 },
  { value: "Smartphone", icon: Smartphone },
  { value: "Tag", icon: Tag },
  { value: "TrendingUp", icon: TrendingUp },
  { value: "Palette", icon: Palette },
  { value: "Bot", icon: Bot },
  { value: "Server", icon: Server },
  { value: "Repeat", icon: Repeat },
  { value: "Zap", icon: Zap },
  { value: "Database", icon: Database },
  { value: "Shield", icon: Shield },
  { value: "Cloud", icon: Cloud },
];

interface Service {
  id: string;
  title: string;
  description: string | null;
  icon_name: string;
  focus_text: string | null;
  features: string[] | null;
}

const ServicesManager = () => {
  const [services, setServices] = useState<Service[]>([]);
  const [loading, setLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingService, setEditingService] = useState<Service | null>(null);
  const [formData, setFormData] = useState({ 
    title: "", 
    description: "", 
    icon_name: "Code2",
    focus_text: "",
    features: ""
  });
  const { isAdmin } = useAuth();
  const { toast } = useToast();

  useEffect(() => {
    fetchServices();
  }, []);

  const fetchServices = async () => {
    const { data, error } = await supabase
      .from("services")
      .select("*")
      .order("created_at", { ascending: true });

    if (!error && data) {
      setServices(data);
    }
    setLoading(false);
  };

  const openEditDialog = (service: Service) => {
    setEditingService(service);
    setFormData({
      title: service.title,
      description: service.description || "",
      icon_name: service.icon_name,
      focus_text: service.focus_text || "",
      features: (service.features || []).join("\n"),
    });
    setDialogOpen(true);
  };

  const handleSave = async () => {
    if (!isAdmin || !editingService) {
      toast({ title: "Access Denied", variant: "destructive" });
      return;
    }

    const featuresArray = formData.features
      .split("\n")
      .map((f) => f.trim())
      .filter((f) => f.length > 0);

    try {
      const { error } = await supabase
        .from("services")
        .update({
          title: formData.title,
          description: formData.description || null,
          icon_name: formData.icon_name,
          focus_text: formData.focus_text || null,
          features: featuresArray,
        })
        .eq("id", editingService.id);

      if (error) throw error;

      toast({ title: "Service Updated" });
      setDialogOpen(false);
      fetchServices();
    } catch (error: any) {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    }
  };

  const getIconComponent = (iconName: string) => {
    const found = iconOptions.find((opt) => opt.value === iconName);
    return found ? found.icon : Code2;
  };

  return (
    <div className="p-8">
      <div className="mb-8">
        <h1 className="font-heading text-3xl font-bold text-foreground">Services</h1>
        <p className="text-muted-foreground mt-1">Update your service offerings</p>
      </div>

      {loading ? (
        <p className="text-muted-foreground">Loading...</p>
      ) : services.length === 0 ? (
        <div className="text-center py-12 text-muted-foreground">
          No services found. Seed initial data from the Dashboard.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {services.map((service) => {
            const Icon = getIconComponent(service.icon_name);
            return (
              <div
                key={service.id}
                className="p-6 rounded-xl bg-card border border-border relative group"
              >
                <div className="flex items-start gap-4">
                  <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center">
                    <Icon className="w-6 h-6 text-primary" />
                  </div>
                  <div className="flex-1">
                    <h3 className="font-heading text-lg font-semibold text-foreground">
                      {service.title}
                    </h3>
                    <p className="text-sm text-muted-foreground mt-1 line-clamp-2">
                      {service.focus_text || service.description || "No description"}
                    </p>
                    {service.features && service.features.length > 0 && (
                      <p className="text-xs text-primary/70 mt-2">
                        {service.features.length} features
                      </p>
                    )}
                  </div>
                  <Button
                    size="icon"
                    variant="ghost"
                    onClick={() => openEditDialog(service)}
                    disabled={!isAdmin}
                    className="opacity-0 group-hover:opacity-100 transition-opacity"
                  >
                    <Pencil className="w-4 h-4" />
                  </Button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Edit Dialog */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Edit Service</DialogTitle>
          </DialogHeader>

          <div className="space-y-4 py-4">
            <div>
              <Label>Title</Label>
              <Input
                value={formData.title}
                onChange={(e) =>
                  setFormData({ ...formData, title: e.target.value })
                }
              />
            </div>

            <div>
              <Label>Description</Label>
              <Textarea
                value={formData.description}
                onChange={(e) =>
                  setFormData({ ...formData, description: e.target.value })
                }
                rows={3}
              />
            </div>

            <div>
              <Label>Focus Text</Label>
              <Input
                value={formData.focus_text}
                onChange={(e) =>
                  setFormData({ ...formData, focus_text: e.target.value })
                }
                placeholder="Short tagline for the service"
                className="mt-2"
              />
            </div>

            <div>
              <Label>Features (one per line)</Label>
              <Textarea
                value={formData.features}
                onChange={(e) =>
                  setFormData({ ...formData, features: e.target.value })
                }
                rows={6}
                placeholder="Custom React.js Development&#10;Enterprise CMS&#10;E-Commerce Integration"
                className="mt-2 font-mono text-sm"
              />
            </div>

            <div>
              <Label>Icon</Label>
              <Select
                value={formData.icon_name}
                onValueChange={(value) =>
                  setFormData({ ...formData, icon_name: value })
                }
              >
                <SelectTrigger className="mt-2">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {iconOptions.map((opt) => (
                    <SelectItem key={opt.value} value={opt.value}>
                      <div className="flex items-center gap-2">
                        <opt.icon className="w-4 h-4" />
                        {opt.value}
                      </div>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => setDialogOpen(false)}>
              <X className="w-4 h-4 mr-2" />
              Cancel
            </Button>
            <Button onClick={handleSave}>
              <Save className="w-4 h-4 mr-2" />
              Save
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default ServicesManager;
