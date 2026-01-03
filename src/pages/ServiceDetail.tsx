import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { motion } from "framer-motion";
import { ArrowLeft, CheckCircle, ArrowRight, Palette, Code2, Smartphone, TrendingUp, Bot, Server, Tag } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import SEO from "@/components/SEO";

const iconMap: Record<string, React.ElementType> = {
  Palette,
  Code2,
  Smartphone,
  TrendingUp,
  Bot,
  Server,
  Tag,
};

interface Service {
  id: string;
  title: string;
  description: string | null;
  icon_name: string;
  focus_text: string | null;
  features: string[] | null;
}

const ServiceDetail = () => {
  const { slug } = useParams<{ slug: string }>();
  const [service, setService] = useState<Service | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchService = async () => {
      if (!slug) return;

      // Convert slug back to title format for matching
      const titleFromSlug = slug
        .split("-")
        .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
        .join(" ");

      const { data, error } = await supabase
        .from("services")
        .select("*")
        .order("created_at", { ascending: true });

      if (!error && data) {
        // Find service by matching slug pattern
        const matchedService = data.find((s) => {
          const serviceSlug = s.title
            .toLowerCase()
            .replace(/[^a-z0-9\s]/g, "")
            .replace(/\s+/g, "-");
          return serviceSlug.includes(slug) || slug.includes(serviceSlug.split("-")[0]);
        });
        setService(matchedService || null);
      }
      setLoading(false);
    };

    fetchService();
  }, [slug]);

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="animate-pulse text-muted-foreground">Loading...</div>
      </div>
    );
  }

  if (!service) {
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <div className="container mx-auto px-6 pt-32 text-center">
          <h1 className="font-heading text-4xl font-bold mb-4">Service Not Found</h1>
          <Link to="/#services" className="text-primary hover:underline">
            ← Back to Services
          </Link>
        </div>
      </div>
    );
  }

  const Icon = iconMap[service.icon_name] || Code2;
  const features = service.features || [];

  return (
    <div className="min-h-screen bg-background">
      <SEO
        title={`${service.title} | Our Services`}
        description={service.description || `Learn about our ${service.title} services. ${service.focus_text || ""}`}
        canonical={`/services/${slug}`}
      />
      <Navbar />

      {/* Hero Section */}
      <section className="pt-32 pb-16 relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-background via-background to-primary/5" />
        <div className="absolute top-1/4 right-1/4 w-96 h-96 bg-primary/10 rounded-full blur-3xl" />

        <div className="container mx-auto px-6 relative z-10">
          <Link
            to="/#services"
            className="inline-flex items-center gap-2 text-muted-foreground hover:text-foreground mb-8 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Services
          </Link>

          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="flex flex-col md:flex-row items-start gap-8"
          >
            <div
              className="w-20 h-20 rounded-2xl bg-primary/10 flex items-center justify-center flex-shrink-0"
              style={{
                boxShadow: "0 0 40px hsl(var(--primary) / 0.3)",
              }}
            >
              <Icon className="w-10 h-10 text-primary" />
            </div>

            <div>
              <h1 className="font-heading text-4xl md:text-5xl lg:text-6xl font-bold mb-4">
                {service.title}
              </h1>
              {service.focus_text && (
                <p className="text-xl md:text-2xl text-primary/80 font-medium">
                  {service.focus_text}
                </p>
              )}
            </div>
          </motion.div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-16">
        <div className="container mx-auto px-6">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
          >
            <h2 className="font-heading text-2xl md:text-3xl font-bold mb-8">
              What's <span className="text-gradient">Included</span>
            </h2>

            <div className="grid gap-4 md:gap-6">
              {features.map((feature, index) => (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.4, delay: 0.3 + index * 0.1 }}
                  className="flex items-start gap-4 p-6 rounded-xl bg-card border border-border hover:border-primary/30 transition-all duration-300"
                >
                  <CheckCircle className="w-6 h-6 text-emerald-500 flex-shrink-0 mt-0.5" />
                  <div>
                    <p className="text-lg text-foreground font-medium">{feature}</p>
                  </div>
                </motion.div>
              ))}
            </div>
          </motion.div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-16">
        <div className="container mx-auto px-6">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.4 }}
            className="text-center p-12 rounded-2xl glassmorphism border border-primary/20"
          >
            <h2 className="font-heading text-3xl md:text-4xl font-bold mb-4">
              Ready to Get Started?
            </h2>
            <p className="text-muted-foreground mb-8 max-w-xl mx-auto">
              Let's discuss how this service can transform your business.
            </p>
            <a
              href="/#contact"
              className="inline-flex items-center justify-center gap-2 px-8 py-4 bg-primary text-primary-foreground rounded-lg font-semibold hover:bg-primary/90 transition-all duration-300 glow-card group"
            >
              Book This Service
              <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
            </a>
          </motion.div>
        </div>
      </section>

      <Footer />
    </div>
  );
};

export default ServiceDetail;
