import { useEffect, useState, useRef } from "react";
import { motion, useScroll, useTransform, useMotionValue, useSpring } from "framer-motion";
import { Target, Sparkles, Users } from "lucide-react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import TeamSection from "@/components/TeamSection";
import NoiseOverlay from "@/components/NoiseOverlay";
import ScrollToTop from "@/components/ScrollToTop";
import SEO from "@/components/SEO";
import { supabase } from "@/integrations/supabase/client";
import AdUnit from "@/components/AdUnit";

interface AboutData {
  id: string;
  headline: string;
  story_text: string | null;
  mission_statement: string | null;
  image_url: string | null;
}

const FloatingShape = ({ delay, className }: { delay: number; className: string }) => {
  const { scrollY } = useScroll();
  const y = useTransform(scrollY, [0, 1000], [0, delay * 100]);

  return (
    <motion.div style={{ y, willChange: "transform" }} className={`absolute pointer-events-none ${className}`}>
      <div className="w-24 h-24 border border-primary/20 rounded-lg rotate-45" />
    </motion.div>
  );
};

const TiltCard = ({ children, className }: { children: React.ReactNode; className?: string }) => {
  const cardRef = useRef<HTMLDivElement>(null);
  const rotateX = useMotionValue(0);
  const rotateY = useMotionValue(0);

  const springRotateX = useSpring(rotateX, { stiffness: 300, damping: 30 });
  const springRotateY = useSpring(rotateY, { stiffness: 300, damping: 30 });

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!cardRef.current) return;

    const rect = cardRef.current.getBoundingClientRect();
    const centerX = rect.left + rect.width / 2;
    const centerY = rect.top + rect.height / 2;

    const mouseX = e.clientX - centerX;
    const mouseY = e.clientY - centerY;

    rotateX.set(-mouseY / 20);
    rotateY.set(mouseX / 20);
  };

  const handleMouseLeave = () => {
    rotateX.set(0);
    rotateY.set(0);
  };

  return (
    <motion.div
      ref={cardRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      style={{
        rotateX: springRotateX,
        rotateY: springRotateY,
        transformStyle: "preserve-3d",
        perspective: 1000,
        willChange: "transform",
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
};

const About = () => {
  const [aboutData, setAboutData] = useState<AboutData | null>(null);
  const { scrollYProgress } = useScroll();
  const opacity = useTransform(scrollYProgress, [0, 0.2], [1, 0]);
  const scale = useTransform(scrollYProgress, [0, 0.2], [1, 0.95]);

  useEffect(() => {
    const fetchAboutData = async () => {
      const { data } = await supabase.from("about_page").select("*").maybeSingle();

      if (data) {
        setAboutData(data);
      } else {
        // Default data
        setAboutData({
          id: "default",
          headline: "We Are The Architects of The Digital Future.",
          story_text:
            "Codaptive Solutions is not a freelancer. We are a collective of engineering logic and creative chaos. Born from the belief that templates kill ambition, we build bespoke digital ecosystems that scale with your vision.",
          mission_statement: "To delete the gap between 'Idea' and 'Execution' for the world's most ambitious brands.",
          image_url: "https://images.unsplash.com/photo-1522071820081-009f0129c71c?auto=format&fit=crop&q=80",
        });
      }
    };

    fetchAboutData();
  }, []);

  return (
    <div className="min-h-screen bg-background relative overflow-x-hidden transition-colors duration-500">
      <SEO
        title="About Us | The Agentic Collective"
        description="Codaptive Solutions is a collective of engineering logic and creative chaos. We build bespoke digital ecosystems that scale with your vision."
        canonical="/about"
      />
      <Navbar />
      <NoiseOverlay />

      {/* Floating geometric shapes */}
      <FloatingShape delay={0.5} className="top-32 left-[10%]" />
      <FloatingShape delay={0.8} className="top-64 right-[15%]" />
      <FloatingShape delay={1.2} className="top-[40%] left-[5%]" />
      <FloatingShape delay={0.3} className="top-[60%] right-[8%]" />
      <FloatingShape delay={1} className="bottom-[20%] left-[20%]" />

      {/* Hero Section */}
      <motion.section
        style={{ opacity, scale, willChange: "transform, opacity" }}
        className="pt-32 pb-20 px-6 relative z-10"
      >
        <div className="container mx-auto text-center">
          <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8 }}>
            <span className="inline-block px-4 py-2 mb-6 text-xs font-mono uppercase tracking-widest text-primary border border-primary/30 rounded-full bg-primary/5">
              The Collective
            </span>
            <h1 className="text-4xl md:text-6xl lg:text-7xl font-heading font-bold mb-8 text-gradient leading-tight">
              {aboutData?.headline}
            </h1>
          </motion.div>
        </div>
      </motion.section>

      {/* Story & Mission Section */}
      <section className="py-20 px-6 relative z-10">
        <div className="container mx-auto">
          <div className="grid md:grid-cols-2 gap-12 items-start">
            {/* Story Card */}
            <TiltCard className="h-full">
              <motion.div
                initial={{ opacity: 0, x: -50 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.6 }}
                className="glassmorphism rounded-2xl p-8 md:p-12 border border-primary/20 h-full"
              >
                <div className="flex items-center gap-4 mb-6">
                  <div className="w-14 h-14 rounded-xl bg-primary/10 flex items-center justify-center">
                    <Users className="w-7 h-7 text-primary" />
                  </div>
                  <h2 className="text-2xl font-heading font-bold">Our Story</h2>
                </div>
                <p className="text-lg text-muted-foreground leading-relaxed">{aboutData?.story_text}</p>
              </motion.div>
            </TiltCard>

            {/* Mission Card */}
            <TiltCard className="h-full">
              <motion.div
                initial={{ opacity: 0, x: 50 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.6, delay: 0.2 }}
                className="glassmorphism rounded-2xl p-8 md:p-12 border border-accent/20 h-full"
              >
                <div className="flex items-center gap-4 mb-6">
                  <div className="w-14 h-14 rounded-xl bg-accent/10 flex items-center justify-center">
                    <Target className="w-7 h-7 text-accent" />
                  </div>
                  <h2 className="text-2xl font-heading font-bold">Our Mission</h2>
                </div>
                <p className="text-lg text-muted-foreground leading-relaxed">{aboutData?.mission_statement}</p>
              </motion.div>
            </TiltCard>
          </div>
        </div>
      </section>

      {/* Team Image Section */}
      <section className="py-20 px-6 relative z-10">
        <div className="container mx-auto">
          <TiltCard>
            <motion.div
              initial={{ opacity: 0, y: 50 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.8 }}
              className="relative rounded-2xl overflow-hidden border border-primary/20"
            >
              <div className="absolute inset-0 bg-gradient-to-t from-background via-background/50 to-transparent z-10" />
              <img
                src={
                  aboutData?.image_url ||
                  "https://images.unsplash.com/photo-1522071820081-009f0129c71c?auto=format&fit=crop&q=80"
                }
                alt="Codaptive Solutions Team"
                className="w-full h-[400px] md:h-[500px] object-cover"
                loading="lazy"
              />
              <div className="absolute bottom-8 left-8 right-8 z-20">
                <div className="flex items-center gap-3">
                  <Sparkles className="w-6 h-6 text-primary" />
                  <span className="text-lg font-heading font-semibold">Engineering The Future, Together</span>
                </div>
              </div>
            </motion.div>
          </TiltCard>
        </div>
      </section>

      {/* Ad placement before Team Section */}
      <div className="container mx-auto px-6 max-w-4xl">
        <AdUnit format="horizontal" className="my-8 opacity-80" />
      </div>

      {/* Team Section */}
      <TeamSection />

      {/* CTA Section */}
      <section className="py-20 px-6 relative z-10">
        <div className="container mx-auto text-center">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
          >
            <h2 className="text-3xl md:text-4xl font-heading font-bold mb-6">
              Ready to Build Something Extraordinary?
            </h2>
            <p className="text-muted-foreground mb-8 max-w-xl mx-auto">
              We partner with ambitious brands to create digital experiences that matter.
            </p>
            <a
              href="/#contact"
              className="inline-block px-8 py-4 bg-primary text-primary-foreground rounded-lg font-semibold hover:bg-primary/90 transition-all glow-card"
            >
              Start a Conversation
            </a>
          </motion.div>
        </div>
      </section>

      <Footer />
      <ScrollToTop />
    </div>
  );
};

export default About;
