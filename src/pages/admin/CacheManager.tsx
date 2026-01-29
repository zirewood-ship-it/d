import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { Trash2, RefreshCw, HardDrive, Database, Image, FileCode, Loader2 } from "lucide-react";
import { Progress } from "@/components/ui/progress";

interface CacheInfo {
  name: string;
  size: number;
  entries: number;
}

const CacheManager = () => {
  const { toast } = useToast();
  const navigate = useNavigate();
  const [caches, setCaches] = useState<CacheInfo[]>([]);
  const [loading, setLoading] = useState(true);
  const [clearing, setClearing] = useState<string | null>(null);
  const [storageInfo, setStorageInfo] = useState<{
    usage: number;
    quota: number;
    usageFormatted: string;
    quotaFormatted: string;
    percentage: number;
  } | null>(null);

  const formatBytes = (bytes: number): string => {
    if (bytes === 0) return "0 Bytes";
    const k = 1024;
    const sizes = ["Bytes", "KB", "MB", "GB"];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + " " + sizes[i];
  };

  const loadCacheInfo = async () => {
    setLoading(true);
    try {
      // Get storage estimate
      if ("storage" in navigator && "estimate" in navigator.storage) {
        const estimate = await navigator.storage.estimate();
        const usage = estimate.usage || 0;
        const quota = estimate.quota || 0;
        setStorageInfo({
          usage,
          quota,
          usageFormatted: formatBytes(usage),
          quotaFormatted: formatBytes(quota),
          percentage: quota > 0 ? (usage / quota) * 100 : 0,
        });
      }

      // Get cache details
      if ("caches" in window) {
        const cacheNames = await window.caches.keys();
        const cacheDetails: CacheInfo[] = [];

        for (const name of cacheNames) {
          const cache = await window.caches.open(name);
          const keys = await cache.keys();
          
          // Estimate size (rough calculation)
          let totalSize = 0;
          for (const request of keys.slice(0, 10)) {
            try {
              const response = await cache.match(request);
              if (response) {
                const blob = await response.clone().blob();
                totalSize += blob.size;
              }
            } catch {
              // Ignore errors for individual entries
            }
          }
          
          // Extrapolate if there are more entries
          if (keys.length > 10) {
            totalSize = (totalSize / 10) * keys.length;
          }

          cacheDetails.push({
            name,
            size: totalSize,
            entries: keys.length,
          });
        }

        setCaches(cacheDetails);
      }
    } catch (error) {
      console.error("Failed to load cache info:", error);
      toast({
        title: "Error",
        description: "Failed to load cache information",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCacheInfo();
  }, []);

  const clearCache = async (cacheName: string) => {
    setClearing(cacheName);
    try {
      await window.caches.delete(cacheName);
      toast({
        title: "Cache Cleared",
        description: `Successfully cleared "${cacheName}"`,
      });
      await loadCacheInfo();
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to clear cache",
        variant: "destructive",
      });
    } finally {
      setClearing(null);
    }
  };

  const clearAllCaches = async () => {
    setClearing("all");
    try {
      const cacheNames = await window.caches.keys();
      await Promise.all(cacheNames.map((name) => window.caches.delete(name)));
      toast({
        title: "All Caches Cleared",
        description: "Successfully cleared all cached data",
      });
      await loadCacheInfo();
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to clear caches",
        variant: "destructive",
      });
    } finally {
      setClearing(null);
    }
  };

  const forceUpdate = () => {
    if ("serviceWorker" in navigator && navigator.serviceWorker.controller) {
      navigator.serviceWorker.controller.postMessage({ type: "SKIP_WAITING" });
      toast({
        title: "Update Triggered",
        description: "App will refresh with the latest version",
      });
      setTimeout(() => window.location.reload(), 1000);
    } else {
      window.location.reload();
    }
  };

  const getCacheIcon = (name: string) => {
    if (name.includes("image")) return <Image className="w-5 h-5" />;
    if (name.includes("font")) return <FileCode className="w-5 h-5" />;
    if (name.includes("api")) return <Database className="w-5 h-5" />;
    return <HardDrive className="w-5 h-5" />;
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-heading text-2xl font-bold text-foreground">Cache Management</h1>
          <p className="text-muted-foreground">Manage cached data and storage for the PWA</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={loadCacheInfo} disabled={loading}>
            <RefreshCw className={`w-4 h-4 mr-2 ${loading ? "animate-spin" : ""}`} />
            Refresh
          </Button>
          <Button variant="outline" onClick={forceUpdate}>
            <RefreshCw className="w-4 h-4 mr-2" />
            Force Update
          </Button>
        </div>
      </div>

      {/* Storage Overview */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <HardDrive className="w-5 h-5" />
            Storage Usage
          </CardTitle>
          <CardDescription>
            Overall storage consumption by the application
          </CardDescription>
        </CardHeader>
        <CardContent>
          {storageInfo ? (
            <div className="space-y-4">
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Used: {storageInfo.usageFormatted}</span>
                <span className="text-muted-foreground">Available: {storageInfo.quotaFormatted}</span>
              </div>
              <Progress value={storageInfo.percentage} className="h-3" />
              <p className="text-xs text-muted-foreground text-center">
                {storageInfo.percentage.toFixed(2)}% of available storage used
              </p>
            </div>
          ) : (
            <p className="text-muted-foreground text-sm">Storage information unavailable</p>
          )}
        </CardContent>
      </Card>

      {/* Cache List */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="flex items-center gap-2">
                <Database className="w-5 h-5" />
                Cached Data
              </CardTitle>
              <CardDescription>
                Individual cache buckets managed by the service worker
              </CardDescription>
            </div>
            <Button
              variant="destructive"
              size="sm"
              onClick={clearAllCaches}
              disabled={clearing === "all" || caches.length === 0}
            >
              {clearing === "all" ? (
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
              ) : (
                <Trash2 className="w-4 h-4 mr-2" />
              )}
              Clear All
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="flex items-center justify-center py-8">
              <Loader2 className="w-6 h-6 animate-spin text-muted-foreground" />
            </div>
          ) : caches.length > 0 ? (
            <div className="space-y-3">
              {caches.map((cache) => (
                <div
                  key={cache.name}
                  className="flex items-center justify-between p-4 rounded-lg bg-muted/30 border border-border"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center text-primary">
                      {getCacheIcon(cache.name)}
                    </div>
                    <div>
                      <p className="font-medium text-foreground text-sm">{cache.name}</p>
                      <p className="text-xs text-muted-foreground">
                        {cache.entries} entries • ~{formatBytes(cache.size)}
                      </p>
                    </div>
                  </div>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => clearCache(cache.name)}
                    disabled={clearing === cache.name}
                    className="text-destructive hover:text-destructive hover:bg-destructive/10"
                  >
                    {clearing === cache.name ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                      <Trash2 className="w-4 h-4" />
                    )}
                  </Button>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-8">
              <HardDrive className="w-12 h-12 mx-auto text-muted-foreground/50 mb-3" />
              <p className="text-muted-foreground">No cached data found</p>
              <p className="text-xs text-muted-foreground mt-1">
                Caches will be populated as you browse the app
              </p>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Tips */}
      <Card>
        <CardHeader>
          <CardTitle>Cache Tips</CardTitle>
        </CardHeader>
        <CardContent>
          <ul className="space-y-2 text-sm text-muted-foreground">
            <li>• <strong>Images Cache:</strong> Stores images for faster loading</li>
            <li>• <strong>API Cache:</strong> Caches API responses for offline access</li>
            <li>• <strong>Fonts Cache:</strong> Keeps fonts available offline</li>
            <li>• <strong>Static Resources:</strong> JavaScript and CSS files</li>
            <li className="pt-2 text-xs">
              Clearing caches may temporarily slow down the app as resources are re-downloaded.
            </li>
          </ul>
        </CardContent>
      </Card>
    </div>
  );
};

export default CacheManager;