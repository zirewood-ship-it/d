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
import { Terminal, Zap, CheckCircle, Clock, AlertCircle, Check, Loader2 } from "lucide-react";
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

// Animated input wrapper with validation states
interface ValidatedInputProps {
  label: string;
  error?: string;
  touched?: boolean;
  valid?: boolean;
  required?: boolean;
  children: React.ReactNode;
  hint?: string;
}

const ValidatedInput = ({ label, error, touched, valid, required, children, hint }: ValidatedInputProps) => {
  const showError = touched && error;
  const showValid = touched && valid && !error;

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <label className="text-sm font-medium text-foreground">
          {label}
          {required && <span className="text-destructive ml-1">*</span>}
        </label>
        <AnimatePresence mode="wait">
          {showError && (
            <motion.span
              key="error"
              initial={{ opacity: 0, x: 10 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -10 }}
              className="text-xs text-destructive flex items-center gap-1"
            >
              <AlertCircle className="w-3 h-3" />
              {error}
            </motion.span>
          )}
          {showValid && (
            <motion.span
              key="valid"
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.8 }}
              className="text-xs text-accent flex items-center gap-1"
            >
              <Check className="w-3 h-3" />
              Valid
            </motion.span>
          )}
        </AnimatePresence>
      </div>
      <div className="relative">
        {children}
        <AnimatePresence>
          {showValid && (
            <motion.div
              initial={{ opacity: 0, scale: 0 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0 }}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-accent"
            >
              <Check className="w-4 h-4" />
            </motion.div>
          )}
        </AnimatePresence>
      </div>
      {hint && !showError && (
        <p className="text-xs text-muted-foreground">{hint}</p>
      )}
    </div>
  );
};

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

  // Real-time validation
  const errors = useMemo<FieldErrors>(() => {
    const result: FieldErrors = {};
    
    // Validate each field individually for real-time feedback
    if (touched.name) {
      const nameResult = z.string().trim().min(1, "Name is required").max(100).safeParse(formData.name);
      if (!nameResult.success) result.name = nameResult.error.errors[0].message;
    }

    if (touched.email) {
      const emailResult = z.string().trim().email("Please enter a valid email").safeParse(formData.email);
      if (!emailResult.success) result.email = emailResult.error.errors[0].message;
    }

    if (touched.phone) {
      const phoneResult = z.string().trim().min(10, "Phone number must be at least 10 digits").max(20).safeParse(formData.phone);
      if (!phoneResult.success) result.phone = phoneResult.error.errors[0].message;
    }

    if (touched.projectType && !formData.projectType) {
      result.projectType = "Please select a project type";
    }

    if (touched.customProjectType && formData.projectType === "Other" && !formData.customProjectType.trim()) {
      result.customProjectType = "Please specify your project type";
    }

    if (touched.message) {
      const messageResult = z.string().trim().min(10, "Message must be at least 10 characters").max(1000).safeParse(formData.message);
      if (!messageResult.success) result.message = messageResult.error.errors[0].message;
    }

    return result;
  }, [formData, touched]);

  // Check if field is valid
  const isFieldValid = (field: FormField): boolean => {
    if (!touched[field]) return false;
    if (errors[field]) return false;
    
    switch (field) {
      case "name":
        return formData.name.trim().length > 0;
      case "email":
        return z.string().email().safeParse(formData.email).success;
      case "phone":
        return formData.phone.trim().length >= 10;
      case "projectType":
        return formData.projectType.length > 0;
      case "message":
        return formData.message.trim().length >= 10;
      default:
        return true;
    }
  };

  // Mark field as touched on blur
  const handleBlur = (field: FormField) => {
    setTouched((prev) => ({ ...prev, [field]: true }));
  };

  // Countdown timer for rate limit
  useEffect(() => {
    if (rateLimitCountdown <= 0) {
      if (submitState === "rate-limited") {
        setSubmitState("idle");
      }
      return;
    }

    const timer = setInterval(() => {
      setRateLimitCountdown((prev) => prev - 1);
    }, 1000);

    return () => clearInterval(timer);
  }, [rateLimitCountdown, submitState]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    // Touch all fields to show errors
    setTouched({
      name: true,
      email: true,
      phone: true,
      projectType: true,
      message: true,
      customProjectType: formData.projectType === "Other",
    });

    // Validate custom project type if "Other" is selected
    if (formData.projectType === "Other" && !formData.customProjectType.trim()) {
      toast({
        title: "Validation Error",
        description: "Please specify your project type",
        variant: "destructive",
      });
      return;
    }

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
      const projectTypeValue = formData.projectType === "Other" 
        ? formData.customProjectType.trim()
        : formData.projectType;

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

      // Trigger email notification
      const { error: emailError } = await supabase.functions.invoke("send-email", {
        body: contactData,
      });

      if (emailError) {
        if (emailError.message?.includes("rate limit") || emailError.message?.includes("Too many") || emailError.message?.includes("429")) {
          setRateLimitCountdown(RATE_LIMIT_DURATION);
          setSubmitState("rate-limited");
          toast({
            title: "Rate Limit Reached",
            description: "You've submitted too many requests. Please wait before trying again.",
            variant: "destructive",
          });
          return;
        }
        console.error("Email notification failed:", emailError);
      }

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
          phone: "",
          projectType: "",
          customProjectType: "",
          budget: "",
          message: "",
        });
        setTouched({});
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
          <motion.span 
            className="flex items-center gap-2"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
          >
            <Loader2 className="w-5 h-5 animate-spin" />
            Processing...
          </motion.span>
        );
      case "success":
        return (
          <motion.span 
            className="flex items-center gap-2"
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ type: "spring", stiffness: 300 }}
          >
            <CheckCircle className="w-5 h-5" />
            Request Encrypted & Queued
          </motion.span>
        );
      case "rate-limited":
        return (
          <span className="flex items-center gap-2">
            <Clock className="w-5 h-5" />
            Try again in {rateLimitCountdown}s
          </span>
        );
      default:
        return "Initialize Project";
    }
  };

  const isFormDisabled = submitState !== "idle";

  return (
    <section id="contact" className="section-spacing bg-background">
      <div className="section-container">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 md:gap-12 lg:gap-16 items-start lg:items-center">
          {/* Left Side - Copy */}
          <ScrollReveal>
            <div className="space-y-4 sm:space-y-6 lg:space-y-8 text-center lg:text-left">
              <motion.div 
                className="inline-flex items-center gap-2 px-3 py-1.5 sm:px-4 sm:py-2 rounded-full border border-primary/30 bg-primary/5 text-primary"
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
              >
                <Terminal className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                <span className="text-xs sm:text-sm font-medium font-heading">Project Initiation Protocol</span>
              </motion.div>

              <h2 className="font-heading text-fluid-2xl md:text-fluid-3xl font-bold text-foreground leading-tight">
                Ready to{" "}
                <span className="text-gradient">Scale?</span>
              </h2>

              <p className="text-fluid-base text-muted-foreground leading-relaxed max-w-md mx-auto lg:mx-0">
                We don't sell hours. We sell outcomes. If you are ready to build a 
                future-proof ecosystem, initialize the request below.
              </p>

              <div className="flex items-center justify-center lg:justify-start gap-4 pt-2 sm:pt-4">
                <motion.div 
                  className="flex items-center gap-2 text-muted-foreground"
                  initial={{ opacity: 0, x: -20 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.3 }}
                >
                  <Zap className="w-4 h-4 sm:w-5 sm:h-5 text-accent" />
                  <span className="text-xs sm:text-sm">Response within 24 hours</span>
                </motion.div>
              </div>
            </div>
          </ScrollReveal>

          {/* Right Side - Form */}
          <ScrollReveal delay={0.2}>
            <motion.div 
              className={cn(
                "glassmorphism p-5 sm:p-6 md:p-8 rounded-xl sm:rounded-2xl border transition-all duration-500",
                submitState === "success" 
                  ? "border-accent/50 shadow-[0_0_40px_hsl(var(--accent)/0.2)]" 
                  : "border-border"
              )}
              layout
            >
              <AnimatePresence mode="wait">
                {submitState === "success" ? (
                  <motion.div
                    key="success"
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.9 }}
                    className="py-12 text-center"
                  >
                    <motion.div
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      transition={{ type: "spring", stiffness: 200, delay: 0.1 }}
                      className="w-20 h-20 mx-auto mb-6 rounded-full bg-accent/20 flex items-center justify-center"
                    >
                      <CheckCircle className="w-10 h-10 text-accent" />
                    </motion.div>
                    <motion.h3
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.2 }}
                      className="font-heading text-2xl font-bold text-foreground mb-2"
                    >
                      Connection Established
                    </motion.h3>
                    <motion.p
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.3 }}
                      className="text-muted-foreground"
                    >
                      We'll be in touch within 24 hours.
                    </motion.p>
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: "100%" }}
                      transition={{ duration: 3, ease: "linear" }}
                      className="h-1 bg-accent/30 mt-8 rounded-full mx-auto max-w-xs"
                    >
                      <motion.div
                        initial={{ width: "0%" }}
                        animate={{ width: "100%" }}
                        transition={{ duration: 3, ease: "linear" }}
                        className="h-full bg-accent rounded-full"
                      />
                    </motion.div>
                  </motion.div>
                ) : (
                  <motion.form 
                    key="form"
                    onSubmit={handleSubmit} 
                    className="space-y-6"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                  >
                    <div className="grid sm:grid-cols-2 gap-4">
                      <ValidatedInput
                        label="Name"
                        required
                        error={errors.name}
                        touched={touched.name}
                        valid={isFieldValid("name")}
                      >
                        <Input
                          placeholder="Your name"
                          value={formData.name}
                          onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                          onBlur={() => handleBlur("name")}
                          maxLength={100}
                          disabled={isFormDisabled}
                          className={cn(
                            "bg-surface border-border focus:border-primary transition-all pr-10",
                            touched.name && errors.name && "border-destructive focus:border-destructive",
                            touched.name && isFieldValid("name") && "border-accent/50"
                          )}
                        />
                      </ValidatedInput>
                      <ValidatedInput
                        label="Email"
                        required
                        error={errors.email}
                        touched={touched.email}
                        valid={isFieldValid("email")}
                      >
                        <Input
                          type="email"
                          placeholder="you@company.com"
                          value={formData.email}
                          onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                          onBlur={() => handleBlur("email")}
                          maxLength={255}
                          disabled={isFormDisabled}
                          className={cn(
                            "bg-surface border-border focus:border-primary transition-all pr-10",
                            touched.email && errors.email && "border-destructive focus:border-destructive",
                            touched.email && isFieldValid("email") && "border-accent/50"
                          )}
                        />
                      </ValidatedInput>
                    </div>

                    <ValidatedInput 
                      label="Phone Number" 
                      required
                      error={errors.phone}
                      touched={touched.phone}
                      valid={isFieldValid("phone")}
                    >
                      <Input
                        type="tel"
                        placeholder="+91 XXXXX XXXXX"
                        value={formData.phone}
                        onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                        onBlur={() => handleBlur("phone")}
                        disabled={isFormDisabled}
                        className={cn(
                          "bg-surface border-border focus:border-primary transition-all pr-10",
                          touched.phone && errors.phone && "border-destructive focus:border-destructive",
                          touched.phone && isFieldValid("phone") && "border-accent/50"
                        )}
                      />
                    </ValidatedInput>

                    <ValidatedInput
                      label="Project Type"
                      required
                      error={errors.projectType}
                      touched={touched.projectType}
                      valid={isFieldValid("projectType")}
                    >
                      <Select
                        value={formData.projectType}
                        onValueChange={(value) => {
                          setFormData({ ...formData, projectType: value, customProjectType: "" });
                          setTouched((prev) => ({ ...prev, projectType: true }));
                        }}
                        disabled={isFormDisabled}
                      >
                        <SelectTrigger 
                          className={cn(
                            "bg-surface border-border",
                            touched.projectType && errors.projectType && "border-destructive",
                            touched.projectType && isFieldValid("projectType") && "border-accent/50"
                          )}
                          onBlur={() => handleBlur("projectType")}
                        >
                          <SelectValue placeholder="Select project type" />
                        </SelectTrigger>
                        <SelectContent className="bg-card border-border">
                          <SelectItem value="E-Commerce">E-Commerce</SelectItem>
                          <SelectItem value="SaaS / Web App">SaaS / Web App</SelectItem>
                          <SelectItem value="Corporate System">Corporate System</SelectItem>
                          <SelectItem value="Legacy Modernization">Legacy Modernization</SelectItem>
                          <SelectItem value="Etsy Shop">Etsy Shop Optimization</SelectItem>
                          <SelectItem value="Other">Other</SelectItem>
                        </SelectContent>
                      </Select>
                    </ValidatedInput>

                    <AnimatePresence>
                      {formData.projectType === "Other" && (
                        <motion.div
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: "auto", opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          transition={{ duration: 0.2 }}
                        >
                          <ValidatedInput
                            label="Please specify project type"
                            required
                            error={errors.customProjectType}
                            touched={touched.customProjectType}
                          >
                            <Input
                              placeholder="Describe your project type"
                              value={formData.customProjectType}
                              onChange={(e) => setFormData({ ...formData, customProjectType: e.target.value })}
                              onBlur={() => handleBlur("customProjectType")}
                              disabled={isFormDisabled}
                              className={cn(
                                "bg-surface border-border focus:border-primary",
                                touched.customProjectType && errors.customProjectType && "border-destructive"
                              )}
                            />
                          </ValidatedInput>
                        </motion.div>
                      )}
                    </AnimatePresence>

                    <ValidatedInput label="Budget Range (INR)" hint="Optional - Helps us scope the project">
                      <Input
                        placeholder="e.g., ₹50,000 - ₹2,00,000"
                        value={formData.budget}
                        onChange={(e) => setFormData({ ...formData, budget: e.target.value })}
                        disabled={isFormDisabled}
                        className="bg-surface border-border focus:border-primary"
                      />
                    </ValidatedInput>

                    <ValidatedInput
                      label="Message"
                      required
                      error={errors.message}
                      touched={touched.message}
                      valid={isFieldValid("message")}
                      hint={`${formData.message.length}/1000 characters`}
                    >
                      <Textarea
                        placeholder="Briefly describe the mission..."
                        value={formData.message}
                        onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                        onBlur={() => handleBlur("message")}
                        maxLength={1000}
                        disabled={isFormDisabled}
                        rows={4}
                        className={cn(
                          "bg-surface border-border focus:border-primary resize-none",
                          touched.message && errors.message && "border-destructive focus:border-destructive",
                          touched.message && isFieldValid("message") && "border-accent/50"
                        )}
                      />
                    </ValidatedInput>

                    <motion.div
                      whileHover={!isFormDisabled ? { scale: 1.01 } : undefined}
                      whileTap={!isFormDisabled ? { scale: 0.99 } : undefined}
                    >
                      <Button
                        type="submit"
                        disabled={isFormDisabled}
                        className={cn(
                          "w-full font-heading font-semibold py-4 md:py-6 text-lg transition-all duration-300",
                          submitState === "rate-limited"
                            ? "bg-destructive/20 text-destructive border border-destructive/30 cursor-not-allowed"
                            : "bg-primary hover:bg-primary/90 text-primary-foreground hover:shadow-[0_0_30px_hsl(var(--primary)/0.4)]"
                        )}
                      >
                        {getButtonContent()}
                      </Button>
                    </motion.div>
                  </motion.form>
                )}
              </AnimatePresence>
            </motion.div>
          </ScrollReveal>
        </div>
      </div>
    </section>
  );
};

export default Contact;