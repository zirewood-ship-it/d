import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Plus, Trash2, Play, RefreshCw, Clock, CheckCircle, XCircle, Loader2, Send } from "lucide-react";

interface TopicQueueItem {
  id: string;
  keyword: string;
  status: string;
  created_at: string;
  updated_at: string;
}

const TopicQueueManager = () => {
  const [topics, setTopics] = useState<TopicQueueItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [newKeyword, setNewKeyword] = useState("");
  const [isRunning, setIsRunning] = useState(false);
  const [publishingId, setPublishingId] = useState<string | null>(null);
  const { isAdmin } = useAuth();
  const { toast } = useToast();

  useEffect(() => {
    fetchTopics();
  }, []);

  const fetchTopics = async () => {
    const { data, error } = await supabase
      .from("topic_queue")
      .select("*")
      .order("created_at", { ascending: false });

    if (!error && data) {
      setTopics(data);
    }
    setLoading(false);
  };

  const addTopic = async () => {
    if (!isAdmin) {
      toast({ title: "Access Denied", variant: "destructive" });
      return;
    }

    if (!newKeyword.trim()) {
      toast({ title: "Please enter a keyword", variant: "destructive" });
      return;
    }

    try {
      const { error } = await supabase.from("topic_queue").insert({
        keyword: newKeyword.trim(),
        status: "pending",
      });

      if (error) throw error;

      toast({ title: "Topic added to queue" });
      setNewKeyword("");
      fetchTopics();
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : "Unknown error";
      toast({ title: "Error", description: errorMessage, variant: "destructive" });
    }
  };

  const deleteTopic = async (id: string) => {
    if (!confirm("Remove this topic from the queue?")) return;

    try {
      const { error } = await supabase.from("topic_queue").delete().eq("id", id);
      if (error) throw error;
      toast({ title: "Topic removed" });
      fetchTopics();
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : "Unknown error";
      toast({ title: "Error", description: errorMessage, variant: "destructive" });
    }
  };

  const resetTopic = async (id: string) => {
    try {
      const { error } = await supabase
        .from("topic_queue")
        .update({ status: "pending" })
        .eq("id", id);
      if (error) throw error;
      toast({ title: "Topic reset to pending" });
      fetchTopics();
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : "Unknown error";
      toast({ title: "Error", description: errorMessage, variant: "destructive" });
    }
  };

  const runAutoBlogger = async () => {
    setIsRunning(true);
    try {
      const { data, error } = await supabase.functions.invoke("auto-blogger", {
        body: {},
      });

      if (error) throw error;

      if (data.message?.includes("No pending topics")) {
        toast({ title: "Queue Empty", description: "No pending topics to process" });
      } else if (data.success) {
        toast({
          title: "Blog Generated!",
          description: `Published: ${data.topic}`,
        });
      } else {
        toast({ title: "Result", description: JSON.stringify(data) });
      }

      fetchTopics();
    } catch (error: unknown) {
      console.error("Auto-blogger error:", error);
      const errorMessage = error instanceof Error ? error.message : "Unknown error";
      toast({ title: "Error", description: errorMessage, variant: "destructive" });
    } finally {
      setIsRunning(false);
    }
  };

  // Publish a single topic immediately
  const publishTopicNow = async (topic: TopicQueueItem) => {
    setPublishingId(topic.id);
    try {
      // First, mark topic as processing
      await supabase
        .from("topic_queue")
        .update({ status: "processing" })
        .eq("id", topic.id);

      // Invoke auto-blogger for this specific topic
      const { data, error } = await supabase.functions.invoke("auto-blogger", {
        body: { topicId: topic.id },
      });

      if (error) throw error;

      if (data.success) {
        toast({
          title: "Blog Published!",
          description: `"${topic.keyword}" has been published`,
        });
      } else {
        throw new Error(data.message || "Failed to publish");
      }

      fetchTopics();
    } catch (error: unknown) {
      console.error("Publish error:", error);
      const errorMessage = error instanceof Error ? error.message : "Failed to publish";
      toast({ title: "Error", description: errorMessage, variant: "destructive" });
      
      // Reset to pending on error
      await supabase
        .from("topic_queue")
        .update({ status: "pending" })
        .eq("id", topic.id);
      fetchTopics();
    } finally {
      setPublishingId(null);
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "pending":
        return (
          <Badge variant="outline" className="text-yellow-500 border-yellow-500/30">
            <Clock className="w-3 h-3 mr-1" />
            Pending
          </Badge>
        );
      case "processing":
        return (
          <Badge variant="outline" className="text-blue-500 border-blue-500/30">
            <Loader2 className="w-3 h-3 mr-1 animate-spin" />
            Processing
          </Badge>
        );
      case "completed":
        return (
          <Badge variant="outline" className="text-emerald-500 border-emerald-500/30">
            <CheckCircle className="w-3 h-3 mr-1" />
            Completed
          </Badge>
        );
      case "failed":
        return (
          <Badge variant="outline" className="text-destructive border-destructive/30">
            <XCircle className="w-3 h-3 mr-1" />
            Failed
          </Badge>
        );
      default:
        return <Badge variant="outline">{status}</Badge>;
    }
  };

  if (loading) {
    return <div className="p-8 text-muted-foreground">Loading...</div>;
  }

  const pendingCount = topics.filter((t) => t.status === "pending").length;

  return (
    <div className="p-8 bg-background min-h-full">
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="font-heading text-3xl font-bold text-foreground">Topic Queue</h1>
          <p className="text-muted-foreground mt-1">
            Manage keywords for auto-blogging • {pendingCount} pending
          </p>
        </div>
        <Button onClick={runAutoBlogger} disabled={isRunning || pendingCount === 0}>
          {isRunning ? (
            <Loader2 className="w-4 h-4 mr-2 animate-spin" />
          ) : (
            <Play className="w-4 h-4 mr-2" />
          )}
          Run Auto-Blogger
        </Button>
      </div>

      {/* Add Topic Form */}
      <div className="mb-8 p-6 rounded-xl bg-card border border-border">
        <h2 className="font-heading text-lg font-semibold mb-4">Add Topic</h2>
        <div className="flex gap-3">
          <Input
            value={newKeyword}
            onChange={(e) => setNewKeyword(e.target.value)}
            placeholder="Enter a blog topic keyword..."
            className="flex-1"
            onKeyDown={(e) => e.key === "Enter" && addTopic()}
          />
          <Button onClick={addTopic}>
            <Plus className="w-4 h-4 mr-2" />
            Add
          </Button>
        </div>
        <p className="text-sm text-muted-foreground mt-2">
          Example: "Best practices for React performance optimization"
        </p>
      </div>

      {/* Topic List */}
      <div className="space-y-3">
        {topics.map((topic) => (
          <div
            key={topic.id}
            className="p-4 rounded-xl bg-card border border-border flex items-center justify-between"
          >
            <div className="flex-1">
              <div className="flex items-center gap-3">
                <span className="font-medium text-foreground">{topic.keyword}</span>
                {getStatusBadge(topic.status)}
              </div>
              <p className="text-sm text-muted-foreground mt-1">
                Added {new Date(topic.created_at).toLocaleDateString()}
              </p>
            </div>

            <div className="flex items-center gap-2">
              {topic.status === "pending" && (
                <Button
                  variant="default"
                  size="sm"
                  onClick={() => publishTopicNow(topic)}
                  disabled={publishingId === topic.id || isRunning}
                  className="gap-1.5"
                >
                  {publishingId === topic.id ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <Send className="w-3.5 h-3.5" />
                  )}
                  Publish Now
                </Button>
              )}
              {(topic.status === "failed" || topic.status === "completed") && (
                <Button variant="ghost" size="sm" onClick={() => resetTopic(topic.id)} title="Reset to pending">
                  <RefreshCw className="w-4 h-4" />
                </Button>
              )}
              <Button
                variant="ghost"
                size="sm"
                onClick={() => deleteTopic(topic.id)}
                className="text-destructive hover:text-destructive"
              >
                <Trash2 className="w-4 h-4" />
              </Button>
            </div>
          </div>
        ))}

        {topics.length === 0 && (
          <div className="text-center py-12 text-muted-foreground">
            No topics in queue. Add some keywords to generate blog posts automatically.
          </div>
        )}
      </div>
    </div>
  );
};

export default TopicQueueManager;
