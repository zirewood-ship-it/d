import { useMemo } from "react";
import DOMPurify from "dompurify";
import AdUnit from "./AdUnit";

interface BlogContentWithAdsProps {
  content: string;
  className?: string;
}

const BlogContentWithAds = ({ content, className = "" }: BlogContentWithAdsProps) => {
  const contentWithAds = useMemo(() => {
    // Sanitize the content first
    const sanitizedContent = DOMPurify.sanitize(content);
    
    // Split content by paragraph tags, headings, and other block elements
    // This regex captures the content between block-level elements
    const blockPattern = /(<(?:p|h[1-6]|div|blockquote|ul|ol|pre|figure)[^>]*>[\s\S]*?<\/(?:p|h[1-6]|div|blockquote|ul|ol|pre|figure)>)/gi;
    const blocks = sanitizedContent.split(blockPattern).filter(block => block.trim());
    
    // If not many blocks, return content as-is with one ad at the end
    if (blocks.length < 4) {
      return [{ type: "content" as const, html: sanitizedContent }];
    }
    
    // Insert ad after every 3-4 paragraphs
    const result: Array<{ type: "content" | "ad"; html?: string }> = [];
    let currentContent = "";
    let blockCount = 0;
    
    blocks.forEach((block, index) => {
      const isBlockElement = blockPattern.test(block);
      // Reset the regex lastIndex
      blockPattern.lastIndex = 0;
      
      if (isBlockElement) {
        currentContent += block;
        blockCount++;
        
        // Insert ad after every 4 block elements (but not at the very end)
        if (blockCount % 4 === 0 && index < blocks.length - 2) {
          result.push({ type: "content", html: currentContent });
          result.push({ type: "ad" });
          currentContent = "";
        }
      } else {
        currentContent += block;
      }
    });
    
    // Add remaining content
    if (currentContent.trim()) {
      result.push({ type: "content", html: currentContent });
    }
    
    return result;
  }, [content]);

  return (
    <div className={className}>
      {contentWithAds.map((item, index) => (
        item.type === "content" ? (
          <div
            key={`content-${index}`}
            dangerouslySetInnerHTML={{ __html: item.html || "" }}
            className="text-foreground leading-relaxed"
          />
        ) : (
          <div key={`ad-${index}`} className="my-8">
            <AdUnit type="in-article" className="opacity-90" />
          </div>
        )
      ))}
    </div>
  );
};

export default BlogContentWithAds;
