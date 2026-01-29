import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { Plus, Trash2, Edit2, Save, X, Quote, Check, Clock } from "lucide-react";
import { useAuth } from "@/hooks/useAuth";

interface Testimonial {
  id: string;
  client_name: string;
  company_name: string | null;
  quote: string;
  logo_url: string | null;
  status: "pending" | "approved";
  created_at: string;
}

const TestimonialsManager = () => {
  const [testimonials, setTestimonials] = useState<Testimonial[]>([]);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [isAdding, setIsAdding] = useState(false);
  const [formData, setFormData] = useState({
    client_name: "",
    company_name: "",
    quote: "",
    logo_url: "",
  });
  const { toast } = useToast();
  const { isAdmin } = useAuth();

  useEffect(() => {
    fetchTestimonials();
  }, []);

  const fetchTestimonials = async () => {
    const { data, error } = await supabase
      .from("testimonials")
      .select("*")
      .order("created_at", { ascending: false });

    if (data && !error) {
      setTestimonials(data as Testimonial[]);
    }
  };

  const handleSave = async () => {
    if (!isAdmin) {
      toast({ title: "Access Denied", variant: "destructive" });
      return;
    }

    if (!formData.client_name.trim() || !formData.quote.trim()) {
      toast({ title: "Name and Quote are required", variant: "destructive" });
      return;
    }

    const payload = {
      client_name: formData.client_name.trim(),
      company_name: formData.company_name.trim() || null,
      quote: formData.quote.trim(),
      logo_url: formData.logo_url.trim() || null,
      status: "approved" as const,
    };

    if (editingId) {
      const { error } = await supabase
        .from("testimonials")
        .update(payload)
        .eq("id", editingId);

      if (error) {
        toast({ title: "Update failed", description: error.message, variant: "destructive" });
        return;
      }
      toast({ title: "Testimonial updated" });
    } else {
      const { error } = await supabase.from("testimonials").insert(payload);

      if (error) {
        toast({ title: "Add failed", description: error.message, variant: "destructive" });
        return;
      }
      toast({ title: "Testimonial added" });
    }

    resetForm();
    fetchTestimonials();
  };

  const handleDelete = async (id: string) => {
    if (!isAdmin) return;
    if (!confirm("Delete this testimonial?")) return;

    const { error } = await supabase.from("testimonials").delete().eq("id", id);

    if (error) {
      toast({ title: "Delete failed", description: error.message, variant: "destructive" });
      return;
    }

    toast({ title: "Testimonial deleted" });
    fetchTestimonials();
  };

  const handleApprove = async (id: string) => {
    if (!isAdmin) return;

    const { error } = await supabase
      .from("testimonials")
      .update({ status: "approved" })
      .eq("id", id);

    if (error) {
      toast({ title: "Approval failed", description: error.message, variant: "destructive" });
      return;
    }

    toast({ title: "Testimonial approved" });
    fetchTestimonials();
  };

  const handleEdit = (testimonial: Testimonial) => {
    setEditingId(testimonial.id);
    setFormData({
      client_name: testimonial.client_name,
      company_name: testimonial.company_name || "",
      quote: testimonial.quote,
      logo_url: testimonial.logo_url || "",
    });
    setIsAdding(true);
  };

  const resetForm = () => {
    setEditingId(null);
    setIsAdding(false);
    setFormData({ client_name: "", company_name: "", quote: "", logo_url: "" });
  };

  const pendingCount = testimonials.filter(t => t.status === "pending").length;

  return (
    <div className="p-8 bg-background min-h-full">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="font-heading text-3xl font-bold text-foreground flex items-center gap-3">
            <Quote className="w-8 h-8 text-primary" />
            Testimonials
          </h1>
          <p className="text-muted-foreground mt-1">
            Manage client testimonials
            {pendingCount > 0 && (
              <span className="ml-2 text-yellow-500">({pendingCount} pending approval)</span>
            )}
          </p>
        </div>
        {!isAdding && (
          <Button onClick={() => setIsAdding(true)} className="bg-primary hover:bg-primary/90">
            <Plus className="w-4 h-4 mr-2" />
            Add Testimonial
          </Button>
        )}
      </div>

      {/* Add/Edit Form */}
      {isAdding && (
        <div className="p-6 rounded-xl bg-card border border-border mb-8">
          <h3 className="font-heading text-lg font-semibold mb-4">
            {editingId ? "Edit Testimonial" : "Add New Testimonial"}
          </h3>
          <div className="grid md:grid-cols-2 gap-4 mb-4">
            <Input
              placeholder="Client Name"
              value={formData.client_name}
              onChange={(e) => setFormData({ ...formData, client_name: e.target.value })}
              className="bg-surface border-border"
            />
            <Input
              placeholder="Company Name (optional)"
              value={formData.company_name}
              onChange={(e) => setFormData({ ...formData, company_name: e.target.value })}
              className="bg-surface border-border"
            />
          </div>
          <Textarea
            placeholder="Testimonial quote..."
            value={formData.quote}
            onChange={(e) => setFormData({ ...formData, quote: e.target.value })}
            rows={4}
            className="bg-surface border-border mb-4"
          />
          <Input
            placeholder="Logo URL (optional)"
            value={formData.logo_url}
            onChange={(e) => setFormData({ ...formData, logo_url: e.target.value })}
            className="bg-surface border-border mb-4"
          />
          <div className="flex gap-2">
            <Button onClick={handleSave} className="bg-primary hover:bg-primary/90">
              <Save className="w-4 h-4 mr-2" />
              Save
            </Button>
            <Button onClick={resetForm} variant="outline">
              <X className="w-4 h-4 mr-2" />
              Cancel
            </Button>
          </div>
        </div>
      )}

      {/* Testimonials List */}
      <div className="space-y-4">
        {testimonials.map((testimonial) => (
          <div
            key={testimonial.id}
            className={`p-6 rounded-xl bg-card border ${
              testimonial.status === "pending" ? "border-yellow-500/30" : "border-border"
            }`}
          >
            <div className="flex items-start justify-between gap-4">
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-2">
                  {testimonial.status === "pending" ? (
                    <span className="inline-flex items-center gap-1 px-2 py-1 text-xs rounded bg-yellow-500/10 text-yellow-500">
                      <Clock className="w-3 h-3" />
                      Pending
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 px-2 py-1 text-xs rounded bg-accent/10 text-accent">
                      <Check className="w-3 h-3" />
                      Approved
                    </span>
                  )}
                </div>
                <p className="text-foreground leading-relaxed mb-3">"{testimonial.quote}"</p>
                <div>
                  <span className="font-semibold text-foreground">{testimonial.client_name}</span>
                  {testimonial.company_name && (
                    <span className="text-muted-foreground"> — {testimonial.company_name}</span>
                  )}
                </div>
                <p className="text-xs text-muted-foreground mt-2">
                  {new Date(testimonial.created_at).toLocaleDateString()}
                </p>
              </div>
              <div className="flex items-center gap-2">
                {testimonial.status === "pending" && (
                  <Button
                    onClick={() => handleApprove(testimonial.id)}
                    size="sm"
                    className="bg-accent hover:bg-accent/90"
                  >
                    <Check className="w-4 h-4 mr-1" />
                    Approve
                  </Button>
                )}
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => handleEdit(testimonial)}
                  className="text-primary hover:bg-primary/10"
                >
                  <Edit2 className="w-4 h-4" />
                </Button>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => handleDelete(testimonial.id)}
                  className="text-destructive hover:bg-destructive/10"
                >
                  <Trash2 className="w-4 h-4" />
                </Button>
              </div>
            </div>
          </div>
        ))}

        {testimonials.length === 0 && !isAdding && (
          <div className="text-center py-12 text-muted-foreground">
            No testimonials yet. Add your first testimonial above.
          </div>
        )}
      </div>
    </div>
  );
};

export default TestimonialsManager;
