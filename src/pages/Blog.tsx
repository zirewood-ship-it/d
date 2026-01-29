import { useEffect, useState, useRef } from "react";
import { Link } from "react-router-dom";
import { motion, useMotionValue, useSpring, useTransform } from "framer-motion";
import { ArrowRight, Calendar, User, Sparkles, BookOpen } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import NoiseOverlay from "@/components/NoiseOverlay";
import ScrollToTop from "@/components/ScrollToTop";
import SEO from "@/components/SEO";

interface Blog {
  id: string;
  title: string;
  slug: string;
  excerpt: string | null;
  cover_image: string | null;
  author: string | null;
  published_at: string | null;
}

// 4D Blog Card with living animations
const BlogCard4D = ({ blog, index }: { blog: Blog; index: number }) => {
  const ref = useRef<HTMLDivElement>(null);
  const [isHovered, setIsHovered] = useState(false);
  
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  
  const mouseXSpring = useSpring(x, { stiffness: 150, damping: 15 });
  const mouseYSpring = useSpring(y, { stiffness: 150, damping: 15 });
  
  const rotateX = useTransform(mouseYSpring, [-0.5, 0.5], ["12deg", "-12deg"]);
  const rotateY = useTransform(mouseXSpring, [-0.5, 0.5], ["-12deg", "12deg"]);
  const brightness = useTransform(mouseXSpring, [-0.5, 0.5], [0.9, 1.1]);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!ref.current) return;
    const rect = ref.current.getBoundingClientRect();
    const mouseX = e.clientX - rect.left;
    const mouseY = e.clientY - rect.top;
    const xPct = mouseX / rect.width - 0.5;
    const yPct = mouseY / rect.height - 0.5;
    x.set(xPct);
    y.set(yPct);
  };

  const handleMouseLeave = () => {
    setIsHovered(false);
    x.set(0);
    y.set(0);
  };

  const formatDate = (dateString: string | null) => {
    if (!dateString) return "";
    return new Date(dateString).toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  };

  return (
    <motion.article
      ref={ref}
      initial={{ opacity: 0, y: 50, rotateX: -15 }}
      animate={{ opacity: 1, y: 0, rotateX: 0 }}
      transition={{ duration: 0.6, delay: index * 0.1, type: "spring" }}
      onMouseMove={handleMouseMove}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={handleMouseLeave}
      style={{
        rotateX,
        rotateY,
        transformStyle: "preserve-3d",
        transformPerspective: "1000px",
      }}
      className="group relative"
    >
      <Link to={`/blog/${blog.slug}`} className="block">
        {/* Living aurora glow behind card */}
        <motion.div
          className="absolute -inset-2 rounded-3xl opacity-0 group-hover:opacity-100 transition-opacity duration-500 -z-10"
          animate={isHovered ? {
            background: [
              "radial-gradient(ellipse at 20% 20%, hsl(var(--primary) / 0.3) 0%, transparent 50%)",
              "radial-gradient(ellipse at 80% 80%, hsl(var(--primary) / 0.3) 0%, transparent 50%)",
              "radial-gradient(ellipse at 20% 80%, hsl(var(--accent) / 0.3) 0%, transparent 50%)",
              "radial-gradient(ellipse at 20% 20%, hsl(var(--primary) / 0.3) 0%, transparent 50%)",
            ],
          } : {}}
          transition={{ duration: 4, repeat: Infinity }}
        />

        {/* Card container */}
        <div className="relative overflow-hidden rounded-2xl md:rounded-3xl bg-gradient-to-br from-card/90 to-card/50 backdrop-blur-xl border border-border/50 group-hover:border-primary/40 transition-all duration-500">
          
          {/* Breathing border effect */}
          <motion.div
            className="absolute inset-0 rounded-2xl md:rounded-3xl pointer-events-none"
            style={{
              background: "linear-gradient(90deg, transparent, hsl(var(--primary) / 0.3), hsl(var(--accent) / 0.3), transparent)",
              backgroundSize: "300% 100%",
            }}
            animate={{
              backgroundPosition: ["0% 0%", "300% 0%"],
            }}
            transition={{ duration: 3, repeat: Infinity, ease: "linear" }}
          />
          
          {/* Inner content with 3D transform */}
          <div className="relative bg-card/95 m-px rounded-2xl md:rounded-3xl overflow-hidden" style={{ transform: "translateZ(20px)" }}>
            
            {/* Image Area with parallax */}
            <div className="relative aspect-[16/10] overflow-hidden">
              <motion.div
                className="absolute inset-0"
                style={{ filter: `brightness(${brightness})` }}
                animate={{ scale: isHovered ? 1.1 : 1 }}
                transition={{ duration: 0.6 }}
              >
                {blog.cover_image ? (
                  <img
                    src={blog.cover_image}
                    alt={blog.title}
                    loading="lazy"
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full bg-gradient-to-br from-primary/20 via-accent/10 to-primary/20 flex items-center justify-center">
                    <motion.span 
                      className="font-heading text-6xl text-primary/50"
                      animate={{ 
                        scale: [1, 1.1, 1],
                        rotate: [0, 5, 0],
                      }}
                      transition={{ duration: 4, repeat: Infinity }}
                    >
                      {blog.title.charAt(0)}
                    </motion.span>
                  </div>
                )}
              </motion.div>
              
              {/* Gradient overlay with aurora effect */}
              <motion.div 
                className="absolute inset-0"
                animate={isHovered ? {
                  background: [
                    "linear-gradient(180deg, transparent 0%, hsl(var(--background) / 0.6) 60%, hsl(var(--background)) 100%)",
                    "linear-gradient(180deg, hsl(var(--primary) / 0.1) 0%, hsl(var(--background) / 0.7) 60%, hsl(var(--background)) 100%)",
                    "linear-gradient(180deg, transparent 0%, hsl(var(--background) / 0.6) 60%, hsl(var(--background)) 100%)",
                  ],
                } : {
                  background: "linear-gradient(180deg, transparent 0%, hsl(var(--background) / 0.6) 60%, hsl(var(--background)) 100%)",
                }}
                transition={{ duration: 2, repeat: Infinity }}
              />
              
              {/* Floating shimmer */}
              <motion.div
                className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent -skew-x-12"
                initial={{ x: "-200%" }}
                animate={{ x: isHovered ? "200%" : "-200%" }}
                transition={{ duration: 0.8, ease: "easeInOut" }}
              />
              
              {/* Category badge with glow */}
              <motion.div
                className="absolute top-4 left-4"
                animate={{ y: isHovered ? -2 : 0 }}
                transition={{ duration: 0.3 }}
                style={{ transform: "translateZ(40px)" }}
              >
                <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-primary/20 backdrop-blur-md border border-primary/30 text-primary text-xs font-mono shadow-[0_0_20px_hsl(var(--primary)/0.3)]">
                  <BookOpen className="w-3 h-3" />
                  Article
                </span>
              </motion.div>
            </div>

            {/* Content section */}
            <div className="p-5 md:p-6" style={{ transform: "translateZ(30px)" }}>
              {/* Metadata with breathing animation */}
              <motion.div 
                className="flex items-center gap-4 text-xs text-muted-foreground mb-3"
                animate={{ opacity: [0.7, 1, 0.7] }}
                transition={{ duration: 3, repeat: Infinity }}
              >
                {blog.author && (
                  <span className="flex items-center gap-1.5">
                    <motion.span
                      animate={{ scale: [1, 1.1, 1] }}
                      transition={{ duration: 2, repeat: Infinity }}
                    >
                      <User className="w-3 h-3" />
                    </motion.span>
                    {blog.author}
                  </span>
                )}
                {blog.published_at && (
                  <span className="flex items-center gap-1.5">
                    <Calendar className="w-3 h-3" />
                    {formatDate(blog.published_at)}
                  </span>
                )}
              </motion.div>

              {/* Title with hover effect */}
              <motion.h2 
                className="font-heading text-lg sm:text-xl font-bold text-foreground mb-2 line-clamp-2"
                animate={{ 
                  color: isHovered ? "hsl(var(--primary))" : "hsl(var(--foreground))",
                  x: isHovered ? 4 : 0,
                }}
                transition={{ duration: 0.3 }}
              >
                {blog.title}
              </motion.h2>

              {/* Excerpt */}
              {blog.excerpt && (
                <motion.p 
                  className="text-muted-foreground text-sm line-clamp-2 mb-4"
                  animate={{ x: isHovered ? 4 : 0 }}
                  transition={{ duration: 0.3, delay: 0.05 }}
                >
                  {blog.excerpt}
                </motion.p>
              )}

              {/* Read more with animated arrow */}
              <motion.span 
                className="inline-flex items-center gap-2 text-primary text-sm font-medium"
                animate={{ x: isHovered ? 8 : 0 }}
                transition={{ duration: 0.3 }}
              >
                <span>Read Article</span>
                <motion.span
                  animate={{ 
                    x: isHovered ? 6 : 0,
                    rotate: isHovered ? -45 : 0,
                  }}
                  transition={{ duration: 0.3 }}
                >
                  <ArrowRight className="w-4 h-4" />
                </motion.span>
              </motion.span>
            </div>
          </div>
          
          {/* Bottom glow line */}
          <motion.div 
            className="absolute bottom-0 left-4 right-4 h-px bg-gradient-to-r from-transparent via-primary/50 to-transparent"
            initial={{ scaleX: 0, opacity: 0 }}
            animate={{ 
              scaleX: isHovered ? 1 : 0, 
              opacity: isHovered ? 1 : 0,
            }}
            transition={{ duration: 0.4 }}
          />
        </div>
      </Link>
    </motion.article>
  );
};

const Blog = () => {
  const [blogs, setBlogs] = useState<Blog[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchBlogs = async () => {
      const { data, error } = await supabase
        .from("blogs")
        .select("id, title, slug, excerpt, cover_image, author, published_at")
        .eq("is_published", true)
        .order("published_at", { ascending: false });

      if (!error && data) {
        setBlogs(data);
      }
      setLoading(false);
    };

    fetchBlogs();
  }, []);

  return (
    <>
      <SEO
        title="Blog | Insights & Technical Updates"
        description="Thoughts on engineering, design, and building digital products that scale. Technical insights from the Codaptive Solutions team."
        canonical="/blog"
      />
      <NoiseOverlay />
      <div className="min-h-screen bg-background transition-colors duration-500">
        <Navbar />
        <main className="pt-20 sm:pt-24 pb-12 sm:pb-16 relative overflow-hidden">
          
          {/* Living Aurora Background */}
          <div className="absolute inset-0 pointer-events-none overflow-hidden">
            {/* Main aurora orbs */}
            <motion.div 
              animate={{ 
                x: [0, 100, 0], 
                y: [0, -50, 0],
                scale: [1, 1.3, 1],
              }}
              transition={{ duration: 20, repeat: Infinity, ease: "easeInOut" }}
              className="absolute top-0 left-1/4 w-[600px] h-[600px] bg-primary/10 rounded-full blur-[150px]" 
            />
            <motion.div 
              animate={{ 
                x: [0, -80, 0], 
                y: [0, 80, 0],
                scale: [1.2, 1, 1.2],
              }}
              transition={{ duration: 15, repeat: Infinity, ease: "easeInOut" }}
              className="absolute bottom-1/4 right-1/4 w-[500px] h-[500px] bg-accent/10 rounded-full blur-[120px]" 
            />
            <motion.div 
              animate={{ 
                x: [0, 60, 0], 
                y: [0, -40, 0],
              }}
              transition={{ duration: 18, repeat: Infinity, ease: "easeInOut" }}
              className="absolute top-1/2 right-0 w-[400px] h-[400px] bg-cyan-500/8 rounded-full blur-[100px]" 
            />
            
            {/* Grid pattern */}
            <svg className="absolute inset-0 w-full h-full opacity-[0.03]" xmlns="http://www.w3.org/2000/svg">
              <defs>
                <pattern id="blog-grid" width="60" height="60" patternUnits="userSpaceOnUse">
                  <path d="M 60 0 L 0 0 0 60" fill="none" stroke="currentColor" strokeWidth="0.5" />
                </pattern>
              </defs>
              <rect width="100%" height="100%" fill="url(#blog-grid)" />
            </svg>
            
            {/* Floating particles */}
            {[...Array(15)].map((_, i) => (
              <motion.div
                key={i}
                className="absolute w-1 h-1 bg-primary/40 rounded-full"
                style={{
                  left: `${5 + i * 6}%`,
                  top: `${10 + (i % 5) * 18}%`,
                }}
                animate={{
                  y: [0, -40, 0],
                  opacity: [0.2, 0.8, 0.2],
                  scale: [1, 1.5, 1],
                }}
                transition={{
                  duration: 4 + i * 0.3,
                  repeat: Infinity,
                  delay: i * 0.2,
                }}
              />
            ))}
          </div>

          <div className="section-container relative z-10">
            {/* Header with living animation */}
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, type: "spring" }}
              className="text-center mb-12 md:mb-16"
            >
              <motion.div
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.2 }}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 backdrop-blur-sm border border-primary/20 mb-6"
              >
                <motion.span
                  animate={{ rotate: 360 }}
                  transition={{ duration: 4, repeat: Infinity, ease: "linear" }}
                >
                  <Sparkles className="w-4 h-4 text-primary" />
                </motion.span>
                <span className="text-primary text-xs sm:text-sm font-mono">// Insights & Updates</span>
              </motion.div>
              
              <motion.h1 
                className="font-heading text-fluid-2xl md:text-fluid-3xl font-bold mb-4 sm:mb-6"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3 }}
              >
                The <span className="text-gradient animate-gradient-flow bg-[length:200%_auto]">Blog</span>
              </motion.h1>
              
              <motion.p 
                className="text-muted-foreground max-w-2xl mx-auto text-fluid-base px-4"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.4 }}
              >
                Thoughts on engineering, design, and building digital products that scale.
              </motion.p>
            </motion.div>

            {/* Blog Grid with 4D cards */}
            <div style={{ perspective: "1200px" }}>
              {loading ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8">
                  {[1, 2, 3].map((i) => (
                    <motion.div 
                      key={i} 
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      transition={{ delay: i * 0.1 }}
                      className="relative"
                    >
                      <div className="rounded-2xl md:rounded-3xl bg-card/50 border border-border/50 overflow-hidden">
                        <div className="aspect-[16/10] bg-muted animate-pulse relative overflow-hidden">
                          <motion.div
                            className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent -skew-x-12"
                            animate={{ x: ["-200%", "200%"] }}
                            transition={{ duration: 1.5, repeat: Infinity, ease: "linear" }}
                          />
                        </div>
                        <div className="p-5 md:p-6 space-y-3">
                          <div className="h-5 bg-muted rounded-lg w-3/4 animate-pulse" />
                          <div className="h-4 bg-muted rounded-lg w-full animate-pulse" />
                          <div className="h-4 bg-muted rounded-lg w-2/3 animate-pulse" />
                        </div>
                      </div>
                    </motion.div>
                  ))}
                </div>
              ) : blogs.length === 0 ? (
                <motion.div 
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="text-center py-16 sm:py-20"
                >
                  <motion.div
                    animate={{ 
                      scale: [1, 1.1, 1],
                      rotate: [0, 5, 0],
                    }}
                    transition={{ duration: 3, repeat: Infinity }}
                    className="w-20 h-20 mx-auto mb-6 rounded-2xl bg-primary/10 flex items-center justify-center"
                  >
                    <BookOpen className="w-10 h-10 text-primary" />
                  </motion.div>
                  <p className="text-muted-foreground text-fluid-base">No blog posts yet. Check back soon!</p>
                </motion.div>
              ) : (
                <motion.div 
                  initial="hidden"
                  animate="visible"
                  variants={{
                    hidden: { opacity: 1 },
                    visible: {
                      opacity: 1,
                      transition: { staggerChildren: 0.1 },
                    },
                  }}
                  className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8"
                >
                  {blogs.map((blog, index) => (
                    <BlogCard4D key={blog.id} blog={blog} index={index} />
                  ))}
                </motion.div>
              )}
            </div>
          </div>
        </main>
        <Footer />
        <ScrollToTop />
      </div>
    </>
  );
};

export default Blog;