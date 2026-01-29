import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { motion, useScroll, useTransform } from "framer-motion";
import { Calendar, User, Clock, Share2, Sparkles, Copy, Check } from "lucide-react";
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
  const [copied, setCopied] = useState(false);
  
  const { scrollYProgress } = useScroll();
  const heroY = useTransform(scrollYProgress, [0, 0.3], [0, 100]);
  const heroScale = useTransform(scrollYProgress, [0, 0.3], [1, 1.1]);
  const heroOpacity = useTransform(scrollYProgress, [0, 0.3], [1, 0.5]);

  useEffect(() => {
    const fetchBlog = async () => {
      if (!slug) return;

      const { data: { session } } = await supabase.auth.getSession();
      const isAdmin = !!session;

      let query = supabase
        .from("blogs")
        .select("*")
        .eq("slug", slug)
        .single();

      if (!isAdmin) {
        // @ts-ignore
        query = query.eq("is_published", true);
      }

      const { data, error } = await query;

      if (!error && data) {
        setBlog(data);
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

  const handleCopyLink = () => {
    navigator.clipboard.writeText(window.location.href);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <motion.div 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="flex flex-col items-center gap-4"
        >
          <motion.div 
            className="w-16 h-16 border-2 border-primary border-t-transparent rounded-full"
            animate={{ rotate: 360 }}
            transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
          />
          <motion.span 
            className="text-muted-foreground font-mono text-sm"
            animate={{ opacity: [0.5, 1, 0.5] }}
            transition={{ duration: 1.5, repeat: Infinity }}
          >
            Loading article...
          </motion.span>
        </motion.div>
      </div>
    );
  }

  if (!blog) return null;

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
      <div className="min-h-screen bg-background transition-colors duration-500 font-sans relative overflow-hidden">
        <Navbar />
        
        {/* Living Aurora Background */}
        <div className="fixed inset-0 pointer-events-none overflow-hidden -z-10">
          <motion.div 
            animate={{ 
              x: [0, 80, 0], 
              y: [0, -40, 0],
              scale: [1, 1.2, 1],
            }}
            transition={{ duration: 25, repeat: Infinity, ease: "easeInOut" }}
            className="absolute top-0 left-1/4 w-[800px] h-[800px] bg-primary/8 rounded-full blur-[200px]" 
          />
          <motion.div 
            animate={{ 
              x: [0, -60, 0], 
              y: [0, 60, 0],
              scale: [1.1, 1, 1.1],
            }}
            transition={{ duration: 20, repeat: Infinity, ease: "easeInOut" }}
            className="absolute bottom-1/4 right-1/4 w-[600px] h-[600px] bg-accent/8 rounded-full blur-[150px]" 
          />
          
          {/* Floating particles */}
          {[...Array(12)].map((_, i) => (
            <motion.div
              key={i}
              className="absolute w-1 h-1 bg-primary/30 rounded-full"
              style={{
                left: `${10 + i * 7}%`,
                top: `${15 + (i % 4) * 20}%`,
              }}
              animate={{
                y: [0, -30, 0],
                opacity: [0.2, 0.6, 0.2],
              }}
              transition={{
                duration: 5 + i * 0.4,
                repeat: Infinity,
                delay: i * 0.3,
              }}
            />
          ))}
        </div>
        
        <main className="pt-24 pb-20 relative">
          <div className="container mx-auto px-6 max-w-7xl">
    
            {/* Header Section with 4D depth */}
            <motion.div 
              initial={{ opacity: 0, y: 40 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, type: "spring" }}
              className="max-w-4xl mx-auto mb-12"
            >
              {/* Breadcrumbs with glow */}
              <motion.div
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.2 }}
              >
                <SeoBreadcrumbs 
                  items={[
                    { label: "Blog", path: "/blog" },
                    { label: blog.title }
                  ]} 
                />
              </motion.div>

              {/* Title with living gradient */}
              <motion.h1 
                className="font-heading text-3xl md:text-4xl lg:text-5xl xl:text-6xl font-bold text-foreground mb-8 leading-tight"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3 }}
              >
                <motion.span
                  animate={{
                    backgroundPosition: ["0% 50%", "100% 50%", "0% 50%"],
                  }}
                  transition={{ duration: 5, repeat: Infinity }}
                  className="bg-gradient-to-r from-foreground via-primary to-foreground bg-[length:200%_auto] bg-clip-text"
                  style={{ WebkitTextFillColor: "transparent" }}
                >
                  {blog.title}
                </motion.span>
              </motion.h1>
              
              {/* Metadata with breathing animation */}
              <motion.div 
                className="flex flex-wrap items-center gap-4 md:gap-6 text-sm text-muted-foreground"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.4 }}
              >
                {blog.author && (
                  <motion.span 
                    className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-card/50 backdrop-blur-sm border border-border/50"
                    whileHover={{ scale: 1.05, borderColor: "hsl(var(--primary) / 0.5)" }}
                  >
                    <motion.span
                      animate={{ scale: [1, 1.1, 1] }}
                      transition={{ duration: 2, repeat: Infinity }}
                    >
                      <User className="w-4 h-4 text-primary" />
                    </motion.span>
                    {blog.author}
                  </motion.span>
                )}
                {blog.published_at && (
                  <motion.span 
                    className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-card/50 backdrop-blur-sm border border-border/50"
                    whileHover={{ scale: 1.05, borderColor: "hsl(var(--primary) / 0.5)" }}
                  >
                    <Calendar className="w-4 h-4 text-primary" />
                    {formatDate(blog.published_at)}
                  </motion.span>
                )}
                <motion.span 
                  className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-card/50 backdrop-blur-sm border border-border/50"
                  whileHover={{ scale: 1.05, borderColor: "hsl(var(--primary) / 0.5)" }}
                >
                  <Clock className="w-4 h-4 text-primary" />
                  {estimateReadTime(blog.content)}
                </motion.span>
              </motion.div>
            </motion.div>

            {/* Featured Image with parallax and 4D effect */}
            {blog.cover_image && (
              <motion.div 
                initial={{ opacity: 0, y: 30, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                transition={{ delay: 0.5, duration: 0.8 }}
                className="max-w-5xl mx-auto mb-16 relative"
                style={{ perspective: "1000px" }}
              >
                {/* Aurora glow behind image */}
                <motion.div
                  className="absolute -inset-4 rounded-3xl -z-10"
                  animate={{
                    background: [
                      "radial-gradient(ellipse at 30% 30%, hsl(var(--primary) / 0.2) 0%, transparent 50%)",
                      "radial-gradient(ellipse at 70% 70%, hsl(var(--primary) / 0.2) 0%, transparent 50%)",
                      "radial-gradient(ellipse at 30% 70%, hsl(var(--accent) / 0.2) 0%, transparent 50%)",
                      "radial-gradient(ellipse at 30% 30%, hsl(var(--primary) / 0.2) 0%, transparent 50%)",
                    ],
                  }}
                  transition={{ duration: 8, repeat: Infinity }}
                />
                
                <motion.div 
                  className="rounded-2xl md:rounded-3xl overflow-hidden shadow-2xl border border-border/50 relative"
                  style={{ y: heroY, scale: heroScale }}
                >
                  <motion.div 
                    className="aspect-[21/9] bg-muted relative overflow-hidden"
                    style={{ opacity: heroOpacity }}
                  >
                    <img 
                      src={blog.cover_image} 
                      alt={blog.title} 
                      className="w-full h-full object-cover"
                    />
                    
                    {/* Overlay gradient with breathing effect */}
                    <motion.div 
                      className="absolute inset-0 bg-gradient-to-t from-background/50 to-transparent"
                      animate={{ opacity: [0.3, 0.5, 0.3] }}
                      transition={{ duration: 4, repeat: Infinity }}
                    />
                  </motion.div>
                  
                  {/* Bottom glow line */}
                  <motion.div 
                    className="absolute bottom-0 left-0 right-0 h-px"
                    style={{
                      background: "linear-gradient(90deg, transparent, hsl(var(--primary)), transparent)",
                    }}
                    animate={{ opacity: [0.5, 1, 0.5] }}
                    transition={{ duration: 2, repeat: Infinity }}
                  />
                </motion.div>
              </motion.div>
            )}

            {/* Two Column Layout with 4D depth */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 max-w-6xl mx-auto">
              
              {/* Left Column: Article Content */}
              <motion.article 
                className="lg:col-span-8"
                initial={{ opacity: 0, x: -30 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.6, duration: 0.6 }}
              >
                {/* Living border wrapper */}
                <div className="relative">
                  <motion.div
                    className="absolute -left-4 top-0 bottom-0 w-px"
                    style={{
                      background: "linear-gradient(180deg, transparent, hsl(var(--primary) / 0.3), hsl(var(--accent) / 0.3), transparent)",
                    }}
                    animate={{
                      opacity: [0.3, 0.7, 0.3],
                    }}
                    transition={{ duration: 4, repeat: Infinity }}
                  />
                  
                  {blog.content ? (
                    <BlogContent content={blog.content} className="text-lg leading-8 text-foreground/90" />
                  ) : (
                    <p className="text-muted-foreground">No content found.</p>
                  )}
                </div>
              </motion.article>

              {/* Right Column: Sticky Sidebar with 4D effects */}
              <motion.aside 
                className="hidden lg:block lg:col-span-4 relative"
                initial={{ opacity: 0, x: 30 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.7, duration: 0.6 }}
              >
                <div className="sticky top-32 space-y-6">
                  {/* Table of Contents Widget with living border */}
                  <motion.div 
                    className="relative rounded-2xl overflow-hidden"
                    whileHover={{ scale: 1.02 }}
                    transition={{ duration: 0.3 }}
                  >
                    {/* Living border */}
                    <motion.div
                      className="absolute inset-0 rounded-2xl"
                      style={{
                        background: "linear-gradient(90deg, hsl(var(--primary) / 0.3), hsl(var(--accent) / 0.3), hsl(var(--primary) / 0.3))",
                        backgroundSize: "200% 100%",
                      }}
                      animate={{
                        backgroundPosition: ["0% 0%", "200% 0%"],
                      }}
                      transition={{ duration: 3, repeat: Infinity, ease: "linear" }}
                    />
                    
                    <div className="relative m-px rounded-2xl bg-card/80 backdrop-blur-xl p-6 border border-border/30">
                      <motion.div
                        className="flex items-center gap-2 mb-4"
                        animate={{ opacity: [0.8, 1, 0.8] }}
                        transition={{ duration: 2, repeat: Infinity }}
                      >
                        <Sparkles className="w-4 h-4 text-primary" />
                        <span className="text-sm font-mono text-primary">Contents</span>
                      </motion.div>
                      <TableOfContents content={blog.content || ""} />
                    </div>
                  </motion.div>

                  {/* Share Widget with aurora effect */}
                  <motion.div 
                    className="relative rounded-2xl overflow-hidden"
                    whileHover={{ scale: 1.02 }}
                    transition={{ duration: 0.3 }}
                  >
                    {/* Aurora background */}
                    <motion.div
                      className="absolute inset-0"
                      animate={{
                        background: [
                          "radial-gradient(ellipse at 20% 20%, hsl(var(--primary) / 0.15) 0%, transparent 60%)",
                          "radial-gradient(ellipse at 80% 80%, hsl(var(--primary) / 0.15) 0%, transparent 60%)",
                          "radial-gradient(ellipse at 20% 20%, hsl(var(--primary) / 0.15) 0%, transparent 60%)",
                        ],
                      }}
                      transition={{ duration: 6, repeat: Infinity }}
                    />
                    
                    <div className="relative bg-primary/5 backdrop-blur-xl rounded-2xl p-6 border border-primary/20">
                      <h4 className="font-bold text-primary mb-2 flex items-center gap-2">
                        <motion.span
                          animate={{ rotate: [0, 15, 0] }}
                          transition={{ duration: 2, repeat: Infinity }}
                        >
                          <Share2 className="w-4 h-4"/>
                        </motion.span>
                        Share this post
                      </h4>
                      <p className="text-sm text-muted-foreground mb-4">
                        Found this helpful? Share it with your network.
                      </p>
                      <motion.button 
                        onClick={handleCopyLink}
                        whileHover={{ scale: 1.05, boxShadow: "0 0 20px hsl(var(--primary) / 0.3)" }}
                        whileTap={{ scale: 0.95 }}
                        className="flex items-center gap-2 text-sm bg-background/80 backdrop-blur-sm border border-border/50 px-4 py-2.5 rounded-xl hover:border-primary/50 transition-all"
                      >
                        {copied ? (
                          <>
                            <Check className="w-4 h-4 text-green-500" />
                            <span className="text-green-500">Copied!</span>
                          </>
                        ) : (
                          <>
                            <Copy className="w-4 h-4" />
                            <span>Copy Link</span>
                          </>
                        )}
                      </motion.button>
                    </div>
                  </motion.div>
                </div>
              </motion.aside>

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