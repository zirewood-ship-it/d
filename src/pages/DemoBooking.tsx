import { useState, useMemo } from "react";
import { useSearchParams } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { format, addDays, isBefore, startOfDay } from "date-fns";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Calendar as CalendarComponent } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { Terminal, Calendar, CheckCircle, Clock, AlertCircle, Check, Loader2, ArrowLeft, CalendarIcon } from "lucide-react";
import { z } from "zod";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import NoiseOverlay from "@/components/NoiseOverlay";
import SEO from "@/components/SEO";
import { cn } from "@/lib/utils";
import { Link } from "react-router-dom";

const demoSchema = z.object({
  name: z.string().trim().min(1, "Name is required").max(100, "Name must be less than 100 characters"),
  email: z.string().trim().email("Please enter a valid email").max(255, "Email is too long"),
  phone: z.string().trim().min(10, "Phone number must be at least 10 digits").max(20, "Phone number is too long"),
  company: z.string().trim().max(100, "Company name is too long").optional(),
  preferredDate: z.date().optional(),
  preferredTime: z.string().optional(),
  message: z.string().trim().min(10, "Message must be at least 10 characters").max(1000, "Message must be less than 1000 characters"),
});

const TIME_SLOTS = [
  "09:00 AM", "10:00 AM", "11:00 AM", "12:00 PM",
  "02:00 PM", "03:00 PM", "04:00 PM", "05:00 PM"
];

type FormField = "name" | "email" | "phone" | "company" | "message" | "preferredDate" | "preferredTime";
type FieldErrors = Partial<Record<FormField, string>>;
type FieldTouched = Partial<Record<FormField, boolean>>;
type SubmitState = "idle" | "processing" | "success" | "rate-limited";

const RATE_LIMIT_DURATION = 60;

interface ValidatedInputProps {
  label: string;
  error?: string;
  touched?: boolean;
  valid?: boolean;
  required?: boolean;
  children: React.ReactNode;
}

const ValidatedInput = ({ label, error, touched, valid, required, children }: ValidatedInputProps) => {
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
    </div>
  );
};

const DemoBooking = () => {
  const { toast } = useToast();
  const [searchParams] = useSearchParams();
  const projectName = searchParams.get("project") || "";
  
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    company: "",
    preferredDate: undefined as Date | undefined,
    preferredTime: "",
    message: projectName ? `I'm interested in a demo for ${projectName}. ` : "",
  });
  const [touched, setTouched] = useState<FieldTouched>({});
  const [submitState, setSubmitState] = useState<SubmitState>("idle");
  const [rateLimitCountdown, setRateLimitCountdown] = useState(0);
  const [datePickerOpen, setDatePickerOpen] = useState(false);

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
      const phoneResult = z.string().trim().min(10, "Phone number must be at least 10 digits").max(20).safeParse(formData.phone);
      if (!phoneResult.success) result.phone = phoneResult.error.errors[0].message;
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
      case "name":
        return formData.name.trim().length > 0;
      case "email":
        return z.string().email().safeParse(formData.email).success;
      case "phone":
        return formData.phone.trim().length >= 10;
      case "message":
        return formData.message.trim().length >= 10;
      case "company":
        return true;
      default:
        return true;
    }
  };

  const handleBlur = (field: FormField) => {
    setTouched((prev) => ({ ...prev, [field]: true }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    setTouched({
      name: true,
      email: true,
      phone: true,
      message: true,
    });

    const validation = demoSchema.safeParse(formData);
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
      const preferredDateTime = formData.preferredDate 
        ? `${format(formData.preferredDate, "PPP")}${formData.preferredTime ? ` at ${formData.preferredTime}` : ""}`
        : null;
      
      const messageWithDateTime = preferredDateTime 
        ? `${formData.message.trim()}\n\nPreferred Demo Time: ${preferredDateTime}`
        : formData.message.trim();

      const contactData = {
        name: formData.name.trim(),
        email: formData.email.trim(),
        phone_number: formData.phone.trim(),
        project_type: `Demo Request${projectName ? ` - ${projectName}` : ""}`,
        budget: formData.company.trim() || null,
        message: messageWithDateTime,
      };

      const { error } = await supabase.from("contacts").insert(contactData);

      if (error) throw error;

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
      }

      setSubmitState("success");

      toast({
        title: "Demo Request Sent!",
        description: "We'll contact you shortly to schedule your demo.",
      });

      setTimeout(() => {
        setFormData({
          name: "",
          email: "",
          phone: "",
          company: "",
          preferredDate: undefined,
          preferredTime: "",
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
          <motion.span className="flex items-center gap-2" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
            <Loader2 className="w-5 h-5 animate-spin" />
            Scheduling...
          </motion.span>
        );
      case "success":
        return (
          <motion.span 
            className="flex items-center gap-2"
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
          >
            <CheckCircle className="w-5 h-5" />
            Demo Request Sent!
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
        return (
          <span className="flex items-center gap-2">
            <Calendar className="w-5 h-5" />
            Book Demo
          </span>
        );
    }
  };

  const isFormDisabled = submitState !== "idle";

  return (
    <>
      <SEO
        title={`Book a Demo${projectName ? ` - ${projectName}` : ""} | Codaptive`}
        description="Schedule a personalized demo of our projects and services. See how our solutions can help your business grow."
        canonical="/demo"
      />
      <NoiseOverlay />
      <div className="min-h-screen bg-background transition-colors duration-500">
        <Navbar />
        <main className="pt-24 pb-16">
          <div className="container mx-auto px-6">
            <Link 
              to="/#portfolio"
              className="inline-flex items-center gap-2 text-muted-foreground hover:text-foreground transition-colors mb-8"
            >
              <ArrowLeft className="w-4 h-4" />
              Back to Portfolio
            </Link>

            <div className="max-w-2xl mx-auto">
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="text-center mb-12"
              >
                <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-primary/30 bg-primary/5 text-primary mb-6">
                  <Terminal className="w-4 h-4" />
                  <span className="text-sm font-medium font-heading">Demo Booking</span>
                </div>

                <h1 className="font-heading text-4xl md:text-5xl font-bold text-foreground mb-4">
                  {projectName ? (
                    <>
                      Book a Demo for{" "}
                      <span className="text-gradient">{projectName}</span>
                    </>
                  ) : (
                    <>
                      Schedule Your{" "}
                      <span className="text-gradient">Demo</span>
                    </>
                  )}
                </h1>

                <p className="text-lg text-muted-foreground max-w-md mx-auto">
                  Get a personalized walkthrough of our solutions and see how we can help transform your business.
                </p>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 }}
                className={cn(
                  "glassmorphism p-8 rounded-2xl border transition-all duration-500",
                  submitState === "success" 
                    ? "border-accent/50 shadow-[0_0_40px_hsl(var(--accent)/0.2)]" 
                    : "border-border"
                )}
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
                      <h3 className="font-heading text-2xl font-bold text-foreground mb-2">
                        Demo Scheduled!
                      </h3>
                      <p className="text-muted-foreground">
                        We'll reach out within 24 hours to confirm your demo time.
                      </p>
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

                      <div className="grid sm:grid-cols-2 gap-4">
                        <ValidatedInput
                          label="Phone"
                          required
                          error={errors.phone}
                          touched={touched.phone}
                          valid={isFieldValid("phone")}
                        >
                          <Input
                            type="tel"
                            placeholder="+91 98765 43210"
                            value={formData.phone}
                            onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                            onBlur={() => handleBlur("phone")}
                            maxLength={20}
                            disabled={isFormDisabled}
                            className={cn(
                              "bg-surface border-border focus:border-primary transition-all pr-10",
                              touched.phone && errors.phone && "border-destructive focus:border-destructive",
                              touched.phone && isFieldValid("phone") && "border-accent/50"
                            )}
                          />
                        </ValidatedInput>

                        <ValidatedInput
                          label="Company (Optional)"
                          error={errors.company}
                          touched={touched.company}
                          valid={isFieldValid("company")}
                        >
                          <Input
                            placeholder="Your company name"
                            value={formData.company}
                            onChange={(e) => setFormData({ ...formData, company: e.target.value })}
                            onBlur={() => handleBlur("company")}
                            maxLength={100}
                            disabled={isFormDisabled}
                            className="bg-surface border-border focus:border-primary transition-all"
                          />
                        </ValidatedInput>
                      </div>

                      {/* Date & Time Picker */}
                      <div className="grid sm:grid-cols-2 gap-4">
                        <div className="space-y-2">
                          <label className="text-sm font-medium text-foreground">
                            Preferred Date (Optional)
                          </label>
                          <Popover open={datePickerOpen} onOpenChange={setDatePickerOpen}>
                            <PopoverTrigger asChild>
                              <Button
                                variant="outline"
                                disabled={isFormDisabled}
                                className={cn(
                                  "w-full justify-start text-left font-normal bg-surface border-border hover:bg-surface/80",
                                  !formData.preferredDate && "text-muted-foreground"
                                )}
                              >
                                <CalendarIcon className="mr-2 h-4 w-4" />
                                {formData.preferredDate ? format(formData.preferredDate, "PPP") : "Pick a date"}
                              </Button>
                            </PopoverTrigger>
                            <PopoverContent className="w-auto p-0" align="start">
                              <CalendarComponent
                                mode="single"
                                selected={formData.preferredDate}
                                onSelect={(date) => {
                                  setFormData({ ...formData, preferredDate: date });
                                  setDatePickerOpen(false);
                                }}
                                disabled={(date) => isBefore(date, startOfDay(new Date())) || isBefore(addDays(new Date(), 30), date)}
                                initialFocus
                                className="p-3 pointer-events-auto"
                              />
                            </PopoverContent>
                          </Popover>
                        </div>

                        <div className="space-y-2">
                          <label className="text-sm font-medium text-foreground">
                            Preferred Time (Optional)
                          </label>
                          <Select
                            value={formData.preferredTime}
                            onValueChange={(value) => setFormData({ ...formData, preferredTime: value })}
                            disabled={isFormDisabled}
                          >
                            <SelectTrigger className="bg-surface border-border">
                              <SelectValue placeholder="Select a time slot" />
                            </SelectTrigger>
                            <SelectContent>
                              {TIME_SLOTS.map((slot) => (
                                <SelectItem key={slot} value={slot}>
                                  {slot}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </div>
                      </div>

                      <ValidatedInput
                        label="Message"
                        required
                        error={errors.message}
                        touched={touched.message}
                        valid={isFieldValid("message")}
                      >
                        <Textarea
                          placeholder="Tell us about your requirements..."
                          value={formData.message}
                          onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                          onBlur={() => handleBlur("message")}
                          maxLength={1000}
                          rows={4}
                          disabled={isFormDisabled}
                          className={cn(
                            "bg-surface border-border focus:border-primary transition-all resize-none",
                            touched.message && errors.message && "border-destructive focus:border-destructive",
                            touched.message && isFieldValid("message") && "border-accent/50"
                          )}
                        />
                      </ValidatedInput>

                      <Button
                        type="submit"
                        size="lg"
                        className="w-full font-heading transition-all duration-300"
                        disabled={isFormDisabled}
                      >
                        {getButtonContent()}
                      </Button>
                    </motion.form>
                  )}
                </AnimatePresence>
              </motion.div>
            </div>
          </div>
        </main>
        <Footer />
      </div>
    </>
  );
};

export default DemoBooking;
