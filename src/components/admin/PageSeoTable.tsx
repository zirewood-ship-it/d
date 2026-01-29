import { useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { Pencil, Loader2, Check, X } from "lucide-react";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import SeoSuggestor from "@/components/admin/SeoSuggestor";
import { ImageUpload } from "@/components/ui/ImageUpload";
import { useQuery, useQueryClient } from "@tanstack/react-query";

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

const PageSeoTable = () => {
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingPage, setEditingPage] = useState<SeoSetting | null>(null);
  const [keywordsInput, setKeywordsInput] = useState("");
  const [isSaving, setIsSaving] = useState(false);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: pages = [], isLoading } = useQuery({
    queryKey: ["page-seo-all"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("page_seo")
        .select("*")
        .order("route");
      if (error) throw error;
      return data as SeoSetting[];
    },
  });

  const openEditDialog = (page: SeoSetting) => {
    setEditingPage(page);
    setKeywordsInput((page.keywords || []).join(", "));
    setDialogOpen(true);
  };

  const handleSave = async () => {
    if (!editingPage) return;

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

      toast({ title: "Success", description: "SEO settings updated" });
      setDialogOpen(false);
      queryClient.invalidateQueries({ queryKey: ["page-seo-all"] });
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : "Failed to update";
      toast({ title: "Error", description: errorMessage, variant: "destructive" });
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

  const getScoreIcon = (score: number) => {
    if (score >= 75) return <Check className="w-3 h-3" />;
    return <X className="w-3 h-3" />;
  };

  return (
    <>
      <div className="rounded-xl border border-border bg-card overflow-hidden shadow-sm">
        <Table>
          <TableHeader>
            <TableRow className="bg-muted/50">
              <TableHead>Page</TableHead>
              <TableHead>Meta Title</TableHead>
              <TableHead className="hidden md:table-cell">Description</TableHead>
              <TableHead className="text-center">Score</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading ? (
              <TableRow>
                <TableCell colSpan={5} className="h-24 text-center">
                  <Loader2 className="animate-spin mx-auto" />
                </TableCell>
              </TableRow>
            ) : pages.length === 0 ? (
              <TableRow>
                <TableCell colSpan={5} className="h-24 text-center text-muted-foreground">
                  No pages configured. Add page SEO entries to get started.
                </TableCell>
              </TableRow>
            ) : (
              pages.map((page) => (
                <TableRow key={page.route} className="group hover:bg-muted/5">
                  <TableCell>
                    <div className="font-medium">{page.page_name}</div>
                    <div className="text-xs text-muted-foreground font-mono bg-muted px-1.5 py-0.5 rounded inline-block mt-1">
                      {page.route}
                    </div>
                  </TableCell>
                  <TableCell className="max-w-[200px] truncate text-sm">{page.title}</TableCell>
                  <TableCell className="hidden md:table-cell max-w-[300px] truncate text-sm text-muted-foreground">
                    {page.meta_description}
                  </TableCell>
                  <TableCell className="text-center">
                    <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-bold border ${getScoreColor(getSeoScore(page))}`}>
                      {getScoreIcon(getSeoScore(page))}
                      {getSeoScore(page)}%
                    </span>
                  </TableCell>
                  <TableCell className="text-right">
                    <Button variant="outline" size="sm" onClick={() => openEditDialog(page)} className="gap-2">
                      <Pencil className="w-3.5 h-3.5" /> Edit
                    </Button>
                  </TableCell>
                </TableRow>
              ))
            )}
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
                  <Input 
                    value={editingPage.title} 
                    onChange={(e) => setEditingPage({ ...editingPage, title: e.target.value })} 
                  />
                  <div className="text-xs text-right text-muted-foreground">
                    {editingPage.title.length}/60 characters
                  </div>
                </div>
                <div className="space-y-2">
                  <Label>Meta Description</Label>
                  <Textarea 
                    rows={3} 
                    value={editingPage.meta_description || ""} 
                    onChange={(e) => setEditingPage({ ...editingPage, meta_description: e.target.value })} 
                  />
                  <div className="flex justify-between text-xs text-muted-foreground">
                    <span>Optimal: 150-160 characters</span>
                    <span>{(editingPage.meta_description || "").length}/160</span>
                  </div>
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
                  <Label>Keywords (comma-separated)</Label>
                  <Input 
                    value={keywordsInput} 
                    onChange={(e) => setKeywordsInput(e.target.value)} 
                    placeholder="keyword1, keyword2, keyword3"
                  />
                </div>
                <div className="space-y-2">
                  <Label>Robots Meta</Label>
                  <Input 
                    value={editingPage.robots_meta || ""} 
                    onChange={(e) => setEditingPage({ ...editingPage, robots_meta: e.target.value })} 
                    placeholder="index, follow"
                  />
                </div>
              </div>
              <div className="space-y-2">
                <ImageUpload 
                  label="Social Share Image (OG Image)"
                  value={editingPage.og_image} 
                  onChange={(url) => setEditingPage({ ...editingPage, og_image: url })} 
                />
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
    </>
  );
};

export default PageSeoTable;
