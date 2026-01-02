import { useState } from "react";
import Navbar from "@/components/Navbar";
import Hero from "@/components/Hero";
import Services from "@/components/Services";
import Portfolio from "@/components/Portfolio";
import Pricing from "@/components/Pricing";
import TechStackMarquee from "@/components/TechStackMarquee";
import Contact from "@/components/Contact";
import Footer from "@/components/Footer";
import Preloader from "@/components/Preloader";
import NoiseOverlay from "@/components/NoiseOverlay";
import MouseFollower from "@/components/MouseFollower";

const Index = () => {
  const [showPreloader, setShowPreloader] = useState(true);

  return (
    <>
      {showPreloader && (
        <Preloader onComplete={() => setShowPreloader(false)} />
      )}
      <MouseFollower />
      <NoiseOverlay />
      <div className="min-h-screen bg-background">
        <Navbar />
        <main className="bg-background">
          <Hero />
          <Services />
          <Portfolio />
          <Pricing />
          <TechStackMarquee />
          <Contact />
        </main>
        <Footer />
      </div>
    </>
  );
};

export default Index;
