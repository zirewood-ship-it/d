import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Cookie, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";

interface ConsentSettings {
  necessary: boolean;
  analytics: boolean;
  advertising: boolean;
}

const CookieConsent = () => {
  const [isVisible, setIsVisible] = useState(false);
  const [showDetails, setShowDetails] = useState(false);
  const [settings, setSettings] = useState<ConsentSettings>({
    necessary: true,
    analytics: false,
    advertising: false,
  });

  useEffect(() => {
    const consent = localStorage.getItem("cookie-consent");
    if (!consent) {
      // Delay showing banner slightly for better UX
      const timer = setTimeout(() => setIsVisible(true), 1500);
      return () => clearTimeout(timer);
    }
  }, []);

  const saveConsent = (consentSettings: ConsentSettings) => {
    localStorage.setItem("cookie-consent", JSON.stringify(consentSettings));
    localStorage.setItem("cookie-consent-date", new Date().toISOString());
    setIsVisible(false);

    // Trigger consent update for Google services
    if (typeof window !== "undefined" && (window as any).gtag) {
      (window as any).gtag("consent", "update", {
        analytics_storage: consentSettings.analytics ? "granted" : "denied",
        ad_storage: consentSettings.advertising ? "granted" : "denied",
        ad_personalization: consentSettings.advertising ? "granted" : "denied",
        ad_user_data: consentSettings.advertising ? "granted" : "denied",
      });
    }
  };

  const acceptAll = () => {
    const allAccepted = { necessary: true, analytics: true, advertising: true };
    setSettings(allAccepted);
    saveConsent(allAccepted);
  };

  const acceptSelected = () => {
    saveConsent(settings);
  };

  const rejectAll = () => {
    const onlyNecessary = { necessary: true, analytics: false, advertising: false };
    setSettings(onlyNecessary);
    saveConsent(onlyNecessary);
  };

  return (
    <AnimatePresence>
      {isVisible && (
        <motion.div
          initial={{ y: 100, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: 100, opacity: 0 }}
          transition={{ type: "spring", damping: 25, stiffness: 300 }}
          className="fixed bottom-0 left-0 right-0 z-50 p-4 md:p-6"
        >
          <div className="max-w-4xl mx-auto bg-card/95 backdrop-blur-xl border border-border rounded-2xl shadow-2xl overflow-hidden">
            {/* Header */}
            <div className="flex items-center justify-between p-4 md:p-6 border-b border-border">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-primary/10 rounded-lg">
                  <Cookie className="w-5 h-5 text-primary" />
                </div>
                <h3 className="font-heading text-lg font-semibold text-foreground">
                  Cookie Preferences
                </h3>
              </div>
              <button
                onClick={rejectAll}
                className="p-2 hover:bg-muted rounded-lg transition-colors"
                aria-label="Close"
              >
                <X className="w-4 h-4 text-muted-foreground" />
              </button>
            </div>

            {/* Content */}
            <div className="p-4 md:p-6">
              <p className="text-muted-foreground text-sm mb-4">
                We use cookies to enhance your browsing experience, serve personalized ads, and analyze our traffic. 
                By clicking "Accept All", you consent to our use of cookies.
              </p>

              {/* Details Toggle */}
              <button
                onClick={() => setShowDetails(!showDetails)}
                className="text-primary text-sm font-medium hover:underline mb-4"
              >
                {showDetails ? "Hide details" : "Manage preferences"}
              </button>

              {/* Cookie Options */}
              <AnimatePresence>
                {showDetails && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: "auto", opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.2 }}
                    className="space-y-4 mb-6 overflow-hidden"
                  >
                    {/* Necessary */}
                    <div className="flex items-center justify-between p-3 bg-muted/50 rounded-lg">
                      <div>
                        <p className="font-medium text-foreground text-sm">Necessary</p>
                        <p className="text-xs text-muted-foreground">
                          Essential for the website to function properly
                        </p>
                      </div>
                      <Switch checked disabled className="opacity-50" />
                    </div>

                    {/* Analytics */}
                    <div className="flex items-center justify-between p-3 bg-muted/50 rounded-lg">
                      <div>
                        <p className="font-medium text-foreground text-sm">Analytics</p>
                        <p className="text-xs text-muted-foreground">
                          Help us understand how visitors interact with our website
                        </p>
                      </div>
                      <Switch
                        checked={settings.analytics}
                        onCheckedChange={(checked) =>
                          setSettings((prev) => ({ ...prev, analytics: checked }))
                        }
                      />
                    </div>

                    {/* Advertising */}
                    <div className="flex items-center justify-between p-3 bg-muted/50 rounded-lg">
                      <div>
                        <p className="font-medium text-foreground text-sm">Advertising</p>
                        <p className="text-xs text-muted-foreground">
                          Used to show personalized ads based on your interests
                        </p>
                      </div>
                      <Switch
                        checked={settings.advertising}
                        onCheckedChange={(checked) =>
                          setSettings((prev) => ({ ...prev, advertising: checked }))
                        }
                      />
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Actions */}
              <div className="flex flex-col sm:flex-row gap-3">
                <Button
                  variant="outline"
                  onClick={rejectAll}
                  className="flex-1 sm:flex-none"
                >
                  Reject All
                </Button>
                {showDetails && (
                  <Button
                    variant="outline"
                    onClick={acceptSelected}
                    className="flex-1 sm:flex-none"
                  >
                    Save Preferences
                  </Button>
                )}
                <Button
                  onClick={acceptAll}
                  className="flex-1 sm:flex-none bg-primary hover:bg-primary/90"
                >
                  Accept All
                </Button>
              </div>

              {/* Privacy Link */}
              <p className="text-xs text-muted-foreground mt-4 text-center">
                Read our{" "}
                <a href="/privacy" className="text-primary hover:underline">
                  Privacy Policy
                </a>{" "}
                for more information.
              </p>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default CookieConsent;
