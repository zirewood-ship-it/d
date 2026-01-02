import { useState, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Quote, ChevronLeft, ChevronRight, Plus } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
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
  logo_url: string | null;
}

const TestimonialsCarousel = () => {
  const [testimonials, setTestimonials] = useState<Testimonial[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formData, setFormData] = useState({
    client_name: "",
    company_name: "",
    quote: "",
  });
  const { toast } = useToast();

  useEffect(() => {
    const fetchTestimonials = async () => {
      const { data } = await supabase
        .from("testimonials")
        .select("*")
        .eq("status", "approved")
        .order("created_at", { ascending: false });

      if (data && data.length > 0) {
        setTestimonials(data);
      }
    };

    fetchTestimonials();
  }, []);

  // Auto-advance carousel
  useEffect(() => {
    if (testimonials.length <= 1) return;
    
    const interval = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % testimonials.length);
    }, 5000);

    return () => clearInterval(interval);
  }, [testimonials.length]);

  const goToPrevious = useCallback(() => {
    setCurrentIndex((prev) => 
      prev === 0 ? testimonials.length - 1 : prev - 1
    );
  }, [testimonials.length]);

  const goToNext = useCallback(() => {
    setCurrentIndex((prev) => (prev + 1) % testimonials.length);
  }, [testimonials.length]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.client_name.trim() || !formData.quote.trim()) {
      toast({
        title: "Validation Error",
        description: "Name and testimonial are required.",
        variant: "destructive",
      });
      return;
    }

    setIsSubmitting(true);

    try {
      const { error } = await supabase.from("testimonials").insert({
        client_name: formData.client_name.trim(),
        company_name: formData.company_name.trim() || null,
        quote: formData.quote.trim(),
        status: "pending",
      });

      if (error) throw error;

      toast({
        title: "Thank You!",
        description: "Your testimonial has been submitted for review.",
      });

      setFormData({ client_name: "", company_name: "", quote: "" });
      setIsDialogOpen(false);
    } catch (error: any) {
      toast({
        title: "Submission Error",
        description: error.message || "Failed to submit testimonial.",
        variant: "destructive",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  if (testimonials.length === 0) {
    return (
      <section className="py-24 bg-background">
        <div className="container mx-auto px-6 text-center">
          <ScrollReveal>
            <span className="inline-block px-4 py-2 mb-6 text-xs font-mono uppercase tracking-widest text-primary border border-primary/30 rounded-full bg-primary/5">
              Client Voices
            </span>
            <h2 className="font-heading text-3xl md:text-4xl font-bold mb-8">
              What Our <span className="text-gradient">Clients Say</span>
            </h2>
            <p className="text-muted-foreground mb-8">
              Be the first to share your experience working with us.
            </p>
            <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
              <DialogTrigger asChild>
                <Button className="bg-primary hover:bg-primary/90">
                  <Plus className="w-4 h-4 mr-2" />
                  Submit a Testimonial
                </Button>
              </DialogTrigger>
              <DialogContent className="bg-card border-border">
                <DialogHeader>
                  <DialogTitle className="font-heading">Share Your Experience</DialogTitle>
                </DialogHeader>
                <form onSubmit={handleSubmit} className="space-y-4 mt-4">
                  <Input
                    placeholder="Your Name"
                    value={formData.client_name}
                    onChange={(e) => setFormData({ ...formData, client_name: e.target.value })}
                    required
                    maxLength={100}
                    className="bg-surface border-border"
                  />
                  <Input
                    placeholder="Company Name (optional)"
                    value={formData.company_name}
                    onChange={(e) => setFormData({ ...formData, company_name: e.target.value })}
                    maxLength={100}
                    className="bg-surface border-border"
                  />
                  <Textarea
                    placeholder="Your testimonial..."
                    value={formData.quote}
                    onChange={(e) => setFormData({ ...formData, quote: e.target.value })}
                    required
                    maxLength={500}
                    rows={4}
                    className="bg-surface border-border resize-none"
                  />
                  <Button
                    type="submit"
                    disabled={isSubmitting}
                    className="w-full bg-primary hover:bg-primary/90"
                  >
                    {isSubmitting ? "Submitting..." : "Submit Testimonial"}
                  </Button>
                </form>
              </DialogContent>
            </Dialog>
          </ScrollReveal>
        </div>
      </section>
    );
  }

  return (
    <section className="py-24 bg-background overflow-hidden">
      <div className="container mx-auto px-6">
        <ScrollReveal>
          <div className="text-center mb-16">
            <span className="inline-block px-4 py-2 mb-6 text-xs font-mono uppercase tracking-widest text-primary border border-primary/30 rounded-full bg-primary/5">
              Client Voices
            </span>
            <h2 className="font-heading text-3xl md:text-4xl font-bold">
              What Our <span className="text-gradient">Clients Say</span>
            </h2>
          </div>
        </ScrollReveal>

        <div className="relative max-w-4xl mx-auto">
          {/* Navigation buttons */}
          {testimonials.length > 1 && (
            <>
              <button
                onClick={goToPrevious}
                className="absolute left-0 top-1/2 -translate-y-1/2 -translate-x-4 md:-translate-x-12 z-10 w-10 h-10 rounded-full bg-card border border-border flex items-center justify-center text-foreground hover:bg-primary/10 transition-colors"
                aria-label="Previous testimonial"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>
              <button
                onClick={goToNext}
                className="absolute right-0 top-1/2 -translate-y-1/2 translate-x-4 md:translate-x-12 z-10 w-10 h-10 rounded-full bg-card border border-border flex items-center justify-center text-foreground hover:bg-primary/10 transition-colors"
                aria-label="Next testimonial"
              >
                <ChevronRight className="w-5 h-5" />
              </button>
            </>
          )}

          {/* Testimonial Card */}
          <AnimatePresence mode="wait">
            <motion.div
              key={currentIndex}
              initial={{ opacity: 0, x: 50 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -50 }}
              transition={{ duration: 0.3, ease: "easeInOut" }}
              className="glassmorphism rounded-2xl p-8 md:p-12 text-center"
            >
              <Quote className="w-12 h-12 text-primary/30 mx-auto mb-6" />
              <p className="text-lg md:text-xl text-foreground leading-relaxed mb-8">
                "{testimonials[currentIndex]?.quote}"
              </p>
              <div>
                <p className="font-heading font-semibold text-foreground">
                  {testimonials[currentIndex]?.client_name}
                </p>
                {testimonials[currentIndex]?.company_name && (
                  <p className="text-sm text-muted-foreground">
                    {testimonials[currentIndex]?.company_name}
                  </p>
                )}
              </div>
            </motion.div>
          </AnimatePresence>

          {/* Dots indicator */}
          {testimonials.length > 1 && (
            <div className="flex justify-center gap-2 mt-8">
              {testimonials.map((_, index) => (
                <button
                  key={index}
                  onClick={() => setCurrentIndex(index)}
                  className={`w-2 h-2 rounded-full transition-all duration-300 ${
                    index === currentIndex
                      ? "bg-primary w-6"
                      : "bg-muted-foreground/30 hover:bg-muted-foreground/50"
                  }`}
                  aria-label={`Go to testimonial ${index + 1}`}
                />
              ))}
            </div>
          )}
        </div>

        {/* Submit button */}
        <div className="text-center mt-12">
          <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
            <DialogTrigger asChild>
              <Button variant="outline" className="border-primary/30 hover:bg-primary/10">
                <Plus className="w-4 h-4 mr-2" />
                Submit Your Testimonial
              </Button>
            </DialogTrigger>
            <DialogContent className="bg-card border-border">
              <DialogHeader>
                <DialogTitle className="font-heading">Share Your Experience</DialogTitle>
              </DialogHeader>
              <form onSubmit={handleSubmit} className="space-y-4 mt-4">
                <Input
                  placeholder="Your Name"
                  value={formData.client_name}
                  onChange={(e) => setFormData({ ...formData, client_name: e.target.value })}
                  required
                  maxLength={100}
                  className="bg-surface border-border"
                />
                <Input
                  placeholder="Company Name (optional)"
                  value={formData.company_name}
                  onChange={(e) => setFormData({ ...formData, company_name: e.target.value })}
                  maxLength={100}
                  className="bg-surface border-border"
                />
                <Textarea
                  placeholder="Your testimonial..."
                  value={formData.quote}
                  onChange={(e) => setFormData({ ...formData, quote: e.target.value })}
                  required
                  maxLength={500}
                  rows={4}
                  className="bg-surface border-border resize-none"
                />
                <Button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full bg-primary hover:bg-primary/90"
                >
                  {isSubmitting ? "Submitting..." : "Submit Testimonial"}
                </Button>
              </form>
            </DialogContent>
          </Dialog>
        </div>
      </div>
    </section>
  );
};

export default TestimonialsCarousel;
