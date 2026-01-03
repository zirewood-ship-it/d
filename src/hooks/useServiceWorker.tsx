import { useEffect, useState, useCallback } from "react";
import { useToast } from "@/hooks/use-toast";

interface ServiceWorkerState {
  isOnline: boolean;
  isUpdateAvailable: boolean;
  isInstalled: boolean;
  registration: ServiceWorkerRegistration | null;
}

export const useServiceWorker = () => {
  const { toast } = useToast();
  const [state, setState] = useState<ServiceWorkerState>({
    isOnline: navigator.onLine,
    isUpdateAvailable: false,
    isInstalled: false,
    registration: null,
  });

  // Clear all caches
  const clearCache = useCallback(async () => {
    try {
      const cacheNames = await caches.keys();
      await Promise.all(cacheNames.map((name) => caches.delete(name)));
      
      toast({
        title: "Cache Cleared",
        description: "All cached data has been removed.",
      });
      
      return true;
    } catch (error) {
      console.error("Failed to clear cache:", error);
      toast({
        title: "Error",
        description: "Failed to clear cache.",
        variant: "destructive",
      });
      return false;
    }
  }, [toast]);

  // Force update service worker
  const updateServiceWorker = useCallback(async () => {
    if (state.registration) {
      try {
        await state.registration.update();
        
        // If there's a waiting service worker, activate it
        if (state.registration.waiting) {
          state.registration.waiting.postMessage({ type: "SKIP_WAITING" });
        }
        
        toast({
          title: "Update Applied",
          description: "App has been updated. Refreshing...",
        });
        
        // Reload after a short delay
        setTimeout(() => window.location.reload(), 1000);
      } catch (error) {
        console.error("Failed to update service worker:", error);
      }
    }
  }, [state.registration, toast]);

  // Get cache size
  const getCacheSize = useCallback(async () => {
    try {
      if ("storage" in navigator && "estimate" in navigator.storage) {
        const estimate = await navigator.storage.estimate();
        return {
          usage: estimate.usage || 0,
          quota: estimate.quota || 0,
          usageFormatted: formatBytes(estimate.usage || 0),
          quotaFormatted: formatBytes(estimate.quota || 0),
        };
      }
      return null;
    } catch (error) {
      console.error("Failed to get cache size:", error);
      return null;
    }
  }, []);

  useEffect(() => {
    // Online/offline detection
    const handleOnline = () => {
      setState((prev) => ({ ...prev, isOnline: true }));
      toast({
        title: "Back Online",
        description: "Your connection has been restored.",
      });
    };

    const handleOffline = () => {
      setState((prev) => ({ ...prev, isOnline: false }));
      toast({
        title: "You're Offline",
        description: "Some features may be limited.",
        variant: "destructive",
      });
    };

    window.addEventListener("online", handleOnline);
    window.addEventListener("offline", handleOffline);

    // Service worker registration
    if ("serviceWorker" in navigator) {
      navigator.serviceWorker.ready.then((registration) => {
        setState((prev) => ({
          ...prev,
          registration,
          isInstalled: true,
        }));

        // Listen for updates
        registration.addEventListener("updatefound", () => {
          const newWorker = registration.installing;
          if (newWorker) {
            newWorker.addEventListener("statechange", () => {
              if (newWorker.state === "installed" && navigator.serviceWorker.controller) {
                setState((prev) => ({ ...prev, isUpdateAvailable: true }));
                toast({
                  title: "Update Available",
                  description: "A new version is ready. Click to update.",
                  action: (
                    <button
                      onClick={updateServiceWorker}
                      className="text-primary hover:underline text-sm font-medium"
                    >
                      Update
                    </button>
                  ),
                });
              }
            });
          }
        });
      });

      // Handle controller change (new SW activated)
      navigator.serviceWorker.addEventListener("controllerchange", () => {
        window.location.reload();
      });
    }

    return () => {
      window.removeEventListener("online", handleOnline);
      window.removeEventListener("offline", handleOffline);
    };
  }, [toast, updateServiceWorker]);

  return {
    ...state,
    clearCache,
    updateServiceWorker,
    getCacheSize,
  };
};

// Helper to format bytes
function formatBytes(bytes: number): string {
  if (bytes === 0) return "0 Bytes";
  const k = 1024;
  const sizes = ["Bytes", "KB", "MB", "GB"];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + " " + sizes[i];
}

export default useServiceWorker;