import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";

export interface PageSeoData {
  route: string;
  page_name: string;
  title: string;
  meta_description: string | null;
  keywords: string[] | null;
  og_image: string | null;
  og_image_alt: string | null;
  canonical: string | null;
  author: string | null;
  robots_meta: string | null;
}

interface UseSeoDataOptions {
  route: string;
  fallbackTitle?: string;
  fallbackDescription?: string;
  fallbackImage?: string;
}

const DEFAULT_SITE_NAME = "Codaptive Solutions";
const DEFAULT_IMAGE = "https://codaptive.online/og-image.png";
const DEFAULT_DESCRIPTION =
  "We build high-performance React systems, AI Agents, and 3D web experiences for ambitious brands. Based in India, serving the world.";

/**
 * Custom hook to fetch and manage SEO data for a specific page route
 * @param options - Configuration options including route and fallback values
 * @returns SEO data for the page or fallback values
 */
export const useSeoData = ({
  route,
  fallbackTitle,
  fallbackDescription = DEFAULT_DESCRIPTION,
  fallbackImage = DEFAULT_IMAGE,
}: UseSeoDataOptions) => {
  const [seoData, setSeoData] = useState<PageSeoData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchSeoData = async () => {
      try {
        setLoading(true);
        setError(null);

        // Normalize the route for consistent database lookup
        const normalizedRoute = route.startsWith("/") ? route : "/" + route;

        // Use type casting for the new page_seo table
        const { data, error: supabaseError } = await (supabase
          .from("page_seo" as any)
          .select("*")
          .eq("route", normalizedRoute)
          .single() as any);

        if (supabaseError && supabaseError.code !== "PGRST116") {
          // PGRST116 is "no rows returned" which is acceptable
          throw supabaseError;
        }

        if (data) {
          setSeoData(data as PageSeoData);
        } else {
          // If no data found, we'll use fallbacks
          setSeoData(null);
        }
      } catch (err: any) {
        console.error("Error fetching SEO data:", err);
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    if (route) {
      fetchSeoData();
    }
  }, [route]);

  // Return the SEO data or construct from fallbacks
  const finalData = seoData || {
    route,
    page_name: fallbackTitle || DEFAULT_SITE_NAME,
    title: fallbackTitle || `${DEFAULT_SITE_NAME} | Elite Digital Product Agency & AI Architecture`,
    meta_description: fallbackDescription,
    keywords: null,
    og_image: fallbackImage,
    og_image_alt: fallbackTitle || DEFAULT_SITE_NAME,
    canonical: null,
    author: "Codaptive Team",
    robots_meta: "index, follow",
  };

  return {
    seoData: finalData,
    isLoading: loading,
    error,
  };
};

export default useSeoData;
