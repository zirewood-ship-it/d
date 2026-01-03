import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Content-Type": "application/xml",
};

const BASE_URL = "https://codaptive.online";

interface BlogPost {
  slug: string;
  updated_at: string;
}

interface Service {
  id: string;
  title: string;
  updated_at: string;
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    console.log("Generating dynamic sitemap...");

    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const supabaseKey = Deno.env.get("SUPABASE_ANON_KEY")!;
    const supabase = createClient(supabaseUrl, supabaseKey);

    // Fetch published blogs
    const { data: blogs, error: blogsError } = await supabase
      .from("blogs")
      .select("slug, updated_at")
      .eq("is_published", true);

    if (blogsError) {
      console.error("Error fetching blogs:", blogsError);
    }

    // Fetch services
    const { data: services, error: servicesError } = await supabase
      .from("services")
      .select("id, title, updated_at");

    if (servicesError) {
      console.error("Error fetching services:", servicesError);
    }

    const today = new Date().toISOString().split("T")[0];

    // Static pages
    const staticPages = [
      { loc: "/", priority: "1.0", changefreq: "weekly" },
      { loc: "/about", priority: "0.8", changefreq: "monthly" },
      { loc: "/blog", priority: "0.8", changefreq: "weekly" },
      { loc: "/privacy", priority: "0.3", changefreq: "yearly" },
      { loc: "/terms", priority: "0.3", changefreq: "yearly" },
    ];

    let sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">`;

    // Add static pages
    for (const page of staticPages) {
      sitemap += `
  <url>
    <loc>${BASE_URL}${page.loc}</loc>
    <lastmod>${today}</lastmod>
    <changefreq>${page.changefreq}</changefreq>
    <priority>${page.priority}</priority>
  </url>`;
    }

    // Add blog posts
    if (blogs && blogs.length > 0) {
      for (const blog of blogs as BlogPost[]) {
        const lastmod = blog.updated_at
          ? new Date(blog.updated_at).toISOString().split("T")[0]
          : today;
        sitemap += `
  <url>
    <loc>${BASE_URL}/blog/${blog.slug}</loc>
    <lastmod>${lastmod}</lastmod>
    <changefreq>monthly</changefreq>
    <priority>0.7</priority>
  </url>`;
      }
    }

    // Add service pages
    if (services && services.length > 0) {
      for (const service of services as Service[]) {
        const lastmod = service.updated_at
          ? new Date(service.updated_at).toISOString().split("T")[0]
          : today;
        const slug = service.title.toLowerCase().replace(/\s+/g, "-").replace(/[^a-z0-9-]/g, "");
        sitemap += `
  <url>
    <loc>${BASE_URL}/services/${slug}</loc>
    <lastmod>${lastmod}</lastmod>
    <changefreq>monthly</changefreq>
    <priority>0.7</priority>
  </url>`;
      }
    }

    sitemap += `
</urlset>`;

    console.log(`Sitemap generated with ${staticPages.length} static pages, ${blogs?.length || 0} blogs, ${services?.length || 0} services`);

    return new Response(sitemap, {
      headers: corsHeaders,
      status: 200,
    });
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : "Unknown error";
    console.error("Error generating sitemap:", errorMessage);
    return new Response(`Error generating sitemap: ${errorMessage}`, {
      status: 500,
      headers: { "Content-Type": "text/plain" },
    });
  }
});
