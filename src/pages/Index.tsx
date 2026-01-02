import { useState, useEffect } from "react";
import { useLocation } from "react-router-dom";
import Navbar from "@/components/Navbar";
import Hero3D from "@/components/Hero3D";
import ServicesBento from "@/components/ServicesBento";
import TechRadar from "@/components/TechRadar";
import Portfolio3D from "@/components/Portfolio3D";
import TechStackMarquee from "@/components/TechStackMarquee";
import TestimonialsCarousel from "@/components/TestimonialsCarousel";
import Contact from "@/components/Contact";
import Footer from "@/components/Footer";
import Preloader from "@/components/Preloader";
import NoiseOverlay from "@/components/NoiseOverlay";
import MouseFollower from "@/components/MouseFollower";

const Index = () => {
  const [showPreloader, setShowPreloader] = useState(true);
  const [isLoaded, setIsLoaded] = useState(false);
  const location = useLocation();

  useEffect(() => {
    // Handle scroll to section when navigating from another page
    if (location.state?.scrollTo) {
      setTimeout(() => {
        document.getElementById(location.state.scrollTo)?.scrollIntoView({ behavior: "smooth" });
      }, 100);
    }
  }, [location.state]);

  const handlePreloaderComplete = () => {
    setShowPreloader(false);
    // Trigger hero animations after preloader fades
    requestAnimationFrame(() => {
      setIsLoaded(true);
    });
  };

  return (
    <>
      {showPreloader && (
        <Preloader onComplete={handlePreloaderComplete} />
      )}
      <MouseFollower />
      <NoiseOverlay />
      <div className="min-h-screen bg-background transition-colors duration-500">
        <Navbar />
        <main className="bg-background transition-colors duration-500">
          <Hero3D 
            skipCardAnimation={!showPreloader && isLoaded} 
            isLoaded={!showPreloader || isLoaded} 
          />
          <ServicesBento />
          <TechRadar />
          <Portfolio3D />
          <TechStackMarquee />
          <TestimonialsCarousel />
          <Contact />
        </main>
        <Footer />
      </div>
    </>
  );
};

export default Index;
