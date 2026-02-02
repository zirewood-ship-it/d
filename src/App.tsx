import { useState } from "react";
import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, useLocation } from "react-router-dom";
import { AnimatePresence } from "framer-motion";
import { ThemeProvider } from "next-themes";
import { HelmetProvider } from "react-helmet-async";

// Core Components
import Preloader from "./components/Preloader";
import PageTransition from "./components/PageTransition";
import Analytics from "./components/Analytics";
import PWAInstallPrompt from "./components/PWAInstallPrompt";
import CookieConsent from "./components/CookieConsent";
import ScriptInjector from "./components/ScriptInjector";
import useOfflineRedirect from "./hooks/useOfflineRedirect";

// Public Pages
import Index from "./pages/Index";
import Login from "./pages/Login";
import ResetPassword from "./pages/ResetPassword";
import About from "./pages/About";
import Blog from "./pages/Blog";
import BlogDetail from "./pages/BlogDetail";
import Privacy from "./pages/Privacy";
import Terms from "./pages/Terms";
import ServiceDetail from "./pages/ServiceDetail";
import SitemapRedirect from "./pages/SitemapRedirect";
import Offline from "./pages/Offline";
import DemoBooking from "./pages/DemoBooking";
import NotFound from "./pages/NotFound";

// Admin Layout & Dashboard
import AdminLayout from "./pages/admin/AdminLayout";
import DashboardHome from "./pages/admin/DashboardHome"; // Maps to your old AdminDashboard

// Admin Modules
import ProjectsManager from "./pages/admin/ProjectsManager";
import SeoManager from "./pages/admin/SeoManager";
import ServicesManager from "./pages/admin/ServicesManager";
import AgencyProfile from "./pages/admin/AgencyProfile";
import InquiriesManager from "./pages/admin/InquiriesManager";
import TeamManager from "./pages/admin/TeamManager";
import TestimonialsManager from "./pages/admin/TestimonialsManager";
import BlogManager from "./pages/admin/BlogManager";
import CacheManager from "./pages/admin/CacheManager";
import IntegrationsManager from "./pages/admin/IntegrationsManager";
import FaqManager from "./pages/admin/FaqManager";
import SubscribersManager from "./pages/admin/SubscribersManager";
import ScriptsManager from "./pages/admin/ScriptsManager";
import AboutManager from "./pages/admin/AboutManager";
import MediaLibrary from "./pages/admin/MediaLibrary";
import IndexingManager from "./pages/admin/IndexingManager";
import TopicQueueManager from "./pages/admin/TopicQueueManager";

const queryClient = new QueryClient();

/**
 * AnimatedRoutes handles the page transition logic and 
 * provides the useLocation context for components.
 */
const AnimatedRoutes = () => {
  const location = useLocation();
  const [loading, setLoading] = useState(location.pathname === "/");
  
  // Hook to handle offline redirects
  useOfflineRedirect();

  return (
    <>
      <AnimatePresence>
        {loading && (
          <Preloader onComplete={() => setLoading(false)} />
        )}
      </AnimatePresence>

      <AnimatePresence mode="wait">
        <Routes location={location} key={location.pathname}>
          {/* Public Routes */}
          <Route path="/" element={<PageTransition><Index /></PageTransition>} />
          <Route path="/login" element={<PageTransition><Login /></PageTransition>} />
          <Route path="/reset-password" element={<PageTransition><ResetPassword /></PageTransition>} />
          <Route path="/about" element={<PageTransition><About /></PageTransition>} />
          <Route path="/blog" element={<PageTransition><Blog /></PageTransition>} />
          <Route path="/blog/:slug" element={<PageTransition><BlogDetail /></PageTransition>} />
          <Route path="/privacy" element={<PageTransition><Privacy /></PageTransition>} />
          <Route path="/terms" element={<PageTransition><Terms /></PageTransition>} />
          <Route path="/services/:slug" element={<PageTransition><ServiceDetail /></PageTransition>} />
          <Route path="/demo" element={<PageTransition><DemoBooking /></PageTransition>} />
          <Route path="/offline" element={<PageTransition><Offline /></PageTransition>} />
          <Route path="/sitemap.xml" element={<SitemapRedirect />} />
          
          {/* Admin Managed Routes */}
          <Route path="/admin" element={<AdminLayout />}>
            <Route index element={<DashboardHome />} />
            
            {/* Content Management */}
            <Route path="projects" element={<ProjectsManager />} />
            <Route path="about" element={<AboutManager />} />
            <Route path="services" element={<ServicesManager />} />
            <Route path="blog" element={<BlogManager />} />
            <Route path="team" element={<TeamManager />} />
            <Route path="testimonials" element={<TestimonialsManager />} />
            <Route path="media" element={<MediaLibrary />} />
            
            {/* Growth & Marketing */}            
            <Route path="seo" element={<SeoManager />} />
            <Route path="indexing" element={<IndexingManager />} />
            <Route path="topic-queue" element={<TopicQueueManager />} />
            <Route path="faqs" element={<FaqManager />} />
            <Route path="faqs" element={<FaqManager />} />
            <Route path="subscribers" element={<SubscribersManager />} />
            
            {/* System & Configuration */}
            <Route path="scripts" element={<ScriptsManager />} />
            <Route path="integrations" element={<IntegrationsManager />} />
            <Route path="agency" element={<AgencyProfile />} />
            <Route path="inquiries" element={<InquiriesManager />} />
            <Route path="cache" element={<CacheManager />} />
          </Route>
          
          {/* 404 Catch-all */}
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
          {/* Standard UI Toasters */}
          <Toaster />
          <Sonner />
          
          {/* Router Context */}
          <BrowserRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
            
            {/* Global background injectors */}
            <ScriptInjector />
            <Analytics />
            
            <AnimatedRoutes />
            
            {/* PWA and UX Enhancements */}
            <PWAInstallPrompt />
            <CookieConsent />
          </BrowserRouter>

        </TooltipProvider>
      </ThemeProvider>
    </QueryClientProvider>
  </HelmetProvider>
);

export default App;