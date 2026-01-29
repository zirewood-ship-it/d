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
        // Fallback Default data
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
        description={aboutData?.story_text?.substring(0, 150) || "About Codaptive Solutions"}
        canonical="/about"
      />
      <Navbar />
      <NoiseOverlay />

      {/* Floating geometric shapes - Hidden on mobile for performance */}
      <div className="hidden md:block">
        <FloatingShape delay={0.5} className="top-32 left-[10%]" />
        <FloatingShape delay={0.8} className="top-64 right-[15%]" />
        <FloatingShape delay={1.2} className="top-[40%] left-[5%]" />
        <FloatingShape delay={0.3} className="top-[60%] right-[8%]" />
        <FloatingShape delay={1} className="bottom-[20%] left-[20%]" />
      </div>

      {/* Hero Section */}
      <motion.section
        style={{ opacity, scale, willChange: "transform, opacity" }}
        className="pt-24 sm:pt-28 md:pt-32 pb-12 sm:pb-16 md:pb-20 relative z-10"
      >
        <div className="section-container text-center">
          <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8 }}>
            <span className="inline-block px-3 py-1.5 sm:px-4 sm:py-2 mb-4 sm:mb-6 text-[10px] sm:text-xs font-mono uppercase tracking-widest text-primary border border-primary/30 rounded-full bg-primary/5">
              The Collective
            </span>
            <h1 className="font-heading text-fluid-2xl sm:text-fluid-3xl lg:text-6xl xl:text-7xl font-bold mb-4 sm:mb-6 md:mb-8 text-gradient leading-tight px-2">
              {aboutData?.headline}
            </h1>
          </motion.div>
        </div>
      </motion.section>

      {/* Story & Mission Section */}
      <section className="section-spacing relative z-10">
        <div className="section-container">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 sm:gap-8 lg:gap-12 items-stretch">
            {/* Story Card */}
            <TiltCard className="h-full">
              <motion.div
                initial={{ opacity: 0, x: -50 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.6 }}
                className="glassmorphism rounded-xl sm:rounded-2xl p-6 sm:p-8 lg:p-12 border border-primary/20 h-full"
              >
                <div className="flex items-center gap-3 sm:gap-4 mb-4 sm:mb-6">
                  <div className="w-10 h-10 sm:w-12 sm:h-12 lg:w-14 lg:h-14 rounded-lg sm:rounded-xl bg-primary/10 flex items-center justify-center">
                    <Users className="w-5 h-5 sm:w-6 sm:h-6 lg:w-7 lg:h-7 text-primary" />
                  </div>
                  <h2 className="text-xl sm:text-2xl font-heading font-bold">Our Story</h2>
                </div>
                <p className="text-fluid-base text-muted-foreground leading-relaxed">{aboutData?.story_text}</p>
              </motion.div>
            </TiltCard>

            {/* Mission Card */}
            <TiltCard className="h-full">
              <motion.div
                initial={{ opacity: 0, x: 50 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.6, delay: 0.2 }}
                className="glassmorphism rounded-xl sm:rounded-2xl p-6 sm:p-8 lg:p-12 border border-accent/20 h-full"
              >
                <div className="flex items-center gap-3 sm:gap-4 mb-4 sm:mb-6">
                  <div className="w-10 h-10 sm:w-12 sm:h-12 lg:w-14 lg:h-14 rounded-lg sm:rounded-xl bg-accent/10 flex items-center justify-center">
                    <Target className="w-5 h-5 sm:w-6 sm:h-6 lg:w-7 lg:h-7 text-accent" />
                  </div>
                  <h2 className="text-xl sm:text-2xl font-heading font-bold">Our Mission</h2>
                </div>
                <p className="text-fluid-base text-muted-foreground leading-relaxed">{aboutData?.mission_statement}</p>
              </motion.div>
            </TiltCard>
          </div>
        </div>
      </section>

      {/* Team Image Section */}
      <section className="section-spacing relative z-10">
        <div className="section-container">
          <TiltCard>
            <motion.div
              initial={{ opacity: 0, y: 50 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.8 }}
              className="relative rounded-xl sm:rounded-2xl overflow-hidden border border-primary/20"
            >
              <div className="absolute inset-0 bg-gradient-to-t from-background via-background/50 to-transparent z-10" />
              <img
                src={
                  aboutData?.image_url ||
                  "https://images.unsplash.com/photo-1522071820081-009f0129c71c?auto=format&fit=crop&q=80"
                }
                alt="Codaptive Solutions Team"
                className="w-full h-[250px] sm:h-[350px] md:h-[400px] lg:h-[500px] object-cover"
                loading="lazy"
              />
              <div className="absolute bottom-4 sm:bottom-6 md:bottom-8 left-4 sm:left-6 md:left-8 right-4 sm:right-6 md:right-8 z-20">
                <div className="flex items-center gap-2 sm:gap-3">
                  <Sparkles className="w-5 h-5 sm:w-6 sm:h-6 text-primary" />
                  <span className="text-sm sm:text-base lg:text-lg font-heading font-semibold">Engineering The Future, Together</span>
                </div>
              </div>
            </motion.div>
          </TiltCard>
        </div>
      </section>

      {/* Team Section */}
      <TeamSection />

      {/* CTA Section */}
      <section className="section-spacing relative z-10">
        <div className="section-container text-center">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
          >
            <h2 className="text-fluid-xl md:text-fluid-2xl font-heading font-bold mb-4 sm:mb-6">
              Ready to Build Something Extraordinary?
            </h2>
            <p className="text-muted-foreground mb-6 sm:mb-8 max-w-xl mx-auto text-fluid-base">
              We partner with ambitious brands to create digital experiences that matter.
            </p>
            <a
              href="/#contact"
              className="inline-block px-6 py-3 sm:px-8 sm:py-4 bg-primary text-primary-foreground rounded-lg font-semibold hover:bg-primary/90 transition-all glow-card text-sm sm:text-base"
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