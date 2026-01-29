import { useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Loader2, TrendingUp, Search, Sparkles, Copy, Check, Plus } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

interface TrendingTopic {
  title: string;
  primaryKeyword: string;
  searchIntent: string;
  difficulty: string;
  trendReason: string;
}

interface EnrichedKeyword {
  keyword: string;
  volume: string;
  competition: string;
  cpc: string;
}

interface KeywordResearchResult {
  seedKeyword: string;
  enrichedKeywords: {
    longTail: EnrichedKeyword[];
    lsi: EnrichedKeyword[];
    questions: EnrichedKeyword[];
    commercial: EnrichedKeyword[];
    trending: EnrichedKeyword[];
  };
  summary: string;
}

interface SeoResearchPanelProps {
  onAddToQueue?: (keyword: string) => void;
  onCopyKeywords?: (keywords: string[]) => void;
}

const SeoResearchPanel = ({ onAddToQueue, onCopyKeywords }: SeoResearchPanelProps) => {
  const [industry, setIndustry] = useState("digital technology and web development");
  const [seedKeyword, setSeedKeyword] = useState("");
  const [isLoadingTopics, setIsLoadingTopics] = useState(false);
  const [isLoadingKeywords, setIsLoadingKeywords] = useState(false);
  const [trendingTopics, setTrendingTopics] = useState<TrendingTopic[]>([]);
  const [keywordResults, setKeywordResults] = useState<KeywordResearchResult | null>(null);
  const [copiedItem, setCopiedItem] = useState<string | null>(null);
  const { toast } = useToast();

  const handleCopy = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedItem(id);
    setTimeout(() => setCopiedItem(null), 2000);
  };

  const fetchTrendingTopics = async () => {
    setIsLoadingTopics(true);
    try {
      const { data, error } = await supabase.functions.invoke('seo-research', {
        body: { type: 'trending_topics', industry }
      });

      if (error) throw error;
      if (!data.success) throw new Error(data.error);

      setTrendingTopics(data.data.topics || []);
      toast({ title: "Success", description: "Trending topics generated!" });
    } catch (err: unknown) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to fetch topics';
      toast({ title: "Error", description: errorMessage, variant: "destructive" });
    } finally {
      setIsLoadingTopics(false);
    }
  };

  const fetchEnrichedKeywords = async () => {
    if (!seedKeyword.trim()) {
      toast({ title: "Error", description: "Please enter a seed keyword", variant: "destructive" });
      return;
    }

    setIsLoadingKeywords(true);
    try {
      const { data, error } = await supabase.functions.invoke('seo-research', {
        body: { type: 'enrich_keywords', seedKeyword }
      });

      if (error) throw error;
      if (!data.success) throw new Error(data.error);

      setKeywordResults(data.data);
      toast({ title: "Success", description: "Keywords enriched!" });
    } catch (err: unknown) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to enrich keywords';
      toast({ title: "Error", description: errorMessage, variant: "destructive" });
    } finally {
      setIsLoadingKeywords(false);
    }
  };

  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty.toLowerCase()) {
      case 'low': return 'bg-green-500/10 text-green-600 border-green-200';
      case 'medium': return 'bg-amber-500/10 text-amber-600 border-amber-200';
      case 'high': return 'bg-red-500/10 text-red-600 border-red-200';
      default: return 'bg-muted text-muted-foreground';
    }
  };

  const getVolumeColor = (volume: string) => {
    switch (volume.toLowerCase()) {
      case 'high': return 'text-green-600';
      case 'medium': return 'text-amber-600';
      case 'low': return 'text-muted-foreground';
      default: return 'text-foreground';
    }
  };

  const KeywordCard = ({ kw, category }: { kw: EnrichedKeyword; category: string }) => (
    <div className="flex items-center justify-between p-3 bg-background rounded-lg border hover:border-primary/30 transition-colors group">
      <div className="flex-1">
        <p className="font-medium text-sm">{kw.keyword}</p>
        <div className="flex gap-2 mt-1">
          <span className={`text-xs ${getVolumeColor(kw.volume)}`}>Vol: {kw.volume}</span>
          <span className="text-xs text-muted-foreground">•</span>
          <span className="text-xs text-muted-foreground">Comp: {kw.competition}</span>
        </div>
      </div>
      <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
        <Button
          size="icon"
          variant="ghost"
          className="h-7 w-7"
          onClick={() => handleCopy(kw.keyword, `${category}-${kw.keyword}`)}
        >
          {copiedItem === `${category}-${kw.keyword}` ? (
            <Check className="h-3.5 w-3.5 text-green-500" />
          ) : (
            <Copy className="h-3.5 w-3.5" />
          )}
        </Button>
        {onAddToQueue && (
          <Button
            size="icon"
            variant="ghost"
            className="h-7 w-7"
            onClick={() => onAddToQueue(kw.keyword)}
          >
            <Plus className="h-3.5 w-3.5" />
          </Button>
        )}
      </div>
    </div>
  );

  return (
    <Card className="border-primary/20">
      <CardHeader className="pb-4">
        <CardTitle className="flex items-center gap-2">
          <Sparkles className="h-5 w-5 text-primary" />
          AI SEO Research
        </CardTitle>
        <CardDescription>
          Generate trending topics and enrich keywords using AI
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Tabs defaultValue="trending" className="w-full">
          <TabsList className="grid w-full grid-cols-2 mb-4">
            <TabsTrigger value="trending" className="gap-2">
              <TrendingUp className="h-4 w-4" />
              Trending Topics
            </TabsTrigger>
            <TabsTrigger value="keywords" className="gap-2">
              <Search className="h-4 w-4" />
              Keyword Research
            </TabsTrigger>
          </TabsList>

          <TabsContent value="trending" className="space-y-4">
            <div className="flex gap-2">
              <Input
                placeholder="Industry focus (e.g., SaaS, ecommerce, fintech)"
                value={industry}
                onChange={(e) => setIndustry(e.target.value)}
                className="flex-1"
              />
              <Button onClick={fetchTrendingTopics} disabled={isLoadingTopics}>
                {isLoadingTopics ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <>
                    <TrendingUp className="h-4 w-4 mr-2" />
                    Generate
                  </>
                )}
              </Button>
            </div>

            {trendingTopics.length > 0 && (
              <div className="space-y-3 max-h-[400px] overflow-y-auto pr-2">
                {trendingTopics.map((topic, idx) => (
                  <div
                    key={idx}
                    className="p-4 bg-muted/30 rounded-lg border hover:border-primary/30 transition-colors"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <h4 className="font-semibold text-sm leading-tight">{topic.title}</h4>
                      <div className="flex gap-1">
                        <Button
                          size="icon"
                          variant="ghost"
                          className="h-7 w-7 shrink-0"
                          onClick={() => handleCopy(topic.title, `topic-${idx}`)}
                        >
                          {copiedItem === `topic-${idx}` ? (
                            <Check className="h-3.5 w-3.5 text-green-500" />
                          ) : (
                            <Copy className="h-3.5 w-3.5" />
                          )}
                        </Button>
                        {onAddToQueue && (
                          <Button
                            size="icon"
                            variant="ghost"
                            className="h-7 w-7 shrink-0"
                            onClick={() => onAddToQueue(topic.primaryKeyword)}
                          >
                            <Plus className="h-3.5 w-3.5" />
                          </Button>
                        )}
                      </div>
                    </div>
                    <div className="flex flex-wrap gap-2 mt-2">
                      <Badge variant="secondary" className="text-xs">
                        {topic.primaryKeyword}
                      </Badge>
                      <Badge variant="outline" className="text-xs">
                        {topic.searchIntent}
                      </Badge>
                      <Badge className={`text-xs border ${getDifficultyColor(topic.difficulty)}`}>
                        {topic.difficulty} difficulty
                      </Badge>
                    </div>
                    <p className="text-xs text-muted-foreground mt-2">{topic.trendReason}</p>
                  </div>
                ))}
              </div>
            )}
          </TabsContent>

          <TabsContent value="keywords" className="space-y-4">
            <div className="flex gap-2">
              <Input
                placeholder="Enter seed keyword (e.g., react development)"
                value={seedKeyword}
                onChange={(e) => setSeedKeyword(e.target.value)}
                className="flex-1"
                onKeyDown={(e) => e.key === 'Enter' && fetchEnrichedKeywords()}
              />
              <Button onClick={fetchEnrichedKeywords} disabled={isLoadingKeywords}>
                {isLoadingKeywords ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <>
                    <Search className="h-4 w-4 mr-2" />
                    Research
                  </>
                )}
              </Button>
            </div>

            {keywordResults && (
              <div className="space-y-4 max-h-[400px] overflow-y-auto pr-2">
                {keywordResults.summary && (
                  <div className="p-3 bg-primary/5 rounded-lg border border-primary/20">
                    <p className="text-sm text-foreground/80">{keywordResults.summary}</p>
                  </div>
                )}

                {Object.entries(keywordResults.enrichedKeywords).map(([category, keywords]) => (
                  <div key={category}>
                    <h5 className="text-xs font-semibold uppercase text-muted-foreground mb-2 flex items-center gap-2">
                      {category === 'longTail' && '🎯 Long-tail Keywords'}
                      {category === 'lsi' && '🔗 LSI Keywords'}
                      {category === 'questions' && '❓ Question Keywords'}
                      {category === 'commercial' && '💰 Commercial Intent'}
                      {category === 'trending' && '📈 Trending 2025'}
                      {onCopyKeywords && (
                        <Button
                          size="sm"
                          variant="ghost"
                          className="h-5 text-xs"
                          onClick={() => onCopyKeywords(keywords.map((k: EnrichedKeyword) => k.keyword))}
                        >
                          Copy all
                        </Button>
                      )}
                    </h5>
                    <div className="grid gap-2">
                      {keywords.slice(0, 5).map((kw: EnrichedKeyword, idx: number) => (
                        <KeywordCard key={idx} kw={kw} category={category} />
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  );
};

export default SeoResearchPanel;
