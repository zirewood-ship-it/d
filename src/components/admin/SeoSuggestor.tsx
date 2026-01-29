import { useState } from "react";
import { Wand2, Copy, Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { generateSeoSuggestions } from "@/lib/seoHelper";

interface SeoSuggestion {
  keywords: string[];
  metaDescription: string;
  altText: string;
}

interface SeoSuggestorProps {
  content: string;
  title: string;
  onApply?: (data: SeoSuggestion) => void;
}

const SeoSuggestor = ({ content, title, onApply }: SeoSuggestorProps) => {
  const [suggestions, setSuggestions] = useState<SeoSuggestion | null>(null);
  const [copiedIndex, setCopiedIndex] = useState<string | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);

  const handleGenerate = () => {
    if (!content.trim() && !title.trim()) return;

    setIsGenerating(true);
    setTimeout(() => {
      const generated = generateSeoSuggestions(content, title);
      setSuggestions(generated);
      setIsGenerating(false);
    }, 500);
  };

  const handleCopy = (text: string, index: string) => {
    navigator.clipboard.writeText(text);
    setCopiedIndex(index);
    setTimeout(() => setCopiedIndex(null), 2000);
  };

  const handleApply = () => {
    if (suggestions && onApply) {
      onApply(suggestions);
    }
  };

  const isDisabled = !content.trim() && !title.trim();

  return (
    <div className="space-y-4 pt-2">
      <Button
        onClick={handleGenerate}
        disabled={isDisabled || isGenerating}
        variant="outline"
        size="sm"
        className="w-full border-dashed border-primary/50"
      >
        <Wand2 className="w-4 h-4 mr-2 text-primary" />
        {isGenerating ? "Generating Suggestions..." : "✨ Auto-Generate SEO Suggestions"}
      </Button>

      {suggestions && (
        <Card className="bg-muted/30 border-primary/20 animate-in fade-in zoom-in-95 duration-300">
          <CardHeader className="pb-3">
            <CardTitle className="text-base">AI Suggestions</CardTitle>
            <CardDescription>Based on your content</CardDescription>
          </CardHeader>

          <CardContent className="space-y-6">
            {/* Keywords */}
            <div>
              <h4 className="font-semibold text-xs uppercase text-muted-foreground mb-3">Recommended Keywords</h4>
              <div className="flex flex-wrap gap-2">
                {suggestions.keywords.map((keyword, idx) => (
                  <Badge
                    key={`keyword-${idx}`}
                    variant="secondary"
                    className="cursor-pointer hover:bg-primary/20 transition-colors pr-1"
                    onClick={() => handleCopy(keyword, `keyword-${idx}`)}
                  >
                    {keyword}
                    {copiedIndex === `keyword-${idx}` ? (
                      <Check className="w-3 h-3 ml-1 text-green-500" />
                    ) : (
                      <Copy className="w-3 h-3 ml-1 opacity-50" />
                    )}
                  </Badge>
                ))}
              </div>
            </div>

            {/* Meta Description */}
            <div>
              <h4 className="font-semibold text-xs uppercase text-muted-foreground mb-2">Meta Description</h4>
              <div className="bg-background rounded-md p-3 border border-border text-sm relative group">
                <p className="pr-8 text-foreground/90">{suggestions.metaDescription}</p>
                <Button
                  size="icon"
                  variant="ghost"
                  className="h-6 w-6 absolute top-2 right-2"
                  onClick={() => handleCopy(suggestions.metaDescription, "meta")}
                >
                  {copiedIndex === "meta" ? <Check className="w-3 h-3 text-green-500" /> : <Copy className="w-3 h-3 opacity-50" />}
                </Button>
                <div className="mt-2 text-xs text-right text-muted-foreground">
                  {suggestions.metaDescription.length} / 160 chars
                </div>
              </div>
            </div>

            {/* Apply Button */}
            {onApply && (
              <Button onClick={handleApply} className="w-full" size="sm">
                <Check className="w-4 h-4 mr-2" /> Apply All Suggestions
              </Button>
            )}
          </CardContent>
        </Card>
      )}
    </div>
  );
};

export default SeoSuggestor;