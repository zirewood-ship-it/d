import { Helmet } from "react-helmet-async";
import { useLocation } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Tables } from "@/integrations/supabase/types";

interface SEOProps {
  title?: string;
  description?: string;
  canonical?: string;
  image?: string;
  imageAlt?: string;
  type?: "website" | "article";
  publishedTime?: string;
  author?: string;
  keywords?: string[];
  robots?: string;
}

const SITE_NAME = "Codaptive Solutions";
const DEFAULT_TITLE = "Elite Digital Product Agency & AI Architecture";
const DEFAULT_DESCRIPTION =
  "We build high-performance React systems, AI Agents, and 3D web experiences for ambitious brands. Based in India, serving the world.";
const DEFAULT_IMAGE = "https://codaptive.online/og-image.png";
const SITE_URL = "https://codaptive.online";

const SEO = ({
  title,
  description = DEFAULT_DESCRIPTION,
  canonical,
  image = DEFAULT_IMAGE,
  imageAlt,
  type = "website",
  publishedTime,
  author,
  keywords,
  robots = "index, follow",
}: SEOProps) => {
  const { pathname } = useLocation();

  const { data: dbSeo } = useQuery<Tables<"page_seo"> | null>({
    queryKey: ["seo-page", pathname],
    queryFn: async () => {
      const { data } = await supabase.from("page_seo")
        .select("*")
        .eq("route", pathname)
        .maybeSingle();
      return data;
    },
    staleTime: 1000 * 60 * 10,
  });

  const { data: searchConsoleId } = useQuery<string | null | undefined>({
    queryKey: ["site-setting", "google_search_console_id"],
    queryFn: async () => {
      const { data } = await supabase.from("site_settings")
        .select("value")
        .eq("key", "google_search_console_id")
        .maybeSingle();
      return data?.value;
    },
  });

  const finalTitle = dbSeo?.title || (title ? `${title}` : `${SITE_NAME} | ${DEFAULT_TITLE}`);
  const finalDescription = dbSeo?.meta_description || description;
  const finalKeywords = dbSeo?.keywords?.join(", ") || (keywords?.length ? keywords.join(", ") : undefined);
  const finalRobots = dbSeo?.robots_meta || robots;
  
  const canonicalUrl = canonical ? `${SITE_URL}${canonical}` : `${SITE_URL}${pathname}`;
  const imageAltText = imageAlt || SITE_NAME;

  const structuredData = {
    "@context": "https://schema.org",
    "@type": "ProfessionalService",
    name: "Codaptive Solutions",
    image: `${SITE_URL}/logo.png`,
    url: SITE_URL,
    telephone: "+917409200341",
    email: "codaptive@zohomail.in",
    address: {
      "@type": "PostalAddress",
      addressLocality: "Delhi",
      addressCountry: "IN",
    },
    priceRange: "$$$",
    sameAs: ["https://twitter.com/codaptive", "https://linkedin.com/company/codaptive"],
  };

  return (
    <Helmet>
      <title>{finalTitle}</title>
      <meta name="title" content={finalTitle} />
      <meta name="description" content={finalDescription} />
      <meta name="robots" content={finalRobots} />
      <link rel="canonical" href={canonicalUrl} />
      {finalKeywords && <meta name="keywords" content={finalKeywords} />}
      
      {searchConsoleId && <meta name="google-site-verification" content={searchConsoleId} />}

      <meta property="og:type" content={type} />
      <meta property="og:url" content={canonicalUrl} />
      <meta property="og:title" content={finalTitle} />
      <meta property="og:description" content={finalDescription} />
      <meta property="og:image" content={dbSeo?.og_image || image} />
      <meta property="og:site_name" content={SITE_NAME} />

      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:title" content={finalTitle} />
      <meta name="twitter:description" content={finalDescription} />
      <meta name="twitter:image" content={dbSeo?.og_image || image} />

      <script type="application/ld+json">{JSON.stringify(structuredData)}</script>
    </Helmet>
  );
};

export default SEO;