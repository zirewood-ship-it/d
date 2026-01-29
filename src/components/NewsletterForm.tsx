import { useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useToast } from "@/hooks/use-toast";
import { Loader2, Mail, CheckCircle2 } from "lucide-react";

export default function NewsletterForm({ variant = "default" }: { variant?: "default" | "minimal" }) {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const { toast } = useToast();

  const handleSubscribe = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) return;

    setLoading(true);
    try {
      const { error } = await (supabase
        .from("subscribers" as any) as any)
        .insert([{ email }]);

      if (error) {
        if (error.code === "23505") { // Unique violation code
          toast({ title: "Already Subscribed", description: "This email is already on our list." });
        } else {
          throw error;
        }
      } else {
        setSuccess(true);
        toast({ title: "Subscribed!", description: "Welcome to our newsletter." });
        setEmail("");
      }
    } catch (error) {
      toast({ title: "Error", description: "Something went wrong. Try again.", variant: "destructive" });
    } finally {
      setLoading(false);
    }
  };

  if (success) {
    return (
      <div className={`flex items-center gap-2 text-green-600 bg-green-50 p-3 rounded-lg border border-green-100 ${variant === "minimal" ? "text-sm" : ""}`}>
        <CheckCircle2 className="h-5 w-5" />
        <span className="font-medium">Thanks for subscribing!</span>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubscribe} className={`relative ${variant === "default" ? "max-w-sm" : "w-full"}`}>
      <div className="flex gap-2">
        <div className="relative flex-1">
          <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input 
            type="email" 
            placeholder="Enter your email" 
            className="pl-9"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
        </div>
        <Button type="submit" disabled={loading}>
          {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : "Join"}
        </Button>
      </div>
      {variant === "default" && (
        <p className="text-xs text-muted-foreground mt-2">
          We respect your inbox. No spam, ever.
        </p>
      )}
    </form>
  );
}