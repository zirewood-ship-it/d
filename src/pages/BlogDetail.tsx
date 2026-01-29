import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { motion } from "framer-motion";
import { ArrowLeft, Calendar, User, Clock, Share2 } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import NoiseOverlay from "@/components/NoiseOverlay";
import ScrollToTop from "@/components/ScrollToTop";
import SEO from "@/components/SEO";
import SchemaJSONLD from "@/components/SchemaJSONLD";
import BlogContent from "@/components/BlogContent";
import ReadingProgress from "@/components/ReadingProgress";
import TableOfContents from "@/components/TableOfContents";
import SeoBreadcrumbs from "@/components/SeoBreadcrumbs";

interface Blog {
  id: string;
  title: string;
  slug: string;
  excerpt: string | null;
  content: string | null;
  cover_image: string | null;
  author: string | null;
  published_at: string | null;
}

const BlogDetail = () => {
  const { slug } = useParams<{ slug: string }>();
  const [blog, setBlog] = useState<Blog | null>(null);
  const [loading, setLoading] = useState(true);

  // Inside BlogDetail component
  useEffect(() => {
    const fetchBlog = async () => {
      if (!slug) return;

      // 1. Check if the viewer is logged in (Admin)
      const { data: { session } } = await supabase.auth.getSession();
      const isAdmin = !!session; // Simple check: if logged in, you are admin

      // 2. Build the query
      let query = supabase
        .from("blogs")
        .select("*")
        .eq("slug", slug)
        .single();

      // 3. ONLY filter by 'is_published' if the user is NOT an admin
      if (!isAdmin) {
        // @ts-ignore - Supabase types might complain, but this is valid
        query = query.eq("is_published", true);
      }

      const { data, error } = await query;

      if (!error && data) {
        setBlog(data);
      } else {
        // Handle error specifically for unpublished posts
        console.log("Blog not found or access denied");
      }
      setLoading(false);
    };

    fetchBlog();
  }, [slug]);

  const formatDate = (dateString: string | null) => {
    if (!dateString) return "";
    return new Date(dateString).toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" });
  };

  const estimateReadTime = (content: string | null) => {
    if (!content) return "1 min read";
    const words = content.split(/\s+/).length;
    const minutes = Math.ceil(words / 200);
    return `${minutes} min read`;
  };

  if (loading || !blog) return null; // Simplified loading state

  return (
    <>
      <ReadingProgress />
      <SEO
        title={blog.title}
        description={blog.excerpt || `Read ${blog.title}`}
        canonical={`/blog/${blog.slug}`}
        image={blog.cover_image || undefined}
        type="article"
      />
      <SchemaJSONLD 
        url={`https://codaptive.online/blog/${blog.slug}`}
        title={blog.title}
        description={blog.excerpt || ""}
        image={blog.cover_image || undefined}
        publishedAt={blog.published_at || undefined}
        author={blog.author || "Codaptive Team"}
      />
      
      <NoiseOverlay />
      <div className="min-h-screen bg-background transition-colors duration-500 font-sans">
        <Navbar />
        
        <main className="pt-32 pb-20">
          <div className="container mx-auto px-6 max-w-7xl">
    
            {/* Header Section */}
            <div className="max-w-4xl mx-auto mb-16">
      
              {/* ADD BREADCRUMBS HERE */}
              <SeoBreadcrumbs 
              items={[
              { label: "Blog", path: "/blog" },
              { label: blog.title } // No path = Current Page (Unclickable)
              ]} 
              />

              {/* Remove the old "Back to Blog" link since breadcrumbs replace it */}
              {/* <Link to="/blog" ... > Back to Blog </Link> */}
              <h1 className="font-heading text-4xl md:text-5xl lg:text-6xl font-bold text-foreground mb-6 leading-tight">
                {blog.title}
              </h1>
              <div className="flex flex-wrap justify-center items-center gap-6 text-sm text-muted-foreground">
                {blog.author && <span className="flex items-center gap-2"><User className="w-4 h-4" /> {blog.author}</span>}
                {blog.published_at && <span className="flex items-center gap-2"><Calendar className="w-4 h-4" /> {formatDate(blog.published_at)}</span>}
                <span className="flex items-center gap-2"><Clock className="w-4 h-4" /> {estimateReadTime(blog.content)}</span>
              </div>
            </div>

            {/* Featured Image */}
            {blog.cover_image && (
              <motion.div 
                initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
                className="max-w-5xl mx-auto rounded-2xl overflow-hidden mb-16 shadow-2xl aspect-[21/9] bg-muted"
              >
                <img src={blog.cover_image} alt={blog.title} className="w-full h-full object-cover" />
              </motion.div>
            )}

            {/* Two Column Layout: Content + Sticky Sidebar */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 max-w-6xl mx-auto">
              
              {/* Left Column: Article Content (8 cols) */}
              <article className="lg:col-span-8">
                {blog.content ? (
                  <BlogContent content={blog.content} className="text-lg leading-8 text-foreground/90" />
                ) : (
                  <p>No content found.</p>
                )}
              </article>

              {/* Right Column: Sticky Sidebar (4 cols) */}
              <aside className="hidden lg:block lg:col-span-4 relative">
                <div className="sticky top-32 space-y-8">
                  {/* Table of Contents Widget */}
                  <div className="bg-card/50 backdrop-blur-sm border rounded-xl p-6 shadow-sm">
                    <TableOfContents content={blog.content || ""} />
                  </div>

                  {/* Share / Call to Action Widget */}
                  <div className="bg-orange-50 dark:bg-orange-950/20 border border-orange-100 dark:border-orange-900 rounded-xl p-6">
                    <h4 className="font-bold text-orange-700 dark:text-orange-400 mb-2 flex items-center gap-2">
                      <Share2 className="w-4 h-4"/> Share this post
                    </h4>
                    <p className="text-sm text-muted-foreground mb-4">
                      Found this helpful? Share it with your network.
                    </p>
                    <div className="flex gap-2">
                       {/* Add actual share buttons here later */}
                       <button 
                         onClick={() => navigator.clipboard.writeText(window.location.href)}
                         className="text-xs bg-background border px-3 py-2 rounded hover:bg-accent transition"
                       >
                         Copy Link
                       </button>
                    </div>
                  </div>
                </div>
              </aside>

            </div>
          </div>
        </main>
        <Footer />
      </div>
      <ScrollToTop />
    </>
  );
};  

export default BlogDetail;