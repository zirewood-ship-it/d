import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { Pencil, Loader2, Globe, AlertCircle } from "lucide-react";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Alert, AlertDescription } from "@/components/ui/alert";
import SeoSuggestor from "@/components/admin/SeoSuggestor";
import SeoResearchPanel from "@/components/admin/SeoResearchPanel";
import { ImageUpload } from "@/components/ui/ImageUpload";

interface SeoSetting {
  id?: string;
  route: string;
  page_name: string;
  title: string;
  meta_description: string | null;
  keywords: string[] | null;
  og_image: string | null;
  og_image_alt: string | null;
  canonical?: string | null;
  author?: string | null;
  robots_meta?: string | null;
}

const SeoManager = () => {
  const [pages, setPages] = useState<SeoSetting[]>([]);
  const [loading, setLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingPage, setEditingPage] = useState<SeoSetting | null>(null);
  const [keywordsInput, setKeywordsInput] = useState("");
  const [isSaving, setIsSaving] = useState(false);
  const { isAdmin } = useAuth();
  const { toast } = useToast();

  useEffect(() => {
    fetchSeo();
  }, []);

  const fetchSeo = async () => {
    try {
      const { data, error } = await supabase
        .from("page_seo")
        .select("*")
        .order("route");

      if (error) throw error;
      if (data) setPages(data as SeoSetting[]);
    } catch (error: any) {
      console.error("SEO fetch error:", error);
      toast({ title: "Error loading SEO", description: error.message, variant: "destructive" });
    } finally {
      setLoading(false);
    }
  };

  const openEditDialog = (page: SeoSetting) => {
    setEditingPage(page);
    setKeywordsInput((page.keywords || []).join(", "));
    setDialogOpen(true);
  };

  const handleSave = async () => {
    if (!isAdmin || !editingPage) return;

    const keywordsArray = keywordsInput.split(",").map((k) => k.trim()).filter(Boolean);

    const payload = {
      title: editingPage.title,
      meta_description: editingPage.meta_description,
      og_image: editingPage.og_image,
      og_image_alt: editingPage.og_image_alt,
      keywords: keywordsArray.length > 0 ? keywordsArray : null,
      canonical: editingPage.canonical || null,
      author: editingPage.author || null,
      robots_meta: editingPage.robots_meta || null,
    };

    try {
      setIsSaving(true);
      const { error } = await supabase
        .from("page_seo")
        .update(payload)
        .eq("route", editingPage.route);

      if (error) throw error;

      toast({ title: "Success", description: "SEO settings updated", variant: "default" });
      setDialogOpen(false);
      fetchSeo();
    } catch (error: any) {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    } finally {
      setIsSaving(false);
    }
  };

  const getSeoScore = (page: SeoSetting): number => {
    let score = 0;
    if (page.title && page.title.length >= 30 && page.title.length <= 60) score += 25;
    if (page.meta_description && page.meta_description.length >= 50 && page.meta_description.length <= 160) score += 25;
    if (page.keywords && page.keywords.length >= 3) score += 25;
    if (page.og_image) score += 25;
    return score;
  };

  const getScoreColor = (score: number): string => {
    if (score === 100) return "text-green-600 bg-green-50 border-green-200";
    if (score >= 75) return "text-emerald-600 bg-emerald-50 border-emerald-200";
    if (score >= 50) return "text-amber-600 bg-amber-50 border-amber-200";
    return "text-destructive bg-red-50 border-red-200";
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

  const handleAddToQueue = async (keyword: string) => {
    try {
      const { error } = await supabase.from("topic_queue").insert({ keyword, status: "pending" });
      if (error) throw error;
      toast({ title: "Added to Queue", description: `"${keyword}" added to topic queue` });
    } catch (err: unknown) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to add to queue';
      toast({ title: "Error", description: errorMessage, variant: "destructive" });
    }
  };

  const handleCopyKeywords = (keywords: string[]) => {
    navigator.clipboard.writeText(keywords.join(", "));
    toast({ title: "Copied", description: `${keywords.length} keywords copied to clipboard` });
  };

  return (
    <div className="p-6 max-w-[1600px] mx-auto">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold tracking-tight flex items-center gap-2">
            <Globe className="h-8 w-8 text-primary" /> SEO Management
          </h1>
          <p className="text-muted-foreground mt-1">Manage per-page meta tags and social previews.</p>
        </div>
      </div>

      {/* AI Research Panel */}
      <div className="mb-8">
        <SeoResearchPanel 
          onAddToQueue={handleAddToQueue} 
          onCopyKeywords={handleCopyKeywords} 
        />
      </div>

      <div className="rounded-xl border border-border bg-card overflow-hidden shadow-sm">
        <Table>
          <TableHeader>
            <TableRow className="bg-muted/50">
              <TableHead>Page Route</TableHead>
              <TableHead>Meta Title</TableHead>
              <TableHead>Description</TableHead>
              <TableHead className="text-center">Score</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {loading ? (
              <TableRow>
                <TableCell colSpan={5} className="h-24 text-center"><Loader2 className="animate-spin mx-auto" /></TableCell>
              </TableRow>
            ) : pages.map((page) => (
              <TableRow key={page.route} className="group hover:bg-muted/5">
                <TableCell>
                  <div className="font-medium">{page.page_name}</div>
                  <div className="text-xs text-muted-foreground font-mono bg-muted px-1.5 py-0.5 rounded inline-block mt-1">{page.route}</div>
                </TableCell>
                <TableCell className="max-w-[200px] truncate text-sm">{page.title}</TableCell>
                <TableCell className="max-w-[300px] truncate text-sm text-muted-foreground">{page.meta_description}</TableCell>
                <TableCell className="text-center">
                  <span className={`px-2 py-0.5 rounded-full text-xs font-bold border ${getScoreColor(getSeoScore(page))}`}>{getSeoScore(page)}%</span>
                </TableCell>
                <TableCell className="text-right">
                  <Button variant="outline" size="sm" onClick={() => openEditDialog(page)} className="gap-2">
                    <Pencil className="w-3.5 h-3.5" /> Edit
                  </Button>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Edit SEO: {editingPage?.page_name}</DialogTitle>
          </DialogHeader>
          {editingPage && (
            <div className="space-y-6 py-4">
              <div className="grid gap-4 p-4 border rounded-lg bg-muted/20">
                <div className="space-y-2">
                  <Label>Page Title</Label>
                  <Input value={editingPage.title} onChange={(e) => setEditingPage({ ...editingPage, title: e.target.value })} />
                </div>
                <div className="space-y-2">
                  <Label>Meta Description</Label>
                  <Textarea rows={3} value={editingPage.meta_description || ""} onChange={(e) => setEditingPage({ ...editingPage, meta_description: e.target.value })} />
                  <SeoSuggestor 
                    title={editingPage.title} 
                    content={editingPage.meta_description || ""} 
                    onApply={(s) => {
                      setEditingPage({ ...editingPage, meta_description: s.metaDescription });
                      setKeywordsInput(s.keywords.join(", "));
                    }} 
                  />
                </div>
              </div>
              <div className="grid md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Keywords</Label>
                  <Input value={keywordsInput} onChange={(e) => setKeywordsInput(e.target.value)} />
                </div>
                <div className="space-y-2">
                  {/* ✅ Replaced Text Input with ImageUpload */}
                  <ImageUpload 
                    label="Social Share Image (OG Image)"
                    value={editingPage.og_image} 
                    onChange={(url) => setEditingPage({ ...editingPage, og_image: url })} 
                  />
                </div>
              </div>
            </div>
          )}
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => setDialogOpen(false)}>Cancel</Button>
            <Button onClick={handleSave} disabled={isSaving}>
              {isSaving ? <Loader2 className="w-4 h-4 animate-spin" /> : "Save Changes"}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default SeoManager;