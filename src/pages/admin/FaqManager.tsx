import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { useToast } from "@/hooks/use-toast";
import { Loader2, Plus, Trash2, Edit, HelpCircle } from "lucide-react";

interface FAQ {
  id: string;
  question: string;
  answer: string;
  category: string;
  sort_order: number;
}

export default function FaqManager() {
  const [faqs, setFaqs] = useState<FAQ[]>([]);
  const [loading, setLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingFaq, setEditingFaq] = useState<Partial<FAQ>>({});
  const { toast } = useToast();

  useEffect(() => {
    fetchFaqs();
  }, []);

  const fetchFaqs = async () => {
    // Cast to 'any' to avoid strict type errors during development
    const { data, error } = await (supabase
      .from("faqs" as any) as any)
      .select("*")
      .order("sort_order", { ascending: true });
    
    if (error) {
      console.error("Error fetching FAQs:", error);
      toast({ title: "Error", description: "Failed to load FAQs", variant: "destructive" });
    }
    
    if (data) setFaqs(data as any as FAQ[]);
    setLoading(false);
  };

  const handleSave = async () => {
    if (!editingFaq.question || !editingFaq.answer) {
      toast({ title: "Error", description: "Question and Answer are required", variant: "destructive" });
      return;
    }

    // ✅ FIX: Ensure sort_order is never NaN (NaN causes 400 Bad Request)
    const payload = {
      question: editingFaq.question,
      answer: editingFaq.answer,
      category: editingFaq.category || "General",
      sort_order: editingFaq.sort_order || 0 
    };

    let error;
    try {
      if (editingFaq.id) {
        const { error: err } = await (supabase
          .from("faqs" as any) as any)
          .update(payload)
          .eq("id", editingFaq.id);
        error = err;
      } else {
        const { error: err } = await (supabase
          .from("faqs" as any) as any)
          .insert([payload]);
        error = err;
      }

      if (error) throw error;

      toast({ title: "Success", description: "FAQ saved successfully." });
      setDialogOpen(false);
      fetchFaqs();
    } catch (error: any) {
      console.error("Save error:", error);
      toast({ title: "Error", description: error.message || "Failed to save", variant: "destructive" });
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Delete this FAQ?")) return;
    const { error } = await (supabase.from("faqs" as any) as any).delete().eq("id", id);
    
    if (error) {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    } else {
      fetchFaqs();
    }
  };

  return (
    <div className="p-8 space-y-8">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold tracking-tight flex items-center gap-2">
            <HelpCircle className="h-8 w-8 text-primary" /> FAQ Manager
          </h1>
          <p className="text-muted-foreground">Manage common questions for your services page.</p>
        </div>
        <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
          <DialogTrigger asChild>
            <Button onClick={() => setEditingFaq({})}>
              <Plus className="mr-2 h-4 w-4" /> Add FAQ
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>{editingFaq.id ? "Edit FAQ" : "New FAQ"}</DialogTitle>
              <DialogDescription>
                Create or edit common questions and answers for your visitors.
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4 py-4">
              <div className="space-y-2">
                <label className="text-sm font-medium">Question</label>
                <Input 
                  value={editingFaq.question || ""} 
                  onChange={e => setEditingFaq({...editingFaq, question: e.target.value})} 
                  placeholder="How much does it cost?"
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium">Answer</label>
                <Textarea 
                  value={editingFaq.answer || ""} 
                  onChange={e => setEditingFaq({...editingFaq, answer: e.target.value})} 
                  placeholder="Our pricing starts at..."
                  rows={4}
                />
              </div>
              <div className="flex gap-4">
                <div className="space-y-2 flex-1">
                  <label className="text-sm font-medium">Category</label>
                  <Input 
                    value={editingFaq.category || ""} 
                    onChange={e => setEditingFaq({...editingFaq, category: e.target.value})} 
                    placeholder="General"
                  />
                </div>
                <div className="space-y-2 w-24">
                  <label className="text-sm font-medium">Order</label>
                  <Input 
                    type="number"
                    value={editingFaq.sort_order || 0} 
                    // ✅ FIX: Fallback to 0 if parsing fails
                    onChange={e => setEditingFaq({...editingFaq, sort_order: parseInt(e.target.value) || 0})} 
                  />
                </div>
              </div>
              <Button onClick={handleSave} className="w-full">Save FAQ</Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      <Card>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Question</TableHead>
                <TableHead>Category</TableHead>
                <TableHead className="w-24">Order</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {loading ? (
                <TableRow><TableCell colSpan={4} className="text-center h-24"><Loader2 className="animate-spin mx-auto"/></TableCell></TableRow>
              ) : faqs.length === 0 ? (
                <TableRow><TableCell colSpan={4} className="text-center h-24 text-muted-foreground">No FAQs found.</TableCell></TableRow>
              ) : (
                faqs.map((faq) => (
                  <TableRow key={faq.id}>
                    <TableCell className="font-medium">{faq.question}</TableCell>
                    <TableCell><span className="bg-muted px-2 py-1 rounded text-xs">{faq.category}</span></TableCell>
                    <TableCell>{faq.sort_order}</TableCell>
                    <TableCell className="text-right">
                      <div className="flex justify-end gap-2">
                        <Button size="icon" variant="ghost" onClick={() => { setEditingFaq(faq); setDialogOpen(true); }}>
                          <Edit className="h-4 w-4" />
                        </Button>
                        <Button size="icon" variant="ghost" className="text-destructive hover:bg-destructive/10" onClick={() => handleDelete(faq.id)}>
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}