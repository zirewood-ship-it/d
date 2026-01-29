import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import { Search, Send, RefreshCw, Globe, CheckCircle, XCircle, Clock, Loader2, FileText, ExternalLink } from "lucide-react";

interface IndexingResult {
  url: string;
  status: "pending" | "success" | "error" | "not_indexed";
  message?: string;
  lastUpdate?: string;
}

const IndexingManager = () => {
  const [url, setUrl] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isChecking, setIsChecking] = useState(false);
  const [results, setResults] = useState<IndexingResult[]>([]);
  const [blogs, setBlogs] = useState<{ slug: string; title: string; is_published: boolean }[]>([]);
  const [isBulkIndexing, setIsBulkIndexing] = useState(false);

  const baseUrl = "https://codaptive.online";
  const sitemapUrl = "https://lecxevebxkqpfzuqgrbl.supabase.co/functions/v1/generate-sitemap";

  useEffect(() => {
    fetchBlogs();
  }, []);

  const fetchBlogs = async () => {
    const { data } = await supabase
      .from("blogs")
      .select("slug, title, is_published")
      .eq("is_published", true)
      .order("created_at", { ascending: false });
    if (data) setBlogs(data);
  };

  const checkStatus = async (targetUrl: string) => {
    setIsChecking(true);
    try {
      const { data, error } = await supabase.functions.invoke("google-indexing", {
        body: { url: targetUrl, action: "status" },
      });

      if (error) throw error;

      const result: IndexingResult = {
        url: targetUrl,
        status: data.status === "SUBMITTED" ? "success" : "not_indexed",
        message: data.message || (data.status === "SUBMITTED" ? "URL has been submitted" : "Not indexed yet"),
        lastUpdate: data.latestUpdate?.notifyTime,
      };

      setResults((prev) => {
        const existing = prev.findIndex((r) => r.url === targetUrl);
        if (existing >= 0) {
          const updated = [...prev];
          updated[existing] = result;
          return updated;
        }
        return [result, ...prev];
      });

      toast.success(`Status checked for ${targetUrl}`);
    } catch (err: any) {
      toast.error(err.message || "Failed to check status");
      setResults((prev) => [
        { url: targetUrl, status: "error", message: err.message },
        ...prev.filter((r) => r.url !== targetUrl),
      ]);
    } finally {
      setIsChecking(false);
    }
  };

  const submitForIndexing = async (targetUrl: string) => {
    setIsSubmitting(true);
    try {
      const { data, error } = await supabase.functions.invoke("google-indexing", {
        body: { url: targetUrl, action: "index", type: "URL_UPDATED" },
      });

      if (error) throw error;

      if (data.success) {
        toast.success(`Successfully submitted ${targetUrl} for indexing`);
        setResults((prev) => [
          { url: targetUrl, status: "success", message: "Submitted for indexing" },
          ...prev.filter((r) => r.url !== targetUrl),
        ]);
        setUrl("");
      } else {
        throw new Error(data.error || "Unknown error");
      }
    } catch (err: any) {
      toast.error(err.message || "Failed to submit for indexing");
      setResults((prev) => [
        { url: targetUrl, status: "error", message: err.message },
        ...prev.filter((r) => r.url !== targetUrl),
      ]);
    } finally {
      setIsSubmitting(false);
    }
  };

  const indexAllBlogs = async () => {
    setIsBulkIndexing(true);
    let successCount = 0;
    let errorCount = 0;

    for (const blog of blogs) {
      const blogUrl = `${baseUrl}/blog/${blog.slug}`;
      try {
        const { data, error } = await supabase.functions.invoke("google-indexing", {
          body: { url: blogUrl, action: "index", type: "URL_UPDATED" },
        });

        if (error || !data.success) {
          errorCount++;
          setResults((prev) => [
            { url: blogUrl, status: "error", message: error?.message || data?.error },
            ...prev.filter((r) => r.url !== blogUrl),
          ]);
        } else {
          successCount++;
          setResults((prev) => [
            { url: blogUrl, status: "success", message: "Submitted" },
            ...prev.filter((r) => r.url !== blogUrl),
          ]);
        }
      } catch {
        errorCount++;
      }
      // Small delay to avoid rate limiting
      await new Promise((r) => setTimeout(r, 500));
    }

    setIsBulkIndexing(false);
    toast.success(`Indexed ${successCount} blogs, ${errorCount} failed`);
  };

  const getStatusIcon = (status: IndexingResult["status"]) => {
    switch (status) {
      case "success":
        return <CheckCircle className="w-4 h-4 text-green-500" />;
      case "error":
        return <XCircle className="w-4 h-4 text-red-500" />;
      case "not_indexed":
        return <Clock className="w-4 h-4 text-yellow-500" />;
      default:
        return <Clock className="w-4 h-4 text-muted-foreground" />;
    }
  };

  const getStatusBadge = (status: IndexingResult["status"]) => {
    switch (status) {
      case "success":
        return <Badge className="bg-green-500/10 text-green-500 border-green-500/20">Submitted</Badge>;
      case "error":
        return <Badge variant="destructive">Error</Badge>;
      case "not_indexed":
        return <Badge className="bg-yellow-500/10 text-yellow-500 border-yellow-500/20">Not Indexed</Badge>;
      default:
        return <Badge variant="secondary">Pending</Badge>;
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-foreground">Google Indexing Manager</h1>
        <p className="text-muted-foreground">Submit URLs to Google's Indexing API and check their status</p>
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm flex items-center gap-2">
              <Globe className="w-4 h-4 text-primary" />
              Sitemap
            </CardTitle>
          </CardHeader>
          <CardContent>
            <a
              href={sitemapUrl}
              target="_blank"
              rel="noreferrer"
              className="text-sm text-primary hover:underline flex items-center gap-1"
            >
              View Dynamic Sitemap <ExternalLink className="w-3 h-3" />
            </a>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm flex items-center gap-2">
              <FileText className="w-4 h-4 text-primary" />
              Published Blogs
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold">{blogs.length}</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm flex items-center gap-2">
              <Send className="w-4 h-4 text-primary" />
              Bulk Index
            </CardTitle>
          </CardHeader>
          <CardContent>
            <Button
              size="sm"
              onClick={indexAllBlogs}
              disabled={isBulkIndexing || blogs.length === 0}
            >
              {isBulkIndexing ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Indexing...
                </>
              ) : (
                <>Index All Blogs</>
              )}
            </Button>
          </CardContent>
        </Card>
      </div>

      {/* Manual URL Submission */}
      <Card>
        <CardHeader>
          <CardTitle>Submit URL for Indexing</CardTitle>
          <CardDescription>Enter a full URL to submit to Google's Indexing API</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex gap-2">
            <Input
              placeholder="https://codaptive.online/blog/your-post"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              className="flex-1"
            />
            <Button
              onClick={() => checkStatus(url)}
              disabled={!url || isChecking}
              variant="outline"
            >
              {isChecking ? <Loader2 className="w-4 h-4 animate-spin" /> : <Search className="w-4 h-4" />}
            </Button>
            <Button
              onClick={() => submitForIndexing(url)}
              disabled={!url || isSubmitting}
            >
              {isSubmitting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4 mr-2" />}
              Submit
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Quick Submit Buttons */}
      <Card>
        <CardHeader>
          <CardTitle>Quick Submit</CardTitle>
          <CardDescription>One-click submit for main pages</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex flex-wrap gap-2">
            {[
              { label: "Home", url: baseUrl },
              { label: "About", url: `${baseUrl}/about` },
              { label: "Blog", url: `${baseUrl}/blog` },
            ].map((page) => (
              <Button
                key={page.url}
                variant="outline"
                size="sm"
                onClick={() => submitForIndexing(page.url)}
                disabled={isSubmitting}
              >
                {page.label}
              </Button>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Blog Posts List */}
      <Card>
        <CardHeader>
          <CardTitle>Published Blog Posts</CardTitle>
          <CardDescription>Click to submit individual posts for indexing</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-2 max-h-64 overflow-y-auto">
            {blogs.map((blog) => {
              const blogUrl = `${baseUrl}/blog/${blog.slug}`;
              const result = results.find((r) => r.url === blogUrl);
              return (
                <div
                  key={blog.slug}
                  className="flex items-center justify-between p-3 bg-muted/50 rounded-lg"
                >
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium truncate">{blog.title}</p>
                    <p className="text-xs text-muted-foreground truncate">{blogUrl}</p>
                  </div>
                  <div className="flex items-center gap-2 ml-4">
                    {result && getStatusBadge(result.status)}
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => checkStatus(blogUrl)}
                    >
                      <Search className="w-4 h-4" />
                    </Button>
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => submitForIndexing(blogUrl)}
                    >
                      <Send className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              );
            })}
            {blogs.length === 0 && (
              <p className="text-sm text-muted-foreground text-center py-4">
                No published blogs yet
              </p>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Results Log */}
      {results.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center justify-between">
              <span>Recent Activity</span>
              <Button
                size="sm"
                variant="ghost"
                onClick={() => setResults([])}
              >
                <RefreshCw className="w-4 h-4 mr-2" />
                Clear
              </Button>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2 max-h-48 overflow-y-auto">
              {results.map((result, i) => (
                <div
                  key={`${result.url}-${i}`}
                  className="flex items-center gap-3 p-2 bg-muted/30 rounded text-sm"
                >
                  {getStatusIcon(result.status)}
                  <span className="flex-1 truncate font-mono text-xs">{result.url}</span>
                  {getStatusBadge(result.status)}
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
};

export default IndexingManager;
