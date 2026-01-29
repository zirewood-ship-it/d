import { useMemo } from "react";
import DOMPurify from "dompurify";

interface BlogContentProps {
  content: string;
  className?: string;
}

const BlogContent = ({ content, className = "" }: BlogContentProps) => {
  const processedContent = useMemo(() => {
    // 1. Sanitize first
    const clean = DOMPurify.sanitize(content);
    
    // 2. Inject IDs into H2 tags for Table of Contents
    // Regex finds <h2>Text</h2> and replaces it with <h2 id="text">Text</h2>
    return clean.replace(/<h2.*?>(.*?)<\/h2>/g, (match, title) => {
      const id = title.toLowerCase().replace(/[^a-z0-9]+/g, "-");
      return `<h2 id="${id}" class="scroll-mt-24 text-3xl font-bold mt-12 mb-6">${title}</h2>`;
    });
  }, [content]);

  return (
    <div 
      className={`prose prose-lg dark:prose-invert max-w-none break-words ${className}`}
      dangerouslySetInnerHTML={{ __html: processedContent }}
    />
  );
};

export default BlogContent;