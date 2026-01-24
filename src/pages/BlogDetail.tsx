import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { motion } from "framer-motion";
import { ArrowLeft, Calendar, User, Clock } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import NoiseOverlay from "@/components/NoiseOverlay";
import ScrollToTop from "@/components/ScrollToTop";
import SEO from "@/components/SEO";
import AdUnit from "@/components/AdUnit";
import BlogContentWithAds from "@/components/BlogContentWithAds";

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

  useEffect(() => {
    const fetchBlog = async () => {
      if (!slug) return;

      const { data, error } = await supabase
        .from("blogs")
        .select("*")
        .eq("slug", slug)
        .eq("is_published", true)
        .single();

      if (!error && data) {
        setBlog(data);
      }
      setLoading(false);
    };

    fetchBlog();
  }, [slug]);

  const formatDate = (dateString: string | null) => {
    if (!dateString) return "";
    return new Date(dateString).toLocaleDateString("en-US", {
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  };

  const estimateReadTime = (content: string | null) => {
    if (!content) return "1 min read";
    const words = content.split(/\s+/).length;
    const minutes = Math.ceil(words / 200);
    return `${minutes} min read`;
  };

  if (loading) {
    return (
      <>
        <NoiseOverlay />
        <div className="min-h-screen bg-background">
          <Navbar />
          <main className="pt-24 pb-16">
            <div className="container mx-auto px-6 max-w-3xl">
              <div className="animate-pulse">
                <div className="h-8 bg-muted rounded w-1/4 mb-8" />
                <div className="aspect-video bg-muted rounded-xl mb-8" />
                <div className="h-12 bg-muted rounded w-3/4 mb-4" />
                <div className="h-4 bg-muted rounded w-1/2 mb-8" />
                <div className="space-y-4">
                  <div className="h-4 bg-muted rounded" />
                  <div className="h-4 bg-muted rounded" />
                  <div className="h-4 bg-muted rounded w-5/6" />
                </div>
              </div>
            </div>
          </main>
        </div>
      </>
    );
  }

  if (!blog) {
    return (
      <>
        <NoiseOverlay />
        <div className="min-h-screen bg-background">
          <Navbar />
          <main className="pt-24 pb-16">
            <div className="container mx-auto px-6 text-center">
              <h1 className="font-heading text-3xl font-bold text-foreground mb-4">Blog Post Not Found</h1>
              <p className="text-muted-foreground mb-8">
                The post you're looking for doesn't exist or has been removed.
              </p>
              <Link to="/blog" className="inline-flex items-center gap-2 text-primary hover:underline">
                <ArrowLeft className="w-4 h-4" />
                Back to Blog
              </Link>
            </div>
          </main>
          <Footer />
        </div>
      </>
    );
  }

  return (
    <>
      <SEO
        title={blog.title}
        description={blog.excerpt || `Read ${blog.title} on the Codaptive Solutions blog.`}
        canonical={`/blog/${blog.slug}`}
        image={blog.cover_image || undefined}
        type="article"
        publishedTime={blog.published_at || undefined}
        author={blog.author || undefined}
      />
      <NoiseOverlay />
      <div className="min-h-screen bg-background transition-colors duration-500">
        <Navbar />
        <main className="pt-24 pb-16">
          <div className="container mx-auto px-6">
            <div className="flex flex-col lg:flex-row gap-8 relative">
              {/* Main Content */}
              <article className="flex-1 max-w-3xl min-w-0">
                {/* Back Link */}
                <motion.div
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.4 }}
                >
                  <Link
                    to="/blog"
                    className="inline-flex items-center gap-2 text-muted-foreground hover:text-primary transition-colors mb-8"
                  >
                    <ArrowLeft className="w-4 h-4" />
                    Back to Blog
                  </Link>
                </motion.div>

                {/* Hero Image */}
                {blog.cover_image && (
                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5 }}
                    className="rounded-xl overflow-hidden mb-8 aspect-video bg-muted/20"
                  >
                    <img src={blog.cover_image} alt={blog.title} className="w-full h-full object-cover" />
                  </motion.div>
                )}

                {/* Title & Meta */}
                <motion.header
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5, delay: 0.1 }}
                  className="mb-8"
                >
                  <h1 className="font-heading text-3xl md:text-4xl lg:text-5xl font-bold text-foreground mb-4">
                    {blog.title}
                  </h1>

                  <div className="flex flex-wrap items-center gap-4 text-muted-foreground">
                    {blog.author && (
                      <span className="flex items-center gap-2">
                        <User className="w-4 h-4" />
                        {blog.author}
                      </span>
                    )}
                    {blog.published_at && (
                      <span className="flex items-center gap-2">
                        <Calendar className="w-4 h-4" />
                        {formatDate(blog.published_at)}
                      </span>
                    )}
                    <span className="flex items-center gap-2">
                      <Clock className="w-4 h-4" />
                      {estimateReadTime(blog.content)}
                    </span>
                  </div>
                </motion.header>

                {/* Content with In-Article Ads */}
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5, delay: 0.2 }}
                  className="prose prose-lg dark:prose-invert max-w-none break-words"
                >
                  {blog.content ? (
                    <BlogContentWithAds
                      content={blog.content}
                      className="prose prose-lg dark:prose-invert max-w-none"
                    />
                  ) : (
                    <p className="text-muted-foreground">No content available.</p>
                  )}
                </motion.div>

                {/* Bottom Ad placement - Added Min-Height to prevent layout shift */}
                <div className="mt-12 pt-8 border-t border-border min-h-[200px] flex justify-center items-center bg-gray-50/5 dark:bg-gray-900/20 rounded-lg">
                  <AdUnit type="horizontal" className="opacity-90 w-full" />
                </div>
              </article>

              {/* Sidebar with Ads */}
              <aside className="hidden lg:block w-[300px] flex-shrink-0">
                <div className="sticky top-28 space-y-6">
                  {/* Sidebar Ad 1 - Added Min-Height */}
                  <motion.div
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.5, delay: 0.3 }}
                    className="rounded-xl border border-border bg-card/50 p-4 min-h-[300px]"
                  >
                    <p className="text-xs text-muted-foreground mb-3 uppercase tracking-wider text-center">Sponsored</p>
                    <div className="min-h-[250px] flex justify-center bg-muted/20 rounded-md">
                      <AdUnit type="rectangle" className="opacity-100" />
                    </div>
                  </motion.div>

                  {/* Sidebar Ad 2 - Added Min-Height */}
                  <motion.div
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.5, delay: 0.4 }}
                    className="rounded-xl border border-border bg-card/50 p-4 min-h-[300px]"
                  >
                    <p className="text-xs text-muted-foreground mb-3 uppercase tracking-wider text-center">
                      Advertisement
                    </p>
                    <div className="min-h-[250px] flex justify-center bg-muted/20 rounded-md">
                      <AdUnit type="rectangle" className="opacity-100" />
                    </div>
                  </motion.div>
                </div>
              </aside>
            </div>
          </div>
        </main>
        <Footer />
        <ScrollToTop />
      </div>
    </>
  );
};

export default BlogDetail;
