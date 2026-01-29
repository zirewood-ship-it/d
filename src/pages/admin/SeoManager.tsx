import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { Globe, Settings, FileText, Sparkles, AlertCircle } from "lucide-react";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import GlobalSeoSettings from "@/components/admin/GlobalSeoSettings";
import TechnicalSeoSettings from "@/components/admin/TechnicalSeoSettings";
import PageSeoTable from "@/components/admin/PageSeoTable";
import SeoResearchPanel from "@/components/admin/SeoResearchPanel";

const SeoManager = () => {
  const { isAdmin, loading } = useAuth();
  const { toast } = useToast();

  const handleAddToQueue = async (keyword: string) => {
    try {
      const { error } = await supabase.from("topic_queue").insert({ keyword, status: "pending" });
      if (error) throw error;
      toast({ title: "Added to Queue", description: `"${keyword}" added to topic queue` });
    } catch (err: unknown) {
      const errorMessage = err instanceof Error ? err.message : "Failed to add to queue";
      toast({ title: "Error", description: errorMessage, variant: "destructive" });
    }
  };

  const handleCopyKeywords = (keywords: string[]) => {
    navigator.clipboard.writeText(keywords.join(", "));
    toast({ title: "Copied", description: `${keywords.length} keywords copied to clipboard` });
  };

  if (!isAdmin && !loading) {
    return (
      <div className="p-8 flex justify-center">
        <Alert variant="destructive" className="max-w-md">
          <AlertCircle className="h-4 w-4" />
          <AlertDescription>Admin access required.</AlertDescription>
        </Alert>
      </div>
    );
  }

  return (
    <div className="p-6 max-w-[1600px] mx-auto">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold tracking-tight flex items-center gap-2">
          <Globe className="h-8 w-8 text-primary" /> SEO Control Center
        </h1>
        <p className="text-muted-foreground mt-1">
          Complete SEO management: global settings, per-page optimization, and AI research
        </p>
      </div>

      {/* Main Tabs */}
      <Tabs defaultValue="global" className="space-y-6">
        <TabsList className="grid w-full grid-cols-4 lg:w-auto lg:inline-grid">
          <TabsTrigger value="global" className="gap-2">
            <Settings className="h-4 w-4" />
            <span className="hidden sm:inline">Global Settings</span>
            <span className="sm:hidden">Global</span>
          </TabsTrigger>
          <TabsTrigger value="pages" className="gap-2">
            <FileText className="h-4 w-4" />
            <span className="hidden sm:inline">Page SEO</span>
            <span className="sm:hidden">Pages</span>
          </TabsTrigger>
          <TabsTrigger value="technical" className="gap-2">
            <Globe className="h-4 w-4" />
            <span className="hidden sm:inline">Technical</span>
            <span className="sm:hidden">Tech</span>
          </TabsTrigger>
          <TabsTrigger value="research" className="gap-2">
            <Sparkles className="h-4 w-4" />
            <span className="hidden sm:inline">AI Research</span>
            <span className="sm:hidden">AI</span>
          </TabsTrigger>
        </TabsList>

        {/* Global Settings Tab */}
        <TabsContent value="global" className="space-y-6">
          <GlobalSeoSettings />
        </TabsContent>

        {/* Page SEO Tab */}
        <TabsContent value="pages" className="space-y-6">
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-xl font-semibold">Per-Page SEO Settings</h2>
                <p className="text-sm text-muted-foreground">
                  Customize meta tags for individual pages
                </p>
              </div>
            </div>
            <PageSeoTable />
          </div>
        </TabsContent>

        {/* Technical SEO Tab */}
        <TabsContent value="technical" className="space-y-6">
          <TechnicalSeoSettings />
        </TabsContent>

        {/* AI Research Tab */}
        <TabsContent value="research" className="space-y-6">
          <div className="grid lg:grid-cols-2 gap-6">
            <SeoResearchPanel 
              onAddToQueue={handleAddToQueue} 
              onCopyKeywords={handleCopyKeywords} 
            />
            <div className="space-y-4">
              <div className="p-6 border rounded-xl bg-gradient-to-br from-primary/5 to-primary/10">
                <h3 className="font-semibold text-lg mb-2">How to Use AI Research</h3>
                <ul className="text-sm text-muted-foreground space-y-2">
                  <li className="flex gap-2">
                    <span className="text-primary font-bold">1.</span>
                    <span>Enter your industry or niche to get trending topic ideas</span>
                  </li>
                  <li className="flex gap-2">
                    <span className="text-primary font-bold">2.</span>
                    <span>Use seed keywords to discover long-tail opportunities</span>
                  </li>
                  <li className="flex gap-2">
                    <span className="text-primary font-bold">3.</span>
                    <span>Click + to add topics directly to your blog queue</span>
                  </li>
                  <li className="flex gap-2">
                    <span className="text-primary font-bold">4.</span>
                    <span>Copy keywords to use in your page SEO settings</span>
                  </li>
                </ul>
              </div>
              <div className="p-6 border rounded-xl bg-muted/30">
                <h3 className="font-semibold text-lg mb-2">SEO Best Practices</h3>
                <ul className="text-sm text-muted-foreground space-y-2">
                  <li>✅ Title tags: 50-60 characters</li>
                  <li>✅ Meta descriptions: 150-160 characters</li>
                  <li>✅ Include primary keyword in title</li>
                  <li>✅ Use 3-5 relevant keywords per page</li>
                  <li>✅ Add OG images (1200x630px)</li>
                  <li>✅ Use descriptive, keyword-rich URLs</li>
                </ul>
              </div>
            </div>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default SeoManager;
