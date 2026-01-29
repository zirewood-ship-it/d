import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Switch } from "@/components/ui/switch";
import { useToast } from "@/hooks/use-toast";
import { Loader2, Save, Code, FileText, Bot } from "lucide-react";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

interface TechnicalSettings {
  robots_default: string;
  sitemap_auto_generate: string;
  canonical_trailing_slash: string;
  structured_data_enabled: string;
  breadcrumbs_enabled: string;
  hreflang_enabled: string;
  default_language: string;
  pagination_rel_tags: string;
}

const DEFAULT_TECHNICAL: TechnicalSettings = {
  robots_default: "index, follow",
  sitemap_auto_generate: "true",
  canonical_trailing_slash: "false",
  structured_data_enabled: "true",
  breadcrumbs_enabled: "true",
  hreflang_enabled: "false",
  default_language: "en",
  pagination_rel_tags: "true",
};

const TechnicalSeoSettings = () => {
  const [settings, setSettings] = useState<TechnicalSettings>(DEFAULT_TECHNICAL);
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
        const loadedSettings: Partial<TechnicalSettings> = {};
        data.forEach((row) => {
          if (row.key in DEFAULT_TECHNICAL) {
            loadedSettings[row.key as keyof TechnicalSettings] = row.value || "";
          }
        });
        setSettings({ ...DEFAULT_TECHNICAL, ...loadedSettings });
      }
    } catch (err) {
      console.error("Error fetching technical settings:", err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSave = async () => {
    setIsSaving(true);
    try {
      const upsertPromises = Object.entries(settings).map(async ([key, value]) => {
        const { error } = await supabase
          .from("site_settings")
          .upsert({ key, value: value || null }, { onConflict: "key" });
        if (error) throw error;
      });

      await Promise.all(upsertPromises);
      toast({ title: "Success", description: "Technical SEO settings saved" });
    } catch (err: unknown) {
      const errorMessage = err instanceof Error ? err.message : "Failed to save settings";
      toast({ title: "Error", description: errorMessage, variant: "destructive" });
    } finally {
      setIsSaving(false);
    }
  };

  const handleChange = (key: keyof TechnicalSettings, value: string) => {
    setSettings((prev) => ({ ...prev, [key]: value }));
  };

  const handleToggle = (key: keyof TechnicalSettings) => {
    setSettings((prev) => ({
      ...prev,
      [key]: prev[key] === "true" ? "false" : "true",
    }));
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
      {/* Robots & Crawling */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Bot className="h-5 w-5 text-primary" />
            Robots & Crawling
          </CardTitle>
          <CardDescription>
            Control how search engines crawl and index your site
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label>Default Robots Meta Tag</Label>
            <Select
              value={settings.robots_default}
              onValueChange={(value) => handleChange("robots_default", value)}
            >
              <SelectTrigger>
                <SelectValue placeholder="Select default robots directive" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="index, follow">index, follow (Recommended)</SelectItem>
                <SelectItem value="index, nofollow">index, nofollow</SelectItem>
                <SelectItem value="noindex, follow">noindex, follow</SelectItem>
                <SelectItem value="noindex, nofollow">noindex, nofollow</SelectItem>
              </SelectContent>
            </Select>
            <p className="text-xs text-muted-foreground">
              Applied to pages without custom robots meta settings
            </p>
          </div>

          <div className="flex items-center justify-between p-4 bg-muted/30 rounded-lg">
            <div>
              <Label className="font-medium">Auto-generate Sitemap</Label>
              <p className="text-xs text-muted-foreground mt-1">
                Automatically generate sitemap.xml with all published content
              </p>
            </div>
            <Switch
              checked={settings.sitemap_auto_generate === "true"}
              onCheckedChange={() => handleToggle("sitemap_auto_generate")}
            />
          </div>
        </CardContent>
      </Card>

      {/* URL Structure */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <FileText className="h-5 w-5 text-primary" />
            URL Structure
          </CardTitle>
          <CardDescription>
            Configure canonical URLs and pagination
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between p-4 bg-muted/30 rounded-lg">
            <div>
              <Label className="font-medium">Trailing Slash in Canonical URLs</Label>
              <p className="text-xs text-muted-foreground mt-1">
                Add trailing slash to canonical URLs (e.g., /about/ vs /about)
              </p>
            </div>
            <Switch
              checked={settings.canonical_trailing_slash === "true"}
              onCheckedChange={() => handleToggle("canonical_trailing_slash")}
            />
          </div>

          <div className="flex items-center justify-between p-4 bg-muted/30 rounded-lg">
            <div>
              <Label className="font-medium">Pagination Rel Tags</Label>
              <p className="text-xs text-muted-foreground mt-1">
                Add rel="prev/next" links for paginated content
              </p>
            </div>
            <Switch
              checked={settings.pagination_rel_tags === "true"}
              onCheckedChange={() => handleToggle("pagination_rel_tags")}
            />
          </div>

          <div className="grid md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Default Language</Label>
              <Select
                value={settings.default_language}
                onValueChange={(value) => handleChange("default_language", value)}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="en">English (en)</SelectItem>
                  <SelectItem value="en-US">English US (en-US)</SelectItem>
                  <SelectItem value="en-GB">English UK (en-GB)</SelectItem>
                  <SelectItem value="es">Spanish (es)</SelectItem>
                  <SelectItem value="fr">French (fr)</SelectItem>
                  <SelectItem value="de">German (de)</SelectItem>
                  <SelectItem value="hi">Hindi (hi)</SelectItem>
                  <SelectItem value="zh">Chinese (zh)</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="flex items-center justify-between p-4 bg-muted/30 rounded-lg">
              <div>
                <Label className="font-medium">Hreflang Tags</Label>
                <p className="text-xs text-muted-foreground mt-1">
                  Enable for multilingual sites
                </p>
              </div>
              <Switch
                checked={settings.hreflang_enabled === "true"}
                onCheckedChange={() => handleToggle("hreflang_enabled")}
              />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Structured Data */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Code className="h-5 w-5 text-primary" />
            Structured Data (Schema.org)
          </CardTitle>
          <CardDescription>
            Enable rich snippets in search results
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between p-4 bg-muted/30 rounded-lg">
            <div>
              <Label className="font-medium">Organization Schema</Label>
              <p className="text-xs text-muted-foreground mt-1">
                Include organization JSON-LD on all pages
              </p>
            </div>
            <Switch
              checked={settings.structured_data_enabled === "true"}
              onCheckedChange={() => handleToggle("structured_data_enabled")}
            />
          </div>

          <div className="flex items-center justify-between p-4 bg-muted/30 rounded-lg">
            <div>
              <Label className="font-medium">Breadcrumb Schema</Label>
              <p className="text-xs text-muted-foreground mt-1">
                Add breadcrumb structured data for navigation paths
              </p>
            </div>
            <Switch
              checked={settings.breadcrumbs_enabled === "true"}
              onCheckedChange={() => handleToggle("breadcrumbs_enabled")}
            />
          </div>

          <div className="p-4 border rounded-lg bg-background">
            <h4 className="font-medium text-sm mb-2">Schema Types Automatically Generated:</h4>
            <ul className="text-xs text-muted-foreground space-y-1">
              <li>• <strong>Organization</strong> — Your business information</li>
              <li>• <strong>WebSite</strong> — Site-wide search action</li>
              <li>• <strong>Article</strong> — Blog posts with author and publish date</li>
              <li>• <strong>BreadcrumbList</strong> — Page navigation hierarchy</li>
              <li>• <strong>FAQPage</strong> — FAQ sections with Q&A pairs</li>
            </ul>
          </div>
        </CardContent>
      </Card>

      {/* Save Button */}
      <div className="flex justify-end">
        <Button onClick={handleSave} disabled={isSaving}>
          {isSaving ? (
            <Loader2 className="h-4 w-4 animate-spin mr-2" />
          ) : (
            <Save className="h-4 w-4 mr-2" />
          )}
          Save Technical Settings
        </Button>
      </div>
    </div>
  );
};

export default TechnicalSeoSettings;
