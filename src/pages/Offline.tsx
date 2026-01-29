import { WifiOff, RefreshCw, Home } from "lucide-react";
import { Button } from "@/components/ui/button";

const Offline = () => {
  const handleRetry = () => {
    window.location.reload();
  };

  const handleGoHome = () => {
    window.location.href = "/";
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-background px-4">
      <div className="text-center max-w-md">
        {/* Animated offline icon */}
        <div className="relative mb-8">
          <div className="w-24 h-24 mx-auto rounded-full bg-destructive/10 flex items-center justify-center">
            <WifiOff className="w-12 h-12 text-destructive animate-pulse" />
          </div>
          {/* Pulsing ring */}
          <div className="absolute inset-0 w-24 h-24 mx-auto rounded-full border-2 border-destructive/30 animate-ping" />
        </div>

        <h1 className="font-heading text-3xl md:text-4xl font-bold text-foreground mb-4">
          You're Offline
        </h1>
        
        <p className="text-muted-foreground text-lg mb-8 leading-relaxed">
          It looks like you've lost your internet connection. Some features may be 
          unavailable until you're back online.
        </p>

        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <Button
            onClick={handleRetry}
            className="bg-primary hover:bg-primary/90 text-primary-foreground gap-2"
          >
            <RefreshCw className="w-4 h-4" />
            Try Again
          </Button>
          
          <Button
            onClick={handleGoHome}
            variant="outline"
            className="gap-2"
          >
            <Home className="w-4 h-4" />
            Go Home
          </Button>
        </div>

        <div className="mt-12 p-4 rounded-lg bg-muted/50 border border-border">
          <h3 className="font-medium text-foreground mb-2">While you're offline:</h3>
          <ul className="text-sm text-muted-foreground space-y-1 text-left">
            <li>• Previously visited pages may still be cached</li>
            <li>• Check your Wi-Fi or mobile data connection</li>
            <li>• Try moving closer to your router</li>
          </ul>
        </div>
      </div>
    </div>
  );
};

export default Offline;