import { useState, useRef } from "react";
import { useQuery } from "@tanstack/react-query";
import { motion, AnimatePresence, useMotionValue, useSpring, useTransform } from "framer-motion";
import { supabase } from "@/integrations/supabase/client";
import { Quote, Plus, MessageSquare, Star, Sparkles } from "lucide-react";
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
  const cardRef = useRef<HTMLDivElement>(null);
  
  // 3D tilt effect
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  
  const mouseXSpring = useSpring(x, { stiffness: 150, damping: 15 });
  const mouseYSpring = useSpring(y, { stiffness: 150, damping: 15 });
  
  const rotateX = useTransform(mouseYSpring, [-0.5, 0.5], ["10deg", "-10deg"]);
  const rotateY = useTransform(mouseXSpring, [-0.5, 0.5], ["-10deg", "10deg"]);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    const xPct = (e.clientX - rect.left) / rect.width - 0.5;
    const yPct = (e.clientY - rect.top) / rect.height - 0.5;
    x.set(xPct);
    y.set(yPct);
  };

  const handleMouseLeave = () => {
    setIsHovered(false);
    x.set(0);
    y.set(0);
  };
  
  return (
    <motion.div
      ref={cardRef}
      className="w-[320px] sm:w-[380px] md:w-[420px] mx-4 flex-shrink-0"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={handleMouseLeave}
      onMouseMove={handleMouseMove}
      style={{
        rotateX: isHovered ? rotateX : 0,
        rotateY: isHovered ? rotateY : 0,
        transformStyle: "preserve-3d",
        perspective: "1000px",
      }}
      whileHover={{ y: -8, z: 50 }}
      transition={{ type: "spring", stiffness: 300 }}
    >
      <div className={`
        relative p-6 md:p-8 rounded-2xl md:rounded-3xl h-full overflow-hidden
        bg-gradient-to-br from-card/90 to-card/50 backdrop-blur-xl
        border transition-all duration-500
        ${isHovered ? 'border-primary/50 shadow-4d-glow' : 'border-border/30'}
      `}>
        {/* Animated background gradient */}
        <motion.div
          className="absolute inset-0 opacity-0"
          animate={{ opacity: isHovered ? 1 : 0 }}
          transition={{ duration: 0.5 }}
          style={{
            background: `
              radial-gradient(ellipse at ${50 + (x.get() || 0) * 50}% ${50 + (y.get() || 0) * 50}%, 
                hsl(var(--primary) / 0.15) 0%, 
                transparent 60%
              )
            `,
          }}
        />
        
        {/* Living border effect */}
        <motion.div
          className="absolute inset-0 rounded-2xl md:rounded-3xl"
          style={{
            background: "linear-gradient(135deg, hsl(var(--primary) / 0.2), hsl(var(--accent) / 0.1), hsl(var(--glow-violet) / 0.1))",
            backgroundSize: "200% 200%",
          }}
          animate={isHovered ? {
            backgroundPosition: ["0% 0%", "100% 100%", "0% 0%"],
          } : {}}
          transition={{ duration: 3, repeat: Infinity }}
        />

        {/* Content container */}
        <div className="relative z-10" style={{ transform: "translateZ(30px)" }}>
          {/* Decorative quote icon with glow */}
          <motion.div 
            className="absolute -top-3 -left-3 w-12 h-12 rounded-xl bg-gradient-to-br from-primary/20 to-accent/10 border border-primary/30 flex items-center justify-center"
            animate={isHovered ? {
              scale: 1.1,
              boxShadow: "0 0 30px hsl(var(--primary) / 0.4)",
            } : {
              scale: 1,
              boxShadow: "0 0 0px hsl(var(--primary) / 0)",
            }}
            transition={{ duration: 0.3 }}
          >
            <Quote className="w-5 h-5 text-primary" />
          </motion.div>

          {/* Animated stars */}
          <div className="flex gap-1.5 mb-5 mt-6">
            {[...Array(5)].map((_, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, scale: 0, rotate: -180 }}
                animate={{ opacity: 1, scale: 1, rotate: 0 }}
                transition={{ delay: index * 0.05 + i * 0.1, type: "spring" }}
              >
                <motion.div
                  animate={isHovered ? { 
                    scale: [1, 1.2, 1],
                    rotate: [0, 10, -10, 0],
                  } : {}}
                  transition={{ delay: i * 0.1, duration: 0.5 }}
                >
                  <Star className="w-4 h-4 fill-yellow-400 text-yellow-400 drop-shadow-[0_0_8px_rgba(250,204,21,0.5)]" />
                </motion.div>
              </motion.div>
            ))}
          </div>

          {/* Quote with reveal effect */}
          <motion.p 
            className="text-sm md:text-base text-muted-foreground leading-relaxed mb-6 line-clamp-4"
            animate={{ x: isHovered ? 4 : 0 }}
            transition={{ duration: 0.2 }}
          >
            "{data.quote}"
          </motion.p>

          {/* Author section with enhanced styling */}
          <motion.div 
            className="flex items-center gap-4 mt-auto pt-5 border-t border-border/30"
            animate={{ x: isHovered ? 4 : 0 }}
            transition={{ duration: 0.2, delay: 0.05 }}
          >
            <motion.div 
              className="w-12 h-12 md:w-14 md:h-14 rounded-xl bg-gradient-to-br from-primary/30 to-accent/30 flex items-center justify-center border border-primary/30"
              animate={isHovered ? {
                scale: 1.05,
                boxShadow: "0 0 20px hsl(var(--primary) / 0.3)",
              } : {
                scale: 1,
                boxShadow: "0 0 0px hsl(var(--primary) / 0)",
              }}
              transition={{ duration: 0.3 }}
            >
              <span className="font-heading font-bold text-primary text-lg md:text-xl">
                {data.client_name.charAt(0)}
              </span>
            </motion.div>
            <div>
              <h4 className="font-heading font-semibold text-sm md:text-base text-foreground">
                {data.client_name}
              </h4>
              {data.company_name && (
                <p className="text-xs text-muted-foreground">{data.company_name}</p>
              )}
            </div>
          </motion.div>
        </div>

        {/* Corner glow effects */}
        <AnimatePresence>
          {isHovered && (
            <>
              <motion.div
                initial={{ opacity: 0, scale: 0 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0 }}
                className="absolute -top-10 -right-10 w-32 h-32 bg-primary/30 rounded-full blur-3xl"
              />
              <motion.div
                initial={{ opacity: 0, scale: 0 }}
                animate={{ opacity: 0.6, scale: 1 }}
                exit={{ opacity: 0, scale: 0 }}
                transition={{ delay: 0.1 }}
                className="absolute -bottom-8 -left-8 w-24 h-24 bg-accent/20 rounded-full blur-2xl"
              />
            </>
          )}
        </AnimatePresence>

        {/* Shimmer effect */}
        <motion.div
          className="absolute inset-0 bg-gradient-to-r from-transparent via-white/5 to-transparent -skew-x-12"
          initial={{ x: "-100%" }}
          animate={{ x: isHovered ? "200%" : "-100%" }}
          transition={{ duration: 0.8, ease: "easeInOut" }}
        />
      </div>
    </motion.div>
  );
};

const TestimonialMarquee = () => {
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formData, setFormData] = useState({ client_name: "", company_name: "", quote: "" });
  const { toast } = useToast();

  const { data: testimonials = [] } = useQuery({
    queryKey: ["testimonials"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("testimonials")
        .select("*")
        .eq("status", "approved")
        .order("created_at", { ascending: false });

      if (error) throw error;
      return data as Testimonial[];
    },
    staleTime: 5 * 60 * 1000, // 5 minutes
  });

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
      {/* Enhanced living background */}
      <div className="absolute inset-0">
        <div className="absolute inset-0 bg-gradient-to-b from-background via-card/20 to-background" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_hsl(var(--primary)/0.08)_0%,_transparent_60%)]" />
        
        {/* Floating orbs with living animation */}
        <motion.div
          className="absolute top-1/4 left-1/4 w-[400px] h-[400px] rounded-full bg-primary/10 blur-[120px]"
          animate={{
            x: [0, 50, 0],
            y: [0, -30, 0],
            scale: [1, 1.2, 1],
          }}
          transition={{ duration: 15, repeat: Infinity, ease: "easeInOut" }}
        />
        <motion.div
          className="absolute bottom-1/4 right-1/4 w-[300px] h-[300px] rounded-full bg-accent/10 blur-[100px]"
          animate={{
            x: [0, -40, 0],
            y: [0, 40, 0],
            scale: [1.1, 1, 1.1],
          }}
          transition={{ duration: 12, repeat: Infinity, ease: "easeInOut" }}
        />
        
        {/* Floating particles */}
        {[...Array(15)].map((_, i) => (
          <motion.div
            key={i}
            className="absolute w-1 h-1 bg-primary/40 rounded-full"
            style={{
              left: `${5 + i * 6.5}%`,
              top: `${20 + (i % 4) * 18}%`,
            }}
            animate={{
              y: [0, -30, 0],
              opacity: [0.2, 0.8, 0.2],
              scale: [1, 1.5, 1],
            }}
            transition={{
              duration: 4 + i * 0.3,
              repeat: Infinity,
              delay: i * 0.2,
            }}
          />
        ))}
      </div>

      <div className="section-container mb-12 md:mb-16 relative z-10">
        <ScrollReveal>
          <div className="text-center">
            <motion.span 
              className="inline-flex items-center gap-2 px-5 py-2 rounded-full bg-primary/10 border border-primary/20 text-primary text-xs font-mono mb-5"
              animate={{
                boxShadow: [
                  "0 0 0px hsl(var(--primary) / 0)",
                  "0 0 20px hsl(var(--primary) / 0.3)",
                  "0 0 0px hsl(var(--primary) / 0)",
                ],
              }}
              transition={{ duration: 3, repeat: Infinity }}
            >
              <motion.span
                animate={{ rotate: 360 }}
                transition={{ duration: 4, repeat: Infinity, ease: "linear" }}
              >
                <Sparkles className="w-3.5 h-3.5" />
              </motion.span>
              SOCIAL PROOF
            </motion.span>
            <h2 className="font-heading text-fluid-2xl md:text-fluid-3xl font-bold mb-4">
              Trusted by <span className="text-gradient animate-text-shimmer">Visionaries</span>
            </h2>
            <p className="text-muted-foreground max-w-lg mx-auto text-sm md:text-base">
              Don't just take our word for it—hear from the brands we've helped transform.
            </p>
          </div>
        </ScrollReveal>
      </div>

      {/* Enhanced Marquee */}
      <div className="relative w-full" style={{ perspective: "1200px" }}>
        {/* Fade masks with gradient */}
        <div className="absolute left-0 top-0 bottom-0 w-20 md:w-48 z-20 bg-gradient-to-r from-background via-background/80 to-transparent pointer-events-none" />
        <div className="absolute right-0 top-0 bottom-0 w-20 md:w-48 z-20 bg-gradient-to-l from-background via-background/80 to-transparent pointer-events-none" />

        <div className="flex animate-marquee hover:[animation-play-state:paused] py-6">
          {marqueeData.map((item, index) => (
            <TestimonialCard key={`${item.id}-${index}`} data={item} index={index} />
          ))}
        </div>
      </div>

      {/* Enhanced CTA */}
      <div className="text-center mt-14 relative z-10 px-4">
        <motion.p 
          className="text-muted-foreground mb-6 text-sm"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
        >
          Have we worked together? We'd love to hear your thoughts.
        </motion.p>

        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <motion.div
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              <Button 
                variant="outline" 
                className="border-primary/30 hover:bg-primary/5 hover:border-primary/50 rounded-full px-8 py-6 group"
              >
                <motion.span
                  animate={{ rotate: [0, 180, 360] }}
                  transition={{ duration: 4, repeat: Infinity, ease: "linear" }}
                >
                  <Plus className="w-4 h-4 mr-2 group-hover:text-primary transition-colors" />
                </motion.span>
                Add Your Story
              </Button>
            </motion.div>
          </DialogTrigger>
          <DialogContent className="bg-card/95 backdrop-blur-xl border-border/50 sm:max-w-md">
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
                    className="bg-background/50"
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-xs font-medium uppercase text-muted-foreground">Company</label>
                  <Input
                    value={formData.company_name}
                    onChange={e => setFormData({ ...formData, company_name: e.target.value })}
                    placeholder="Acme Corp"
                    className="bg-background/50"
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
                  className="min-h-[120px] bg-background/50"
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