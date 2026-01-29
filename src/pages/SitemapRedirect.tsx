import { useEffect } from "react";

const SITEMAP_URL = "https://lecxevebxkqpfzuqgrbl.supabase.co/functions/v1/generate-sitemap";

const SitemapRedirect = () => {
  useEffect(() => {
    window.location.href = SITEMAP_URL;
  }, []);

  return (
    <div className="min-h-screen flex items-center justify-center bg-background">
      <p className="text-muted-foreground">Redirecting to sitemap...</p>
    </div>
  );
};

export default SitemapRedirect;
