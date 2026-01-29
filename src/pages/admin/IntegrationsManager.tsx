import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { Loader2, Key, Save, ShieldCheck, Globe, CreditCard, Mail } from "lucide-react";

// Matches the new table structure
interface Integration {
  id: string;
  provider: string; // 'openai', 'stripe', etc.
  api_key: string | null;
  publishable_key: string | null;
  is_active: boolean;
  settings: any; // JSONB field
  updated_at?: string;
}

// Configuration for icons and labels
const PROVIDER_CONFIG: Record<string, { icon: any; label: string; placeholder: string }> = {
  openai: { 
    icon: ShieldCheck, 
    label: "OpenAI (AI Features)", 
    placeholder: "sk-proj-..." 
  },
  stripe: { 
    icon: CreditCard, 
    label: "Stripe (Payments)", 
    placeholder: "sk_test_..." 
  },
  google_analytics: { 
    icon: Globe, 
    label: "Google Analytics 4", 
    placeholder: "G-XXXXXXXXXX" 
  },
  smtp: { 
    icon: Mail, 
    label: "SMTP / Email Service", 
    placeholder: "API Key / Password" 
  },
};

export default function IntegrationsManager() {
  const [integrations, setIntegrations] = useState<Integration[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState<string | null>(null);
  const { toast } = useToast();

  useEffect(() => {
    fetchIntegrations();
  }, []);

  const fetchIntegrations = async () => {
    try {
      // Cast response to bypass strict type checks if types.ts isn't fully updated yet
      const { data, error } = await (supabase
        .from("agency_integrations" as any) as any)
        .select("*")
        .order("provider");

      if (error) throw error;

      if (data) {
        setIntegrations(data as any as Integration[]);
      }
    } catch (error: any) {
      console.error("Error fetching integrations:", error);
      toast({ 
        title: "Error", 
        description: "Could not load integrations. Check if table 'agency_integrations' exists.", 
        variant: "destructive" 
      });
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async (integration: Integration) => {
    setSaving(integration.id);
    try {
      const { error } = await (supabase
        .from("agency_integrations" as any) as any)
        .update({
          api_key: integration.api_key,
          publishable_key: integration.publishable_key,
          is_active: integration.is_active,
          settings: integration.settings,
          updated_at: new Date().toISOString()
        })
        .eq("id", integration.id);

      if (error) throw error;
      
      toast({ 
        title: "Saved", 
        description: `${PROVIDER_CONFIG[integration.provider]?.label || integration.provider} updated.` 
      });
    } catch (error: any) {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    } finally {
      setSaving(null);
    }
  };

  // Helper to update local state while typing
  const updateLocalState = (id: string, field: keyof Integration, value: any) => {
    setIntegrations(prev => prev.map(item => 
      item.id === id ? { ...item, [field]: value } : item
    ));
  };

  if (loading) {
    return (
      <div className="p-10 flex justify-center h-[50vh] items-center">
        <Loader2 className="animate-spin w-8 h-8 text-primary" />
      </div>
    );
  }

  return (
    <div className="p-8 max-w-6xl mx-auto space-y-8">
      <div>
        <h1 className="text-3xl font-bold tracking-tight flex items-center gap-2">
          <Key className="h-8 w-8 text-primary" /> Integrations
        </h1>
        <p className="text-muted-foreground">Manage API keys and connections for third-party services.</p>
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        {integrations.map((item) => {
          const config = PROVIDER_CONFIG[item.provider] || { 
            icon: Key, 
            label: item.provider, 
            placeholder: "API Key" 
          };
          const Icon = config.icon;

          return (
            <Card key={item.id} className={`transition-all ${item.is_active ? "border-primary/40 bg-primary/5 shadow-sm" : "opacity-90"}`}>
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <div className="flex items-center gap-3">
                  <div className={`p-2 rounded-lg border ${item.is_active ? "bg-background text-primary" : "bg-muted text-muted-foreground"}`}>
                    <Icon className="h-5 w-5" />
                  </div>
                  <div className="space-y-1">
                    <CardTitle className="text-base font-semibold">{config.label}</CardTitle>
                    <CardDescription className="flex items-center gap-2 text-xs">
                      {item.provider}
                    </CardDescription>
                  </div>
                </div>
                <Switch 
                  checked={item.is_active}
                  onCheckedChange={(val) => updateLocalState(item.id, "is_active", val)}
                />
              </CardHeader>
              
              <CardContent className="space-y-4 pt-4">
                {/* Main API Key Field */}
                <div className="space-y-2">
                  <label className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
                    {item.provider === "google_analytics" ? "Measurement ID" : "Secret API Key"}
                  </label>
                  <div className="relative">
                    <Input 
                      type="password"
                      value={item.api_key || ""}
                      onChange={(e) => updateLocalState(item.id, "api_key", e.target.value)}
                      placeholder={config.placeholder}
                      className="font-mono text-sm pr-10"
                    />
                  </div>
                </div>

                {/* Stripe-Specific Field: Publishable Key */}
                {item.provider === "stripe" && (
                  <div className="space-y-2">
                    <label className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
                      Publishable Key
                    </label>
                    <Input 
                      value={item.publishable_key || ""}
                      onChange={(e) => updateLocalState(item.id, "publishable_key", e.target.value)}
                      placeholder="pk_test_..."
                      className="font-mono text-sm"
                    />
                  </div>
                )}

                <div className="flex justify-between items-center pt-2">
                  <div className="text-xs text-muted-foreground">
                    {item.is_active ? (
                      <Badge variant="outline" className="text-green-600 bg-green-50 border-green-200">Active</Badge>
                    ) : (
                      <Badge variant="outline">Inactive</Badge>
                    )}
                  </div>
                  <Button 
                    onClick={() => handleSave(item)} 
                    disabled={saving === item.id}
                    size="sm"
                    variant={item.is_active ? "default" : "secondary"}
                  >
                    {saving === item.id ? <Loader2 className="h-3 w-3 animate-spin mr-2" /> : <Save className="h-3 w-3 mr-2" />}
                    Save
                  </Button>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {integrations.length === 0 && (
        <div className="text-center py-12 border rounded-lg border-dashed bg-muted/10">
          <p className="text-muted-foreground">No integrations found in database.</p>
          <p className="text-xs text-muted-foreground mt-1">Run the SQL seed script to populate providers.</p>
        </div>
      )}
    </div>
  );
}