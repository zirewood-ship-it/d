import { useEffect } from "react";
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
import NoiseOverlay from "@/components/NoiseOverlay";
import MouseFollower from "@/components/MouseFollower";
import ScrollToTop from "@/components/ScrollToTop";
import SEO from "@/components/SEO";
import AdUnit from "@/components/AdUnit";

const Index = () => {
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
      <SEO
        title="Elite Digital Product Agency & AI Architecture"
        description="We build high-performance React systems, AI Agents, and 3D web experiences for ambitious brands. Based in India, serving the world."
        canonical="/"
      />
      <MouseFollower />
      <NoiseOverlay />
      <div className="min-h-screen bg-background transition-colors duration-500 overflow-x-hidden">
        <Navbar />
        <main className="bg-background transition-colors duration-500 overflow-hidden">
          <Hero3D isLoaded={true} />
          <ServicesBento />
          
          {/* Ad placement after Services */}
          <div className="container mx-auto px-4 max-w-4xl">
            <AdUnit format="horizontal" className="my-8 opacity-80" />
          </div>
          
          <TechRadar />
          <Portfolio3D />
          
          {/* Ad placement after Portfolio */}
          <div className="container mx-auto px-4 max-w-4xl">
            <AdUnit format="horizontal" className="my-8 opacity-80" />
          </div>
          
          <TechStackMarquee />
          <TestimonialsCarousel />
          <Contact />
        </main>
        <Footer />
        <ScrollToTop />
      </div>
    </>
  );
};

export default Index;
