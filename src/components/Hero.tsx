import CodeWindow from "./CodeWindow";
import { ArrowRight } from "lucide-react";

const Hero = () => {
  return (
    <section className="min-h-screen flex items-center pt-32 pb-12 relative overflow-hidden">
      {/* Background gradient */}
      <div className="absolute inset-0 bg-gradient-to-br from-background via-background to-primary/5" />
      <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-primary/10 rounded-full blur-3xl" />
      <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-accent/10 rounded-full blur-3xl" />

      <div className="container mx-auto px-6 relative z-10">
        <div className="grid lg:grid-cols-2 gap-12 lg:gap-20 items-center">
          {/* Left: Text content */}
          <div className="animate-slide-up">
            <div className="inline-block px-4 py-1.5 rounded-full border border-primary/30 bg-primary/5 text-primary text-sm font-medium mb-6 shadow-[0_0_15px_rgba(59,130,246,0.5)]">
              Digital Ecosystem Architects
            </div>
            
            <h1 className="font-heading text-4xl md:text-5xl lg:text-6xl font-bold leading-tight mb-6">
              <span className="text-foreground">Future-Proof</span>
              <br />
              <span className="text-gradient">Digital Ecosystems</span>
            </h1>
            
            <p className="text-lg md:text-xl text-muted-foreground max-w-lg mb-8 font-body">
              I don't use templates. I architect systems that scale with your ambition and evolve with your business.
            </p>

            <div className="flex flex-col sm:flex-row gap-4">
              <a
                href="#services"
                className="inline-flex items-center justify-center gap-2 px-8 py-4 bg-primary text-primary-foreground rounded-lg font-semibold hover:bg-primary/90 transition-all duration-300 glow-card group"
              >
                Explore Services
                <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
              </a>
              <a
                href="#portfolio"
                className="inline-flex items-center justify-center gap-2 px-8 py-4 border border-border text-foreground rounded-lg font-semibold hover:bg-card transition-all duration-300"
              >
                View Work
              </a>
            </div>
          </div>

          {/* Right: Code window */}
          <div className="lg:justify-self-end animate-fade-in" style={{ animationDelay: "0.3s" }}>
            <CodeWindow />
          </div>
        </div>
      </div>
    </section>
  );
};

export default Hero;
