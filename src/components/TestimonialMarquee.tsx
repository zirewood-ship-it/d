import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { supabase } from "@/integrations/supabase/client";
import { Quote, Plus, MessageSquare, Star } from "lucide-react";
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

const TestimonialCard = ({ data, index }: { data: Testimonial; index: number }) => {
  const [isHovered, setIsHovered] = useState(false);
  
  return (
    <motion.div
      className="w-[300px] sm:w-[350px] md:w-[400px] mx-3 flex-shrink-0"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      whileHover={{ y: -5 }}
    >
      <div className={`
        relative p-6 md:p-8 rounded-2xl md:rounded-3xl h-full
        bg-gradient-to-br from-card/80 to-card/40 backdrop-blur-sm
        border transition-all duration-500
        ${isHovered ? 'border-primary/40 shadow-[0_0_40px_hsl(var(--primary)/0.15)]' : 'border-border/30'}
      `}>
        {/* Decorative quote icon */}
        <div className="absolute -top-3 -left-3 w-10 h-10 rounded-full bg-primary/10 border border-primary/20 flex items-center justify-center">
          <Quote className="w-4 h-4 text-primary" />
        </div>

        {/* Stars */}
        <div className="flex gap-1 mb-4">
          {[...Array(5)].map((_, i) => (
            <Star key={i} className="w-4 h-4 fill-yellow-400 text-yellow-400" />
          ))}
        </div>

        {/* Quote */}
        <p className="text-sm md:text-base text-muted-foreground leading-relaxed mb-6 line-clamp-4">
          "{data.quote}"
        </p>

        {/* Author */}
        <div className="flex items-center gap-3 mt-auto pt-4 border-t border-border/30">
          <div className="w-10 h-10 md:w-12 md:h-12 rounded-full bg-gradient-to-br from-primary/30 to-accent/30 flex items-center justify-center border border-primary/20">
            <span className="font-heading font-bold text-primary text-sm md:text-base">
              {data.client_name.charAt(0)}
            </span>
          </div>
          <div>
            <h4 className="font-heading font-semibold text-sm md:text-base text-foreground">
              {data.client_name}
            </h4>
            {data.company_name && (
              <p className="text-xs text-muted-foreground">{data.company_name}</p>
            )}
          </div>
        </div>

        {/* Hover glow */}
        <AnimatePresence>
          {isHovered && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 rounded-2xl md:rounded-3xl bg-gradient-to-br from-primary/5 to-transparent pointer-events-none"
            />
          )}
        </AnimatePresence>
      </div>
    </motion.div>
  );
};

const TestimonialMarquee = () => {
  const [testimonials, setTestimonials] = useState<Testimonial[]>([]);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formData, setFormData] = useState({ client_name: "", company_name: "", quote: "" });
  const { toast } = useToast();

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

  const marqueeData = testimonials.length > 0 
    ? [...testimonials, ...testimonials, ...testimonials]
    : [];

  if (testimonials.length === 0) return null;

  return (
    <section className="section-spacing relative overflow-hidden">
      {/* Background */}
      <div className="absolute inset-0 bg-gradient-to-b from-background via-card/10 to-background" />
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_hsl(var(--primary)/0.05)_0%,_transparent_70%)]" />

      <div className="section-container mb-12 relative z-10">
        <ScrollReveal>
          <div className="text-center">
            <span className="inline-block px-4 py-1.5 rounded-full bg-primary/10 text-primary text-xs font-mono mb-4">
              // SOCIAL PROOF
            </span>
            <h2 className="font-heading text-fluid-2xl md:text-fluid-3xl font-bold mb-4">
              Trusted by <span className="text-gradient">Visionaries</span>
            </h2>
            <p className="text-muted-foreground max-w-lg mx-auto text-sm md:text-base">
              Don't just take our word for it—hear from the brands we've helped transform.
            </p>
          </div>
        </ScrollReveal>
      </div>

      {/* Marquee */}
      <div className="relative w-full">
        {/* Fade masks */}
        <div className="absolute left-0 top-0 bottom-0 w-16 md:w-40 z-20 bg-gradient-to-r from-background to-transparent pointer-events-none" />
        <div className="absolute right-0 top-0 bottom-0 w-16 md:w-40 z-20 bg-gradient-to-l from-background to-transparent pointer-events-none" />

        <div className="flex animate-marquee hover:[animation-play-state:paused] py-4">
          {marqueeData.map((item, index) => (
            <TestimonialCard key={`${item.id}-${index}`} data={item} index={index} />
          ))}
        </div>
      </div>

      {/* CTA */}
      <div className="text-center mt-12 relative z-10 px-4">
        <p className="text-muted-foreground mb-6 text-sm">
          Have we worked together? We'd love to hear your thoughts.
        </p>

        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button 
              variant="outline" 
              className="border-primary/30 hover:bg-primary/5 hover:border-primary/50 rounded-full px-6"
            >
              <Plus className="w-4 h-4 mr-2" />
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
                    onChange={e => setFormData({ ...formData, client_name: e.target.value })}
                    placeholder="John Doe"
                    required
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-xs font-medium uppercase text-muted-foreground">Company</label>
                  <Input
                    value={formData.company_name}
                    onChange={e => setFormData({ ...formData, company_name: e.target.value })}
                    placeholder="Acme Corp"
                  />
                </div>
              </div>
              <div className="space-y-2">
                <label className="text-xs font-medium uppercase text-muted-foreground">Testimonial</label>
                <Textarea
                  value={formData.quote}
                  onChange={e => setFormData({ ...formData, quote: e.target.value })}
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
