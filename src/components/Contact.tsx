import { useState, useEffect, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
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
import { Terminal, Zap, CheckCircle, Clock, AlertCircle, Check, Loader2, Send, ArrowRight } from "lucide-react";
import { z } from "zod";
import ScrollReveal from "./ScrollReveal";
import { cn } from "@/lib/utils";

const contactSchema = z.object({
  name: z.string().trim().min(1, "Name is required").max(100, "Name must be less than 100 characters"),
  email: z.string().trim().email("Please enter a valid email").max(255, "Email is too long"),
  phone: z.string().trim().min(10, "Phone number must be at least 10 digits").max(20, "Phone number is too long"),
  projectType: z.string().min(1, "Please select a project type"),
  customProjectType: z.string().optional(),
  budget: z.string().optional(),
  message: z.string().trim().min(10, "Message must be at least 10 characters").max(1000, "Message must be less than 1000 characters"),
});

type FormField = keyof typeof contactSchema.shape;
type FieldErrors = Partial<Record<FormField, string>>;
type FieldTouched = Partial<Record<FormField, boolean>>;
type SubmitState = "idle" | "processing" | "success" | "rate-limited";

const RATE_LIMIT_DURATION = 60;

const Contact = () => {
  const { toast } = useToast();
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    projectType: "",
    customProjectType: "",
    budget: "",
    message: "",
  });
  const [touched, setTouched] = useState<FieldTouched>({});
  const [submitState, setSubmitState] = useState<SubmitState>("idle");
  const [rateLimitCountdown, setRateLimitCountdown] = useState(0);

  const errors = useMemo<FieldErrors>(() => {
    const result: FieldErrors = {};
    if (touched.name) {
      const nameResult = z.string().trim().min(1, "Name is required").max(100).safeParse(formData.name);
      if (!nameResult.success) result.name = nameResult.error.errors[0].message;
    }
    if (touched.email) {
      const emailResult = z.string().trim().email("Please enter a valid email").safeParse(formData.email);
      if (!emailResult.success) result.email = emailResult.error.errors[0].message;
    }
    if (touched.phone) {
      const phoneResult = z.string().trim().min(10, "Phone must be at least 10 digits").max(20).safeParse(formData.phone);
      if (!phoneResult.success) result.phone = phoneResult.error.errors[0].message;
    }
    if (touched.projectType && !formData.projectType) {
      result.projectType = "Please select a project type";
    }
    if (touched.message) {
      const messageResult = z.string().trim().min(10, "Message must be at least 10 characters").max(1000).safeParse(formData.message);
      if (!messageResult.success) result.message = messageResult.error.errors[0].message;
    }
    return result;
  }, [formData, touched]);

  const isFieldValid = (field: FormField): boolean => {
    if (!touched[field]) return false;
    if (errors[field]) return false;
    switch (field) {
      case "name": return formData.name.trim().length > 0;
      case "email": return z.string().email().safeParse(formData.email).success;
      case "phone": return formData.phone.trim().length >= 10;
      case "projectType": return formData.projectType.length > 0;
      case "message": return formData.message.trim().length >= 10;
      default: return true;
    }
  };

  const handleBlur = (field: FormField) => {
    setTouched((prev) => ({ ...prev, [field]: true }));
  };

  useEffect(() => {
    if (rateLimitCountdown <= 0) {
      if (submitState === "rate-limited") setSubmitState("idle");
      return;
    }
    const timer = setInterval(() => setRateLimitCountdown((prev) => prev - 1), 1000);
    return () => clearInterval(timer);
  }, [rateLimitCountdown, submitState]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setTouched({ name: true, email: true, phone: true, projectType: true, message: true });

    const validation = contactSchema.safeParse(formData);
    if (!validation.success) {
      toast({ title: "Validation Error", description: validation.error.errors[0].message, variant: "destructive" });
      return;
    }

    setSubmitState("processing");

    try {
      const projectTypeValue = formData.projectType === "Other" ? formData.customProjectType.trim() : formData.projectType;
      const contactData = {
        name: formData.name.trim(),
        email: formData.email.trim(),
        phone_number: formData.phone.trim() || null,
        project_type: projectTypeValue,
        budget: formData.budget || null,
        message: formData.message.trim(),
      };

      const { error } = await supabase.from("contacts").insert(contactData);
      if (error) throw error;

      const { error: emailError } = await supabase.functions.invoke("send-email", { body: contactData });
      if (emailError && (emailError.message?.includes("rate limit") || emailError.message?.includes("429"))) {
        setRateLimitCountdown(RATE_LIMIT_DURATION);
        setSubmitState("rate-limited");
        return;
      }

      setSubmitState("success");
      toast({ title: "Connection Established", description: "We will contact you shortly." });

      setTimeout(() => {
        setFormData({ name: "", email: "", phone: "", projectType: "", customProjectType: "", budget: "", message: "" });
        setTouched({});
        setSubmitState("idle");
      }, 3000);
    } catch (error: any) {
      toast({ title: "Submission Error", description: error.message || "Failed to submit.", variant: "destructive" });
      setSubmitState("idle");
    }
  };

  const isFormDisabled = submitState !== "idle";

  return (
    <section id="contact" className="section-spacing relative overflow-hidden">
      {/* Background */}
      <div className="absolute inset-0 bg-gradient-to-br from-background via-card/20 to-background" />
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[400px] bg-primary/5 rounded-full blur-[150px]" />

      <div className="section-container relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
          {/* Left - Copy */}
          <div className="lg:col-span-5">
            <ScrollReveal>
              <div className="space-y-6 text-center lg:text-left">
                <motion.span 
                  initial={{ opacity: 0, y: 10 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-primary/30 bg-primary/5 text-primary text-xs font-mono"
                >
                  <Terminal className="w-4 h-4" />
                  Project Initiation
                </motion.span>

                <h2 className="font-heading text-3xl sm:text-4xl lg:text-5xl font-bold leading-tight">
                  Ready to <span className="text-gradient">Scale?</span>
                </h2>

                <p className="text-muted-foreground text-base lg:text-lg leading-relaxed max-w-md mx-auto lg:mx-0">
                  We don't sell hours. We sell outcomes. If you're ready to build a 
                  future-proof ecosystem, initialize the request below.
                </p>

                <div className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-4 pt-2">
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <div className="w-8 h-8 rounded-full bg-accent/10 flex items-center justify-center">
                      <Zap className="w-4 h-4 text-accent" />
                    </div>
                    <span>Response within 24h</span>
                  </div>
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <div className="w-8 h-8 rounded-full bg-accent/10 flex items-center justify-center">
                      <CheckCircle className="w-4 h-4 text-accent" />
                    </div>
                    <span>Free consultation</span>
                  </div>
                </div>

                {/* Decorative element */}
                <div className="hidden lg:block pt-6">
                  <div className="flex items-center gap-4">
                    <div className="flex -space-x-3">
                      {["J", "A", "M"].map((letter, i) => (
                        <motion.div
                          key={i}
                          initial={{ opacity: 0, scale: 0.5 }}
                          whileInView={{ opacity: 1, scale: 1 }}
                          viewport={{ once: true }}
                          transition={{ delay: 0.1 * i }}
                          className="w-10 h-10 rounded-full bg-gradient-to-br from-primary/30 to-accent/30 border-2 border-background flex items-center justify-center text-sm font-bold text-primary"
                        >
                          {letter}
                        </motion.div>
                      ))}
                    </div>
                    <div>
                      <p className="text-sm font-medium">Join 50+ clients</p>
                      <p className="text-xs text-muted-foreground">who've scaled with us</p>
                    </div>
                  </div>
                </div>
              </div>
            </ScrollReveal>
          </div>

          {/* Right - Form */}
          <div className="lg:col-span-7">
            <ScrollReveal delay={0.2}>
              <motion.div
                className={cn(
                  "p-6 md:p-8 rounded-2xl md:rounded-3xl border backdrop-blur-sm transition-all duration-500",
                  "bg-gradient-to-br from-card/80 to-card/40",
                  submitState === "success"
                    ? "border-accent/50 shadow-[0_0_60px_hsl(var(--accent)/0.2)]"
                    : "border-border/50"
                )}
              >
                <AnimatePresence mode="wait">
                  {submitState === "success" ? (
                    <motion.div
                      key="success"
                      initial={{ opacity: 0, scale: 0.95 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.95 }}
                      className="py-16 text-center"
                    >
                      <motion.div
                        initial={{ scale: 0 }}
                        animate={{ scale: 1 }}
                        transition={{ type: "spring", stiffness: 200 }}
                        className="w-20 h-20 mx-auto mb-6 rounded-full bg-accent/20 flex items-center justify-center"
                      >
                        <CheckCircle className="w-10 h-10 text-accent" />
                      </motion.div>
                      <h3 className="font-heading text-2xl font-bold mb-2">Connection Established</h3>
                      <p className="text-muted-foreground">We'll be in touch within 24 hours.</p>
                    </motion.div>
                  ) : (
                    <motion.form
                      key="form"
                      onSubmit={handleSubmit}
                      className="space-y-5"
                    >
                      <div className="grid sm:grid-cols-2 gap-4">
                        <div className="space-y-2">
                          <label className="text-sm font-medium flex items-center gap-2">
                            Name <span className="text-destructive">*</span>
                            {touched.name && isFieldValid("name") && <Check className="w-3 h-3 text-accent" />}
                          </label>
                          <Input
                            placeholder="Your name"
                            value={formData.name}
                            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                            onBlur={() => handleBlur("name")}
                            disabled={isFormDisabled}
                            className={cn(
                              "bg-background/50 border-border/50 focus:border-primary",
                              touched.name && errors.name && "border-destructive",
                              touched.name && isFieldValid("name") && "border-accent/50"
                            )}
                          />
                          {touched.name && errors.name && (
                            <p className="text-xs text-destructive flex items-center gap-1">
                              <AlertCircle className="w-3 h-3" /> {errors.name}
                            </p>
                          )}
                        </div>
                        <div className="space-y-2">
                          <label className="text-sm font-medium flex items-center gap-2">
                            Email <span className="text-destructive">*</span>
                            {touched.email && isFieldValid("email") && <Check className="w-3 h-3 text-accent" />}
                          </label>
                          <Input
                            type="email"
                            placeholder="you@company.com"
                            value={formData.email}
                            onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                            onBlur={() => handleBlur("email")}
                            disabled={isFormDisabled}
                            className={cn(
                              "bg-background/50 border-border/50 focus:border-primary",
                              touched.email && errors.email && "border-destructive",
                              touched.email && isFieldValid("email") && "border-accent/50"
                            )}
                          />
                          {touched.email && errors.email && (
                            <p className="text-xs text-destructive flex items-center gap-1">
                              <AlertCircle className="w-3 h-3" /> {errors.email}
                            </p>
                          )}
                        </div>
                      </div>

                      <div className="grid sm:grid-cols-2 gap-4">
                        <div className="space-y-2">
                          <label className="text-sm font-medium flex items-center gap-2">
                            Phone <span className="text-destructive">*</span>
                            {touched.phone && isFieldValid("phone") && <Check className="w-3 h-3 text-accent" />}
                          </label>
                          <Input
                            type="tel"
                            placeholder="+91 XXXXX XXXXX"
                            value={formData.phone}
                            onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                            onBlur={() => handleBlur("phone")}
                            disabled={isFormDisabled}
                            className={cn(
                              "bg-background/50 border-border/50 focus:border-primary",
                              touched.phone && errors.phone && "border-destructive",
                              touched.phone && isFieldValid("phone") && "border-accent/50"
                            )}
                          />
                        </div>
                        <div className="space-y-2">
                          <label className="text-sm font-medium">Project Type <span className="text-destructive">*</span></label>
                          <Select
                            value={formData.projectType}
                            onValueChange={(value) => {
                              setFormData({ ...formData, projectType: value });
                              setTouched({ ...touched, projectType: true });
                            }}
                            disabled={isFormDisabled}
                          >
                            <SelectTrigger className="bg-background/50 border-border/50">
                              <SelectValue placeholder="Select type" />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="Web App">Web Application</SelectItem>
                              <SelectItem value="Mobile App">Mobile App</SelectItem>
                              <SelectItem value="AI Integration">AI Integration</SelectItem>
                              <SelectItem value="E-commerce">E-commerce</SelectItem>
                              <SelectItem value="Consulting">Consulting</SelectItem>
                              <SelectItem value="Other">Other</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>
                      </div>

                      {formData.projectType === "Other" && (
                        <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} className="space-y-2">
                          <label className="text-sm font-medium">Specify Project Type</label>
                          <Input
                            placeholder="Describe your project type"
                            value={formData.customProjectType}
                            onChange={(e) => setFormData({ ...formData, customProjectType: e.target.value })}
                            disabled={isFormDisabled}
                            className="bg-background/50 border-border/50"
                          />
                        </motion.div>
                      )}

                      <div className="space-y-2">
                        <label className="text-sm font-medium">Budget Range</label>
                        <Select
                          value={formData.budget}
                          onValueChange={(value) => setFormData({ ...formData, budget: value })}
                          disabled={isFormDisabled}
                        >
                          <SelectTrigger className="bg-background/50 border-border/50">
                            <SelectValue placeholder="Select budget range" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="< ₹50K">{"< ₹50,000"}</SelectItem>
                            <SelectItem value="₹50K - ₹2L">₹50,000 - ₹2,00,000</SelectItem>
                            <SelectItem value="₹2L - ₹5L">₹2,00,000 - ₹5,00,000</SelectItem>
                            <SelectItem value="₹5L+">₹5,00,000+</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>

                      <div className="space-y-2">
                        <label className="text-sm font-medium flex items-center gap-2">
                          Message <span className="text-destructive">*</span>
                          {touched.message && isFieldValid("message") && <Check className="w-3 h-3 text-accent" />}
                        </label>
                        <Textarea
                          placeholder="Tell us about your project, goals, and timeline..."
                          value={formData.message}
                          onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                          onBlur={() => handleBlur("message")}
                          disabled={isFormDisabled}
                          className={cn(
                            "min-h-[120px] bg-background/50 border-border/50 focus:border-primary resize-none",
                            touched.message && errors.message && "border-destructive",
                            touched.message && isFieldValid("message") && "border-accent/50"
                          )}
                        />
                        {touched.message && errors.message && (
                          <p className="text-xs text-destructive flex items-center gap-1">
                            <AlertCircle className="w-3 h-3" /> {errors.message}
                          </p>
                        )}
                      </div>

                      <Button
                        type="submit"
                        disabled={isFormDisabled}
                        className="w-full h-12 bg-primary hover:bg-primary/90 text-primary-foreground rounded-xl font-semibold group"
                      >
                        {submitState === "processing" ? (
                          <span className="flex items-center gap-2">
                            <Loader2 className="w-4 h-4 animate-spin" />
                            Processing...
                          </span>
                        ) : submitState === "rate-limited" ? (
                          <span className="flex items-center gap-2">
                            <Clock className="w-4 h-4" />
                            Try again in {rateLimitCountdown}s
                          </span>
                        ) : (
                          <span className="flex items-center gap-2">
                            Initialize Project
                            <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                          </span>
                        )}
                      </Button>
                    </motion.form>
                  )}
                </AnimatePresence>
              </motion.div>
            </ScrollReveal>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Contact;
