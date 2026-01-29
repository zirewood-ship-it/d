import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { Plus, Edit2, Globe, Zap, Save, Loader2, Trash2, LayoutTemplate, Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Label } from "@/components/ui/label";

// Types
interface SiteScript {
  id: string;
  name: string;
  script_code: string;
  placement: "head" | "body_start" | "body_end";
  is_active: boolean;
}

export default function ScriptsManager() {
  // State
  const [settings, setSettings] = useState<Record<string, string>>({});
  const [customScripts, setCustomScripts] = useState<SiteScript[]>([]);
  const [loading, setLoading] = useState(true);
  const [indexing, setIndexing] = useState(false);
  const [targetUrl, setTargetUrl] = useState("");
  
  // Modal State
  const [scriptDialogOpen, setScriptDialogOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  
  // Form State
  const [formData, setFormData] = useState<{
    name: string;
    script_code: string;
    placement: "head" | "body_start" | "body_end"; // <--- Explicitly allow all options
    is_active: boolean;
  }>({
    name: "",
    script_code: "",
    placement: "head",
    is_active: true,
  });

  const { toast } = useToast();

  // --- Initial Fetch ---
  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setLoading(true);
    const [settingsRes, scriptsRes] = await Promise.all([
      (supabase.from("site_settings" as any) as any).select("*"),
      (supabase.from("site_scripts" as any) as any).select("*").order("created_at", { ascending: false })
    ]);

    if (settingsRes.data) {
      // Convert array to object for easier access { "site_title": "My Site", ... }
      const settingsMap = (settingsRes.data as any[]).reduce((acc: Record<string, string>, curr: any) => {
        acc[curr.key] = curr.value;
        return acc;
      }, {} as Record<string, string>);
      setSettings(settingsMap);
    }

    if (scriptsRes.data) {
      setCustomScripts(scriptsRes.data as any);
    }
    setLoading(false);
  };

  // --- Actions ---

  const handleSaveSetting = async (key: string, value: string) => {
    // Optimistic Update
    setSettings(prev => ({ ...prev, [key]: value }));

    const { error } = await (supabase.from("site_settings" as any) as any).upsert({ key, value }, { onConflict: 'key' });
    
    if (error) {
      toast({ title: "Error Saving", description: error.message, variant: "destructive" });
    } else {
      toast({ title: "Saved", description: `${key.replace(/_/g, ' ')} updated.` });
    }
  };

  const handleSaveScript = async () => {
    if (!formData.name || !formData.script_code) {
      toast({ title: "Missing Fields", description: "Name and Code are required.", variant: "destructive" });
      return;
    }

    let error;
    if (editingId) {
      const { error: err } = await (supabase.from("site_scripts" as any) as any).update(formData).eq("id", editingId);
      error = err;
    } else {
      const { error: err } = await (supabase.from("site_scripts" as any) as any).insert([formData]);
      error = err;
    }

    if (error) {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    } else {
      toast({ title: "Success", description: "Script saved successfully." });
      setScriptDialogOpen(false);
      fetchData();
    }
  };

  const handleDeleteScript = async () => {
    if (!deleteId) return;
    
    const { error } = await (supabase.from("site_scripts" as any) as any).delete().eq("id", deleteId);
    
    if (error) {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    } else {
      toast({ title: "Deleted", description: "Script removed permanently." });
      setCustomScripts(prev => prev.filter(s => s.id !== deleteId));
    }
    setDeleteDialogOpen(false);
    setDeleteId(null);
  };

  const handleToggleScript = async (id: string, currentStatus: boolean) => {
    const { error } = await (supabase.from("site_scripts" as any) as any).update({ is_active: !currentStatus }).eq("id", id);
    if (!error) {
      setCustomScripts(prev => prev.map(s => s.id === id ? { ...s, is_active: !currentStatus } : s));
    }
  };

  const handleAutoIndex = async () => {
    if (!targetUrl) return;
    setIndexing(true);
    try {
      // Must match the exact Function Name in Supabase
      const { data, error } = await supabase.functions.invoke('google-indexing', {
        body: { url: targetUrl }
      });
      if (error) throw error;
      if (data && data.error) throw new Error(data.error);

      toast({ 
        title: "Indexing Requested", 
        description: "Google bot has been notified.",
        className: "bg-green-600 text-white"
      });
      setTargetUrl("");
    } catch (err: any) {
      console.error(err);
      toast({ title: "Failed", description: err.message || "Indexing error", variant: "destructive" });
    } finally {
      setIndexing(false);
    }
  };

  if (loading) return <div className="h-screen flex items-center justify-center"><Loader2 className="h-8 w-8 animate-spin text-primary"/></div>;

  return (
    <div className="p-6 md:p-8 space-y-8 max-w-7xl mx-auto pb-20">
      
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold flex items-center gap-2">
            <LayoutTemplate className="text-primary h-8 w-8"/> 
            Site Configuration
          </h1>
          <p className="text-muted-foreground mt-1">Manage SEO, AdSense, Analytics, and Indexing from one place.</p>
        </div>
        <Button onClick={handleAutoIndex} disabled={indexing} className="bg-orange-600 hover:bg-orange-700 text-white shadow-lg">
           {indexing ? <Loader2 className="animate-spin mr-2 h-4 w-4"/> : <Zap className="w-4 h-4 mr-2"/>}
           Instant Index
        </Button>
      </div>

      <Tabs defaultValue="seo" className="w-full space-y-6">
        <TabsList className="grid w-full grid-cols-3 max-w-md bg-muted/50">
          <TabsTrigger value="seo">SEO & Meta</TabsTrigger>
          <TabsTrigger value="scripts">Scripts & Ads</TabsTrigger>
          <TabsTrigger value="indexing">Indexing</TabsTrigger>
        </TabsList>

        {/* --- TAB 1: SEO SETTINGS --- */}
        <TabsContent value="seo" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2"><Search className="h-5 w-5 text-blue-500"/> Global SEO Settings</CardTitle>
              <CardDescription>These settings appear in Google Search results and social media shares.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid gap-4">
                <div className="space-y-2">
                  <Label>Site Title (Default)</Label>
                  <div className="flex gap-2">
                    <Input 
                      value={settings["site_title"] || ""} 
                      onChange={e => setSettings({...settings, "site_title": e.target.value})}
                      placeholder="e.g. Codaptive | Enterprise Solutions"
                    />
                    <Button variant="outline" size="icon" onClick={() => handleSaveSetting("site_title", settings["site_title"])}>
                      <Save className="h-4 w-4"/>
                    </Button>
                  </div>
                </div>

                <div className="space-y-2">
                  <Label>Meta Description</Label>
                  <div className="flex gap-2">
                    <Textarea 
                      value={settings["site_description"] || ""} 
                      onChange={e => setSettings({...settings, "site_description": e.target.value})}
                      placeholder="Brief summary of your website for search engines..."
                      rows={3}
                    />
                    <Button variant="outline" size="icon" className="h-auto" onClick={() => handleSaveSetting("site_description", settings["site_description"])}>
                      <Save className="h-4 w-4"/>
                    </Button>
                  </div>
                </div>

                <div className="space-y-2">
                  <Label>Keywords (Comma separated)</Label>
                  <div className="flex gap-2">
                    <Input 
                      value={settings["site_keywords"] || ""} 
                      onChange={e => setSettings({...settings, "site_keywords": e.target.value})}
                      placeholder="react, typescript, enterprise, software"
                    />
                    <Button variant="outline" size="icon" onClick={() => handleSaveSetting("site_keywords", settings["site_keywords"])}>
                      <Save className="h-4 w-4"/>
                    </Button>
                  </div>
                </div>

                <div className="space-y-2">
                  <Label>Social Share Image URL (OG Image)</Label>
                  <div className="flex gap-2">
                    <Input 
                      value={settings["og_image"] || ""} 
                      onChange={e => setSettings({...settings, "og_image": e.target.value})}
                      placeholder="https://codaptive.online/images/share-banner.png"
                    />
                    <Button variant="outline" size="icon" onClick={() => handleSaveSetting("og_image", settings["og_image"])}>
                      <Save className="h-4 w-4"/>
                    </Button>
                  </div>
                  <p className="text-xs text-muted-foreground">Recommended size: 1200x630 pixels.</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>


        {/* --- TAB 2: SCRIPTS & ADS --- */}
        <TabsContent value="scripts" className="space-y-6">
          <div className="grid md:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Core Integrations</CardTitle>
                <CardDescription>Essential IDs for Google services.</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label>Google Analytics ID (GA4)</Label>
                  <div className="flex gap-2">
                    <Input 
                      value={settings["google_analytics_id"] || ""} 
                      onChange={e => setSettings({...settings, "google_analytics_id": e.target.value})}
                      placeholder="G-XXXXXXXXXX"
                    />
                    <Button size="icon" variant="ghost" onClick={() => handleSaveSetting("google_analytics_id", settings["google_analytics_id"])}>
                      <Save className="h-4 w-4"/>
                    </Button>
                  </div>
                </div>
                <div className="space-y-2">
                  <Label>AdSense Publisher ID</Label>
                  <div className="flex gap-2">
                    <Input 
                      value={settings["adsense_id"] || ""} 
                      onChange={e => setSettings({...settings, "adsense_id": e.target.value})}
                      placeholder="ca-pub-XXXXXXXXXXXXXXXX"
                    />
                    <Button size="icon" variant="ghost" onClick={() => handleSaveSetting("adsense_id", settings["adsense_id"])}>
                      <Save className="h-4 w-4"/>
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="bg-blue-50/50 dark:bg-blue-900/20 border-blue-100 dark:border-blue-800">
               <CardHeader>
                 <CardTitle className="text-blue-700 dark:text-blue-300">How to add Ads?</CardTitle>
               </CardHeader>
               <CardContent className="text-sm text-muted-foreground space-y-2">
                 <p>For the best result (and NO empty boxes), use <strong>Auto Ads</strong>:</p>
                 <ol className="list-decimal list-inside space-y-1 ml-1">
                   <li>Get your "Auto Ads" code snippet from Google AdSense.</li>
                   <li>Click <strong>Add Script</strong> below.</li>
                   <li>Paste the code and select <strong>Head</strong>.</li>
                 </ol>
                 <p className="mt-2 text-xs">Google will automatically find the best places to show ads without breaking your layout.</p>
               </CardContent>
            </Card>
          </div>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <div>
                <CardTitle>Custom Scripts & Snippets</CardTitle>
                <CardDescription>Inject Ads, Pixels, Chat widgets, or Custom CSS/JS.</CardDescription>
              </div>
              <Dialog open={scriptDialogOpen} onOpenChange={setScriptDialogOpen}>
                <DialogTrigger asChild>
                  <Button onClick={() => { 
                    setEditingId(null); 
                    setFormData({ name: "", script_code: "", placement: "head", is_active: true }); 
                  }}>
                    <Plus className="h-4 w-4 mr-2" /> Add Script
                  </Button>
                </DialogTrigger>
                <DialogContent className="max-w-2xl">
                   <DialogHeader>
                     <DialogTitle>{editingId ? "Edit Script" : "New Script"}</DialogTitle>
                     <DialogDescription>Paste the raw code provided by the 3rd party service.</DialogDescription>
                   </DialogHeader>
                   <div className="space-y-4 py-4">
                      <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                          <Label>Script Name</Label>
                          <Input 
                            placeholder="e.g. Facebook Pixel" 
                            value={formData.name} 
                            onChange={e => setFormData({...formData, name: e.target.value})} 
                          />
                        </div>
                        <div className="space-y-2">
                          <Label>Placement</Label>
                          <Select value={formData.placement} onValueChange={v => setFormData({...formData, placement: v as any})}>
                            <SelectTrigger><SelectValue placeholder="Select location"/></SelectTrigger>
                            <SelectContent>
                              <SelectItem value="head">Header (&lt;head&gt;)</SelectItem>
                              <SelectItem value="body_start">Body Start (&lt;body&gt;)</SelectItem>
                              <SelectItem value="body_end">Body End (&lt;/body&gt;)</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>
                      </div>
                      <div className="space-y-2">
                        <Label>Code Snippet</Label>
                        <Textarea 
                          rows={10} 
                          className="font-mono text-xs bg-slate-950 text-slate-50 border-slate-800"
                          placeholder="<script>...</script>" 
                          value={formData.script_code} 
                          onChange={e => setFormData({...formData, script_code: e.target.value})} 
                        />
                      </div>
                      <Button className="w-full" onClick={handleSaveScript}>
                        {editingId ? "Update Script" : "Save Script"}
                      </Button>
                   </div>
                </DialogContent>
              </Dialog>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Name</TableHead>
                    <TableHead>Location</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {customScripts.length === 0 && (
                    <TableRow>
                      <TableCell colSpan={4} className="text-center h-24 text-muted-foreground">
                        No custom scripts added yet.
                      </TableCell>
                    </TableRow>
                  )}
                  {customScripts.map(script => (
                    <TableRow key={script.id}>
                      <TableCell className="font-medium">{script.name}</TableCell>
                      <TableCell><Badge variant="outline" className="uppercase text-[10px]">{script.placement.replace('_', ' ')}</Badge></TableCell>
                      <TableCell>
                        <Switch 
                          checked={script.is_active} 
                          onCheckedChange={() => handleToggleScript(script.id, script.is_active)}
                        />
                      </TableCell>
                      <TableCell className="text-right space-x-2">
                        <Button 
                          variant="ghost" 
                          size="icon" 
                          onClick={() => { setEditingId(script.id); setFormData(script); setScriptDialogOpen(true); }}
                        >
                          <Edit2 className="h-4 w-4 text-blue-500"/>
                        </Button>
                        <Button 
                          variant="ghost" 
                          size="icon" 
                          onClick={() => { setDeleteId(script.id); setDeleteDialogOpen(true); }}
                        >
                          <Trash2 className="h-4 w-4 text-red-500"/>
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        {/* --- TAB 3: INDEXING --- */}
        <TabsContent value="indexing">
          <Card className="border-orange-200 dark:border-orange-900 bg-orange-50/30 dark:bg-orange-950/10">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Globe className="text-orange-500"/> Instant Google Indexing
              </CardTitle>
              <CardDescription>
                Force Google to crawl specific pages immediately using the Indexing API.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex gap-3">
                <Input 
                  placeholder="https://codaptive.online/blog/new-article-slug" 
                  value={targetUrl}
                  onChange={e => setTargetUrl(e.target.value)}
                  className="bg-background"
                />
                <Button onClick={handleAutoIndex} disabled={indexing} className="bg-orange-600 hover:bg-orange-700 min-w-[140px]">
                   {indexing ? <Loader2 className="animate-spin mr-2"/> : <Zap className="w-4 h-4 mr-2"/>}
                   Index Now
                </Button>
              </div>
              <div className="text-xs text-muted-foreground grid gap-1">
                <p>• Requires the Service Account to be an 'Owner' in Google Search Console.</p>
                <p>• Use this only for new or updated pages (Quota: 200/day).</p>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

      </Tabs>

      {/* Delete Confirmation Dialog */}
      <Dialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete Script?</DialogTitle>
            <DialogDescription>
              This will permanently remove this script from your website. This action cannot be undone.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDeleteDialogOpen(false)}>Cancel</Button>
            <Button variant="destructive" onClick={handleDeleteScript}>Delete</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}