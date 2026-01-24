import { useState } from "react";
import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, useLocation } from "react-router-dom";
import { AnimatePresence } from "framer-motion";
import { ThemeProvider } from "next-themes";
import { HelmetProvider } from "react-helmet-async";
import Preloader from "./components/Preloader";
import PageTransition from "./components/PageTransition";
import Analytics from "./components/Analytics";
import PWAInstallPrompt from "./components/PWAInstallPrompt";
import CookieConsent from "./components/CookieConsent";
import useOfflineRedirect from "./hooks/useOfflineRedirect";
import Index from "./pages/Index";
import Login from "./pages/Login";
import About from "./pages/About";
import Blog from "./pages/Blog";
import BlogDetail from "./pages/BlogDetail";
import Privacy from "./pages/Privacy";
import Terms from "./pages/Terms";
import ServiceDetail from "./pages/ServiceDetail";
import SitemapRedirect from "./pages/SitemapRedirect";
import Offline from "./pages/Offline";
import DemoBooking from "./pages/DemoBooking";
import AdminLayout from "./pages/admin/AdminLayout";
import AdminDashboard from "./pages/admin/AdminDashboard";
import ProjectsManager from "./pages/admin/ProjectsManager";
import ServicesManager from "./pages/admin/ServicesManager";
import AgencyProfile from "./pages/admin/AgencyProfile";
import InquiriesManager from "./pages/admin/InquiriesManager";
import TeamManager from "./pages/admin/TeamManager";
import TestimonialsManager from "./pages/admin/TestimonialsManager";
import BlogManager from "./pages/admin/BlogManager";
import CacheManager from "./pages/admin/CacheManager";
import NotFound from "./pages/NotFound";

const queryClient = new QueryClient();

const AnimatedRoutes = () => {
  const location = useLocation();
  const [loading, setLoading] = useState(location.pathname === "/");
  
  // Auto-redirect to offline page when connection is lost
  useOfflineRedirect();

  return (
    <>
      {/* Preloader renders on top via z-index, routes load in background */}
      <AnimatePresence>
        {loading && (
          <Preloader onComplete={() => setLoading(false)} />
        )}
      </AnimatePresence>

      {/* Routes load immediately in background */}
      <AnimatePresence mode="wait">
        <Routes location={location} key={location.pathname}>
          <Route path="/" element={<PageTransition><Index /></PageTransition>} />
          <Route path="/login" element={<PageTransition><Login /></PageTransition>} />
          <Route path="/about" element={<PageTransition><About /></PageTransition>} />
          <Route path="/blog" element={<PageTransition><Blog /></PageTransition>} />
          <Route path="/blog/:slug" element={<PageTransition><BlogDetail /></PageTransition>} />
          <Route path="/privacy" element={<PageTransition><Privacy /></PageTransition>} />
          <Route path="/terms" element={<PageTransition><Terms /></PageTransition>} />
          <Route path="/services/:slug" element={<PageTransition><ServiceDetail /></PageTransition>} />
          <Route path="/demo" element={<PageTransition><DemoBooking /></PageTransition>} />
          <Route path="/offline" element={<PageTransition><Offline /></PageTransition>} />
          <Route path="/sitemap.xml" element={<SitemapRedirect />} />
          
          {/* Admin Routes */}
          <Route path="/admin" element={<AdminLayout />}>
            <Route index element={<AdminDashboard />} />
            <Route path="projects" element={<ProjectsManager />} />
            <Route path="services" element={<ServicesManager />} />
            <Route path="agency" element={<AgencyProfile />} />
            <Route path="team" element={<TeamManager />} />
            <Route path="testimonials" element={<TestimonialsManager />} />
            <Route path="blog" element={<BlogManager />} />
            <Route path="inquiries" element={<InquiriesManager />} />
            <Route path="cache" element={<CacheManager />} />
          </Route>
          
          {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
          <Route path="*" element={<NotFound />} />
        </Routes>
      </AnimatePresence>
    </>
  );
};

const App = () => (
  <HelmetProvider>
    <QueryClientProvider client={queryClient}>
      <ThemeProvider attribute="class" defaultTheme="dark" enableSystem={false}>
        <TooltipProvider>
          <Analytics />
          <Toaster />
          <Sonner />
          <BrowserRouter>
            <AnimatedRoutes />
            <PWAInstallPrompt />
            <CookieConsent />
          </BrowserRouter>
        </TooltipProvider>
      </ThemeProvider>
    </QueryClientProvider>
  </HelmetProvider>
);

export default App;