import { useEffect } from "react";
import { useLocation } from "react-router-dom";
import Navbar from "@/components/Navbar";
import Hero3D from "@/components/Hero3D";
import ServicesBento from "@/components/ServicesBento";
import TechRadar from "@/components/TechRadar";
import Portfolio3D from "@/components/Portfolio3D";
import TechStackMarquee from "@/components/TechStackMarquee";
import TestimonialMarquee from "@/components/TestimonialMarquee";
import Contact from "@/components/Contact";
import Footer from "@/components/Footer";
import NoiseOverlay from "@/components/NoiseOverlay";
import MouseFollower from "@/components/MouseFollower";
import ScrollToTop from "@/components/ScrollToTop";
import SEO from "@/components/SEO";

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
          <TechRadar />
          <Portfolio3D />
          <TechStackMarquee />
          <TestimonialMarquee />
          <Contact />
        </main>
        <Footer />
        <ScrollToTop />
      </div>
    </>
  );
};

export default Index;
