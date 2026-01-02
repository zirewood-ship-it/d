import { useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { Terminal, Zap, CheckCircle } from "lucide-react";
import { z } from "zod";
import ScrollReveal from "./ScrollReveal";

const contactSchema = z.object({
  name: z.string().trim().min(1, "Name is required").max(100),
  email: z.string().trim().email("Invalid email address").max(255),
  projectType: z.string().min(1, "Select a project type"),
  budget: z.string().optional(),
  message: z.string().trim().min(1, "Message is required").max(1000),
});

type SubmitState = "idle" | "processing" | "success";

const Contact = () => {
  const { toast } = useToast();
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    projectType: "",
    budget: "",
    message: "",
  });
  const [submitState, setSubmitState] = useState<SubmitState>("idle");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const validation = contactSchema.safeParse(formData);
    if (!validation.success) {
      toast({
        title: "Validation Error",
        description: validation.error.errors[0].message,
        variant: "destructive",
      });
      return;
    }

    setSubmitState("processing");

    try {
      const { error } = await supabase.from("contacts").insert({
        name: formData.name.trim(),
        email: formData.email.trim(),
        project_type: formData.projectType,
        budget: formData.budget || null,
        message: formData.message.trim(),
      });

      if (error) throw error;

      setSubmitState("success");

      toast({
        title: "Connection Established",
        description: "We will contact you shortly.",
      });

      // Reset after 3 seconds
      setTimeout(() => {
        setFormData({
          name: "",
          email: "",
          projectType: "",
          budget: "",
          message: "",
        });
        setSubmitState("idle");
      }, 3000);
    } catch (error: any) {
      toast({
        title: "Submission Error",
        description: error.message || "Failed to submit. Please try again.",
        variant: "destructive",
      });
      setSubmitState("idle");
    }
  };

  const getButtonContent = () => {
    switch (submitState) {
      case "processing":
        return (
          <span className="flex items-center gap-2">
            <span className="animate-spin">⚡</span>
            Processing...
          </span>
        );
      case "success":
        return (
          <span className="flex items-center gap-2">
            <CheckCircle className="w-5 h-5" />
            Request Encrypted & Queued
          </span>
        );
      default:
        return "Initialize Project";
    }
  };

  const getButtonClass = () => {
    if (submitState === "success") {
      return "w-full bg-accent hover:bg-accent text-accent-foreground font-heading font-semibold py-4 md:py-6 text-lg transition-all duration-300";
    }
    return "w-full bg-primary hover:bg-primary/90 text-primary-foreground font-heading font-semibold py-4 md:py-6 text-lg transition-all duration-300 hover:shadow-[0_0_30px_hsl(var(--primary)/0.4)]";
  };

  return (
    <section id="contact" className="py-24 bg-background">
      <div className="container mx-auto px-6">
        <div className="grid lg:grid-cols-2 gap-16 items-center">
          {/* Left Side - Copy */}
          <ScrollReveal>
            <div className="space-y-8">
              <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-primary/30 bg-primary/5 text-primary">
                <Terminal className="w-4 h-4" />
                <span className="text-sm font-medium font-heading">Project Initiation Protocol</span>
              </div>

              <h2 className="font-heading text-4xl md:text-5xl lg:text-6xl font-bold text-foreground leading-tight">
                Ready to{" "}
                <span className="text-gradient">Scale?</span>
              </h2>

              <p className="text-lg text-muted-foreground leading-relaxed max-w-md">
                We don't sell hours. We sell outcomes. If you are ready to build a 
                future-proof ecosystem, initialize the request below.
              </p>

              <div className="flex items-center gap-4 pt-4">
                <div className="flex items-center gap-2 text-muted-foreground">
                  <Zap className="w-5 h-5 text-accent" />
                  <span className="text-sm">Response within 24 hours</span>
                </div>
              </div>
            </div>
          </ScrollReveal>

          {/* Right Side - Form */}
          <ScrollReveal delay={0.2}>
            <div className="glassmorphism p-8 rounded-2xl border border-border">
              <form onSubmit={handleSubmit} className="space-y-6">
                <div className="grid sm:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-foreground">Name</label>
                    <Input
                      placeholder="Your name"
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      required
                      maxLength={100}
                      disabled={submitState !== "idle"}
                      className="bg-surface border-border focus:border-primary"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-foreground">Email</label>
                    <Input
                      type="email"
                      placeholder="you@company.com"
                      value={formData.email}
                      onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                      required
                      maxLength={255}
                      disabled={submitState !== "idle"}
                      className="bg-surface border-border focus:border-primary"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium text-foreground">Project Type</label>
                  <Select
                    value={formData.projectType}
                    onValueChange={(value) => setFormData({ ...formData, projectType: value })}
                    disabled={submitState !== "idle"}
                  >
                    <SelectTrigger className="bg-surface border-border">
                      <SelectValue placeholder="Select project type" />
                    </SelectTrigger>
                    <SelectContent className="bg-surface border-border">
                      <SelectItem value="E-Commerce">E-Commerce</SelectItem>
                      <SelectItem value="SaaS / Web App">SaaS / Web App</SelectItem>
                      <SelectItem value="Corporate System">Corporate System</SelectItem>
                      <SelectItem value="Legacy Modernization">Legacy Modernization</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium text-foreground">Budget Range (INR)</label>
                  <Input
                    placeholder="e.g., ₹50,000 - ₹2,00,000"
                    value={formData.budget}
                    onChange={(e) => setFormData({ ...formData, budget: e.target.value })}
                    disabled={submitState !== "idle"}
                    className="bg-surface border-border focus:border-primary"
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium text-foreground">Message</label>
                  <Textarea
                    placeholder="Briefly describe the mission..."
                    value={formData.message}
                    onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                    required
                    maxLength={1000}
                    disabled={submitState !== "idle"}
                    rows={4}
                    className="bg-surface border-border focus:border-primary resize-none"
                  />
                </div>

                <Button
                  type="submit"
                  disabled={submitState !== "idle"}
                  className={getButtonClass()}
                >
                  {getButtonContent()}
                </Button>
              </form>
            </div>
          </ScrollReveal>
        </div>
      </div>
    </section>
  );
};

export default Contact;
