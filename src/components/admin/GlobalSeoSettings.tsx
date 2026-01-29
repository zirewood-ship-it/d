import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { ImageUpload } from "@/components/ui/ImageUpload";
import { useToast } from "@/hooks/use-toast";
import { Loader2, Globe2, Save, RefreshCw } from "lucide-react";
import { Badge } from "@/components/ui/badge";

interface GlobalSettings {
  site_name: string;
  default_title_suffix: string;
  default_meta_description: string;
  default_keywords: string;
  default_og_image: string;
  twitter_handle: string;
  google_search_console_id: string;
  organization_name: string;
  organization_logo: string;
  organization_phone: string;
  organization_email: string;
  organization_address: string;
  social_facebook: string;
  social_twitter: string;
  social_linkedin: string;
  social_instagram: string;
}

const DEFAULT_SETTINGS: GlobalSettings = {
  site_name: "Codaptive Solutions",
  default_title_suffix: "| Codaptive Solutions",
  default_meta_description: "We build high-performance React systems, AI Agents, and 3D web experiences for ambitious brands.",
  default_keywords: "web development, react, ai, digital agency",
  default_og_image: "",
  twitter_handle: "@codaptive",
  google_search_console_id: "",
  organization_name: "Codaptive Solutions",
  organization_logo: "",
  organization_phone: "",
  organization_email: "",
  organization_address: "",
  social_facebook: "",
  social_twitter: "",
  social_linkedin: "",
  social_instagram: "",
};

const GlobalSeoSettings = () => {
  const [settings, setSettings] = useState<GlobalSettings>(DEFAULT_SETTINGS);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    fetchSettings();
  }, []);

  const fetchSettings = async () => {
    try {
      const { data, error } = await supabase.from("site_settings").select("*");
      if (error) throw error;

      if (data && data.length > 0) {
        const loadedSettings: Partial<GlobalSettings> = {};
        data.forEach((row) => {
          if (row.key in DEFAULT_SETTINGS) {
            loadedSettings[row.key as keyof GlobalSettings] = row.value || "";
          }
        });
        setSettings({ ...DEFAULT_SETTINGS, ...loadedSettings });
      }
    } catch (err) {
      console.error("Error fetching settings:", err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSave = async () => {
    setIsSaving(true);
    try {
      // Upsert all settings
      const upsertPromises = Object.entries(settings).map(async ([key, value]) => {
        const { error } = await supabase
          .from("site_settings")
          .upsert({ key, value: value || null }, { onConflict: "key" });
        if (error) throw error;
      });

      await Promise.all(upsertPromises);
      toast({ title: "Success", description: "Global SEO settings saved" });
    } catch (err: unknown) {
      const errorMessage = err instanceof Error ? err.message : "Failed to save settings";
      toast({ title: "Error", description: errorMessage, variant: "destructive" });
    } finally {
      setIsSaving(false);
    }
  };

  const handleChange = (key: keyof GlobalSettings, value: string) => {
    setSettings((prev) => ({ ...prev, [key]: value }));
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Site Identity */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Globe2 className="h-5 w-5 text-primary" />
            Site Identity & Defaults
          </CardTitle>
          <CardDescription>
            Default meta tags applied across all pages unless overridden
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="grid md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Site Name</Label>
              <Input
                value={settings.site_name}
                onChange={(e) => handleChange("site_name", e.target.value)}
                placeholder="Your Site Name"
              />
            </div>
            <div className="space-y-2">
              <Label>Title Suffix</Label>
              <Input
                value={settings.default_title_suffix}
                onChange={(e) => handleChange("default_title_suffix", e.target.value)}
                placeholder="| Your Brand"
              />
              <p className="text-xs text-muted-foreground">
                Appended to page titles (e.g., "About Us | Your Brand")
              </p>
            </div>
          </div>

          <div className="space-y-2">
            <Label>Default Meta Description</Label>
            <Textarea
              value={settings.default_meta_description}
              onChange={(e) => handleChange("default_meta_description", e.target.value)}
              placeholder="A compelling description of your website..."
              rows={3}
            />
            <div className="flex justify-between text-xs">
              <span className="text-muted-foreground">Used when pages don't have a custom description</span>
              <span className={settings.default_meta_description.length > 160 ? "text-destructive" : "text-muted-foreground"}>
                {settings.default_meta_description.length}/160
              </span>
            </div>
          </div>

          <div className="space-y-2">
            <Label>Default Keywords</Label>
            <Input
              value={settings.default_keywords}
              onChange={(e) => handleChange("default_keywords", e.target.value)}
              placeholder="keyword1, keyword2, keyword3"
            />
            <div className="flex flex-wrap gap-1 mt-2">
              {settings.default_keywords.split(",").filter(k => k.trim()).map((keyword, idx) => (
                <Badge key={idx} variant="secondary" className="text-xs">
                  {keyword.trim()}
                </Badge>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <ImageUpload
              label="Default Social Share Image (OG Image)"
              value={settings.default_og_image}
              onChange={(url) => handleChange("default_og_image", url || "")}
            />
            <p className="text-xs text-muted-foreground">
              Recommended size: 1200x630px for optimal display on social platforms
            </p>
          </div>
        </CardContent>
      </Card>

      {/* Social Profiles & Verification */}
      <Card>
        <CardHeader>
          <CardTitle>Social Profiles & Verification</CardTitle>
          <CardDescription>
            Used for schema.org data and social card metadata
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Twitter Handle</Label>
              <Input
                value={settings.twitter_handle}
                onChange={(e) => handleChange("twitter_handle", e.target.value)}
                placeholder="@yourhandle"
              />
            </div>
            <div className="space-y-2">
              <Label>Google Search Console ID</Label>
              <Input
                value={settings.google_search_console_id}
                onChange={(e) => handleChange("google_search_console_id", e.target.value)}
                placeholder="Verification string"
              />
            </div>
          </div>

          <Separator className="my-4" />

          <div className="grid md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Facebook URL</Label>
              <Input
                value={settings.social_facebook}
                onChange={(e) => handleChange("social_facebook", e.target.value)}
                placeholder="https://facebook.com/yourpage"
              />
            </div>
            <div className="space-y-2">
              <Label>Twitter/X URL</Label>
              <Input
                value={settings.social_twitter}
                onChange={(e) => handleChange("social_twitter", e.target.value)}
                placeholder="https://twitter.com/yourhandle"
              />
            </div>
            <div className="space-y-2">
              <Label>LinkedIn URL</Label>
              <Input
                value={settings.social_linkedin}
                onChange={(e) => handleChange("social_linkedin", e.target.value)}
                placeholder="https://linkedin.com/company/yourcompany"
              />
            </div>
            <div className="space-y-2">
              <Label>Instagram URL</Label>
              <Input
                value={settings.social_instagram}
                onChange={(e) => handleChange("social_instagram", e.target.value)}
                placeholder="https://instagram.com/yourhandle"
              />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Organization Schema */}
      <Card>
        <CardHeader>
          <CardTitle>Organization Schema (JSON-LD)</CardTitle>
          <CardDescription>
            Structured data for search engines to understand your business
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Organization Name</Label>
              <Input
                value={settings.organization_name}
                onChange={(e) => handleChange("organization_name", e.target.value)}
                placeholder="Your Company Name"
              />
            </div>
            <div className="space-y-2">
              <ImageUpload
                label="Organization Logo"
                value={settings.organization_logo}
                onChange={(url) => handleChange("organization_logo", url || "")}
              />
            </div>
          </div>

          <div className="grid md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Phone Number</Label>
              <Input
                value={settings.organization_phone}
                onChange={(e) => handleChange("organization_phone", e.target.value)}
                placeholder="+1 (555) 123-4567"
              />
            </div>
            <div className="space-y-2">
              <Label>Email Address</Label>
              <Input
                value={settings.organization_email}
                onChange={(e) => handleChange("organization_email", e.target.value)}
                placeholder="contact@example.com"
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label>Business Address</Label>
            <Textarea
              value={settings.organization_address}
              onChange={(e) => handleChange("organization_address", e.target.value)}
              placeholder="123 Main St, City, State, ZIP, Country"
              rows={2}
            />
          </div>
        </CardContent>
      </Card>

      {/* Save Button */}
      <div className="flex justify-end gap-2">
        <Button variant="outline" onClick={fetchSettings} disabled={isSaving}>
          <RefreshCw className="h-4 w-4 mr-2" />
          Reset
        </Button>
        <Button onClick={handleSave} disabled={isSaving}>
          {isSaving ? (
            <Loader2 className="h-4 w-4 animate-spin mr-2" />
          ) : (
            <Save className="h-4 w-4 mr-2" />
          )}
          Save All Settings
        </Button>
      </div>
    </div>
  );
};

export default GlobalSeoSettings;
