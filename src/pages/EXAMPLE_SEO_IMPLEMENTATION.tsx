/**
 * EXAMPLE: How to implement SEO with database-driven settings
 * 
 * This file demonstrates the recommended approach for implementing SEO across pages
 * using the new page_seo database table and useSeoData hook.
 */

import { useSeoData } from "@/hooks/useSeoData";
import SEO from "@/components/SEO";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

/**
 * Example 1: Simple page with hardcoded fallbacks
 * Recommended for: Pages without dynamic content
 */
export function ExamplePage1() {
  const { seoData } = useSeoData({
    route: "/example-page",
    fallbackTitle: "Example Page | Codaptive Solutions",
    fallbackDescription: "Learn more about our example page content.",
    fallbackImage: "https://codaptive.online/og-image.png"
  });

  return (
    <>
      <SEO
        title={seoData.title}
        description={seoData.meta_description || undefined}
        canonical={seoData.route}
        image={seoData.og_image || undefined}
        keywords={seoData.keywords || undefined}
      />
      <Navbar />
      <main>
        {/* Page content here */}
      </main>
      <Footer />
    </>
  );
}

/**
 * Example 2: Blog post with dynamic SEO data
 * Recommended for: Dynamic content pages (blog posts, product pages, etc.)
 */
export function BlogDetailExample() {
  const blogPost = {
    title: "React Performance Optimization Tips",
    slug: "react-performance-tips",
    excerpt: "Learn advanced techniques to optimize your React applications...",
    coverImage: "https://...",
    publishedDate: "2024-01-15"
  };

  // Use custom values for dynamic content
  const customDescription = blogPost.excerpt || "Read our latest article about React and web development.";
  const customImage = blogPost.coverImage || "https://codaptive.online/og-image.png";

  return (
    <>
      <SEO
        title={blogPost.title}
        description={customDescription}
        canonical={`/blog/${blogPost.slug}`}
        image={customImage}
        type="article"
        publishedTime={blogPost.publishedDate}
        author="Codaptive Team"
        keywords={["react", "performance", "optimization", "javascript"]}
      />
      <Navbar />
      <main>
        {/* Blog post content */}
      </main>
      <Footer />
    </>
  );
}

/**
 * Example 3: Page with loading state and error handling
 * Recommended for: Pages where SEO data is critical
 */
export function ExamplePage3() {
  const { seoData, isLoading, error } = useSeoData({
    route: "/example-page-3",
    fallbackTitle: "Example Page 3",
    fallbackDescription: "Default description"
  });

  // Even if there's an error, seoData will have fallback values
  if (error && !seoData) {
    console.warn("SEO data failed to load:", error);
    // Page will still render with fallback SEO settings
  }

  return (
    <>
      <SEO
        title={seoData.title}
        description={seoData.meta_description || undefined}
        image={seoData.og_image || undefined}
        keywords={seoData.keywords || undefined}
      />
      <Navbar />
      <main>
        {isLoading && <div>Loading...</div>}
        {/* Page content */}
      </main>
      <Footer />
    </>
  );
}

/**
 * Example 4: Multi-language page support
 * Recommended for: International websites
 */
export function MultiLangExample() {
  const currentLang = "en";
  
  // Adjust route based on language
  const route = currentLang === "en" ? "/about" : `/en/about`;

  const { seoData } = useSeoData({
    route,
    fallbackTitle: currentLang === "en" 
      ? "About Us | Codaptive" 
      : "À Propos | Codaptive"
  });

  return (
    <>
      <SEO
        title={seoData.title}
        description={seoData.meta_description || undefined}
        canonical={`https://codaptive.online${route}`}
        image={seoData.og_image || undefined}
      />
      {/* Page content */}
    </>
  );
}

/**
 * MIGRATION GUIDE: Converting existing pages to use database-driven SEO
 * 
 * Before (hardcoded):
 * ```tsx
 * <SEO
 *   title="About Us | The Agentic Collective"
 *   description="Codaptive Solutions is a collective..."
 *   canonical="/about"
 * />
 * ```
 * 
 * After (database-driven):
 * ```tsx
 * const { seoData } = useSeoData({
 *   route: "/about",
 *   fallbackTitle: "About Us | Codaptive Solutions",
 *   fallbackDescription: "Codaptive Solutions is a collective..."
 * });
 * 
 * <SEO
 *   title={seoData.title}
 *   description={seoData.meta_description || undefined}
 *   canonical={seoData.route}
 *   image={seoData.og_image || undefined}
 *   keywords={seoData.keywords || undefined}
 * />
 * ```
 */

/**
 * BEST PRACTICES CHECKLIST
 * 
 * ✅ Always use useSeoData hook for consistency
 * ✅ Provide fallback values for offline support
 * ✅ Include canonical URLs
 * ✅ Use appropriate image sizes (1200x630px minimum)
 * ✅ Update page_seo table when adding new pages
 * ✅ Test with Google Rich Results Test
 * ✅ Monitor SEO performance in Google Search Console
 * ✅ Use type="article" for blog posts
 * ✅ Include keywords naturally (not stuffed)
 * ✅ Keep descriptions under 160 characters
 */
