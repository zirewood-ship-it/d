import { Link } from "react-router-dom";
import { Calendar, Clock, ArrowRight } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card"; // Using your existing primitive

interface BlogCardProps {
  post: {
    title: string;
    slug: string;
    excerpt: string | null;
    cover_image: string | null;
    published_at: string | null;
    read_time?: string; 
  };
}

const BlogCard = ({ post }: BlogCardProps) => {
  return (
    <Link to={`/blog/${post.slug}`} className="group block h-full">
      <Card className="h-full border-border/50 bg-card overflow-hidden transition-all duration-300 hover:shadow-xl hover:-translate-y-1 hover:border-primary/50">
        
        {/* Image Area */}
        <div className="relative aspect-video overflow-hidden bg-muted">
          <img 
            src={post.cover_image || "/placeholder.svg"} 
            alt={post.title} 
            className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
            loading="lazy"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
        </div>

        <CardContent className="p-6 flex flex-col h-full">
          {/* Metadata */}
          <div className="flex items-center gap-4 text-xs text-muted-foreground mb-3">
            {post.published_at && (
              <span className="flex items-center gap-1">
                <Calendar className="w-3 h-3" />
                {new Date(post.published_at).toLocaleDateString()}
              </span>
            )}
            <span className="flex items-center gap-1">
              <Clock className="w-3 h-3" />
              5 min read
            </span>
          </div>

          {/* Title */}
          <h3 className="text-xl font-bold font-heading mb-3 group-hover:text-primary transition-colors line-clamp-2">
            {post.title}
          </h3>

          {/* Excerpt */}
          <p className="text-sm text-muted-foreground line-clamp-3 mb-6 flex-1">
            {post.excerpt || "Click to read the full article..."}
          </p>

          {/* Footer Link */}
          <div className="flex items-center text-sm font-medium text-primary mt-auto">
            Read Article 
            <ArrowRight className="w-4 h-4 ml-2 transition-transform group-hover:translate-x-1" />
          </div>
        </CardContent>
      </Card>
    </Link>
  );
};

export default BlogCard;