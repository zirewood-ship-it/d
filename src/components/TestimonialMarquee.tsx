import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Quote, User, Plus, MessageSquare } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import ScrollReveal from "./ScrollReveal";

interface Testimonial {
  id: string;
  client_name: string;
  company_name: string | null;
  quote: string;
  created_at: string;
}

const TestimonialCard = ({ data }: { data: Testimonial }) => (
  <div className="w-[280px] sm:w-[320px] md:w-[380px] lg:w-[400px] p-4 sm:p-5 md:p-6 mx-2 sm:mx-3 bg-card/50 backdrop-blur-sm border border-border/50 rounded-xl sm:rounded-2xl flex-shrink-0 hover:border-primary/30 transition-colors duration-300">
    <Quote className="w-6 h-6 sm:w-7 sm:h-7 md:w-8 md:h-8 text-primary/20 mb-3 sm:mb-4" />
    <p className="text-xs sm:text-sm md:text-base text-muted-foreground leading-relaxed mb-4 sm:mb-5 md:mb-6 line-clamp-4">
      "{data.quote}"
    </p>
    <div className="flex items-center gap-2 sm:gap-3 mt-auto">
      <div className="w-8 h-8 sm:w-9 sm:h-9 md:w-10 md:h-10 rounded-full bg-gradient-to-br from-primary/20 to-accent/20 flex items-center justify-center border border-primary/10">
        <span className="font-heading font-bold text-primary text-xs sm:text-sm">{data.client_name.charAt(0)}</span>
      </div>
      <div>
        <h4 className="font-heading font-semibold text-xs sm:text-sm text-foreground">{data.client_name}</h4>
        {data.company_name && (
          <p className="text-[10px] sm:text-xs text-muted-foreground">{data.company_name}</p>
        )}
      </div>
    </div>
  </div>
);

const TestimonialMarquee = () => {
  const [testimonials, setTestimonials] = useState<Testimonial[]>([]);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formData, setFormData] = useState({ client_name: "", company_name: "", quote: "" });
  const { toast } = useToast();

  // Fetch approved testimonials
  useEffect(() => {
    const fetchTestimonials = async () => {
      const { data } = await supabase
        .from("testimonials")
        .select("*")
        .eq("status", "approved")
        .order("created_at", { ascending: false });

      if (data) setTestimonials(data);
    };
    fetchTestimonials();
  }, []);

  // Submit Logic
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.client_name.trim() || !formData.quote.trim()) return;

    setIsSubmitting(true);
    try {
      const { error } = await supabase.from("testimonials").insert({
        ...formData,
        status: "pending",
      });
      if (error) throw error;

      toast({ title: "Success", description: "Testimonial submitted for review!" });
      setIsDialogOpen(false);
      setFormData({ client_name: "", company_name: "", quote: "" });
    } catch (error: any) {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    } finally {
      setIsSubmitting(false);
    }
  };

  // Prepare data for the infinite loop (duplicate list if it's short)
  const marqueeData = testimonials.length > 0 
    ? [...testimonials, ...testimonials, ...testimonials] // Triple it to ensure smooth loop on wide screens
    : [];

  if (testimonials.length === 0) return null; // Don't show empty section

  return (
    <section className="section-spacing relative overflow-hidden bg-background">
      {/* Background Gradients */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-primary/5 via-background to-background pointer-events-none" />
      
      <div className="section-container mb-8 sm:mb-10 md:mb-12 relative z-10 text-center">
        <ScrollReveal>
          <span className="text-primary text-xs sm:text-sm font-medium uppercase tracking-wider font-mono">
            // Social Proof
          </span>
          <h2 className="font-heading text-fluid-2xl md:text-fluid-3xl font-bold mt-3 sm:mt-4 mb-4 sm:mb-6">
            Trusted by <span className="text-gradient">Visionaries</span>
          </h2>
        </ScrollReveal>
      </div>

      {/* The Infinite Marquee */}
      <div className="relative w-full flex overflow-hidden mask-linear-gradient">
        {/* Left Fade Mask */}
        <div className="absolute left-0 top-0 bottom-0 w-12 sm:w-20 md:w-40 z-20 bg-gradient-to-r from-background to-transparent pointer-events-none" />
        {/* Right Fade Mask */}
        <div className="absolute right-0 top-0 bottom-0 w-12 sm:w-20 md:w-40 z-20 bg-gradient-to-l from-background to-transparent pointer-events-none" />

        <div className="flex animate-marquee hover:pause whitespace-nowrap py-3 sm:py-4">
          {marqueeData.map((item, index) => (
            <TestimonialCard key={`${item.id}-${index}`} data={item} />
          ))}
        </div>
      </div>

      {/* Call to Action / Submit Button */}
      <div className="text-center mt-8 sm:mt-10 md:mt-12 relative z-10 px-4">
        <p className="text-muted-foreground mb-4 sm:mb-6 text-xs sm:text-sm">
          Have we worked together? We'd love to hear your thoughts.
        </p>
        
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button variant="outline" className="border-primary/20 hover:bg-primary/5 hover:border-primary/50 transition-all text-xs sm:text-sm">
              <Plus className="w-3.5 h-3.5 sm:w-4 sm:h-4 mr-1.5 sm:mr-2" />
              Add Your Story
            </Button>
          </DialogTrigger>
          <DialogContent className="bg-card border-border sm:max-w-md">
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2">
                <MessageSquare className="w-5 h-5 text-primary" />
                Share Your Experience
              </DialogTitle>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4 mt-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-xs font-medium uppercase text-muted-foreground">Name</label>
                  <Input 
                    value={formData.client_name}
                    onChange={e => setFormData({...formData, client_name: e.target.value})}
                    placeholder="John Doe" 
                    required 
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-xs font-medium uppercase text-muted-foreground">Company</label>
                  <Input 
                    value={formData.company_name}
                    onChange={e => setFormData({...formData, company_name: e.target.value})}
                    placeholder="Acme Corp" 
                  />
                </div>
              </div>
              <div className="space-y-2">
                <label className="text-xs font-medium uppercase text-muted-foreground">Testimonial</label>
                <Textarea 
                  value={formData.quote}
                  onChange={e => setFormData({...formData, quote: e.target.value})}
                  placeholder="The team at Codaptive was..." 
                  required 
                  className="min-h-[120px]"
                />
              </div>
              <Button type="submit" disabled={isSubmitting} className="w-full">
                {isSubmitting ? "Submitting..." : "Submit Review"}
              </Button>
            </form>
          </DialogContent>
        </Dialog>
      </div>
    </section>
  );
};

export default TestimonialMarquee;