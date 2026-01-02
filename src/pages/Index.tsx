import { useState, useEffect } from "react";
import { useLocation } from "react-router-dom";
import Navbar from "@/components/Navbar";
import Hero3D from "@/components/Hero3D";
import ServicesBento from "@/components/ServicesBento";
import Portfolio3D from "@/components/Portfolio3D";
import TechStackMarquee from "@/components/TechStackMarquee";
import Contact from "@/components/Contact";
import Footer from "@/components/Footer";
import Preloader from "@/components/Preloader";
import NoiseOverlay from "@/components/NoiseOverlay";
import MouseFollower from "@/components/MouseFollower";

const Index = () => {
  const [showPreloader, setShowPreloader] = useState(true);
  const location = useLocation();

  useEffect(() => {
    // Handle scroll to section when navigating from another page
    if (location.state?.scrollTo) {
      setTimeout(() => {
        document.getElementById(location.state.scrollTo)?.scrollIntoView({ behavior: "smooth" });
      }, 100);
    }
  }, [location.state]);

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
          <Hero3D skipCardAnimation={!showPreloader} />
          <ServicesBento />
          <Portfolio3D />
          <TechStackMarquee />
          <Contact />
        </main>
        <Footer />
      </div>
    </>
  );
};

export default Index;
