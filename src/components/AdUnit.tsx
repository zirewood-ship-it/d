import { useEffect, useRef, useState } from "react";

type AdType = "auto" | "horizontal" | "rectangle" | "in-article" | "fluid" | "autorelaxed";

interface AdUnitProps {
  type?: AdType;
  className?: string;
}

declare global {
  interface Window {
    adsbygoogle: any[];
  }
}

const AD_CONFIG: Record<AdType, { slot: string; format: string; layout?: string; style?: React.CSSProperties }> = {
  auto: {
    slot: "8129942192",
    format: "auto",
    style: { display: "block" },
  },
  horizontal: {
    slot: "8129942192",
    format: "horizontal",
    style: { display: "block" },
  },
  rectangle: {
    slot: "8129942192",
    format: "rectangle",
    style: { display: "block" },
  },
  "in-article": {
    slot: "9989323931",
    format: "fluid",
    layout: "in-article",
    style: { display: "block", textAlign: "center" },
  },
  fluid: {
    slot: "9989323931",
    format: "fluid",
    layout: "in-article",
    style: { display: "block", textAlign: "center" },
  },
  autorelaxed: {
    slot: "1396518045",
    format: "autorelaxed",
    style: { display: "block" },
  },
};

const AdUnit = ({ type = "auto", className = "" }: AdUnitProps) => {
  const adRef = useRef<HTMLModElement>(null);
  const isAdLoaded = useRef(false);
  const [isDev, setIsDev] = useState(false);

  const config = AD_CONFIG[type];

  useEffect(() => {
    // 1. Detect if we are in Lovable Editor OR Localhost
    const hostname = window.location.hostname;
    if (hostname.includes("lovable") || hostname.includes("localhost") || hostname === "127.0.0.1") {
      setIsDev(true);
    }

    // 2. Prevent double loading (Strict Mode safety)
    if (isAdLoaded.current) return;

    try {
      // 3. Only push the ad if we are in a valid browser environment
      if (typeof window !== "undefined") {
        (window.adsbygoogle = window.adsbygoogle || []).push({});
        isAdLoaded.current = true;
      }
    } catch (error) {
      console.error("AdSense error:", error);
    }
  }, []);

  return (
    <div className={`ad-container flex justify-center items-center py-4 my-4 ${className}`}>
      {/* 4. The Placeholder: Only shows in Lovable/Dev */}
      {isDev && (
        <div className="absolute z-50 bg-yellow-100/90 border border-yellow-500 text-yellow-700 text-xs px-2 py-1 rounded shadow-sm pointer-events-none">
          AdSpace: {type} (Preview)
        </div>
      )}

      {/* 5. The Real Ad Slot */}
      <ins
        ref={adRef}
        className="adsbygoogle"
        style={config.style}
        data-ad-client="ca-pub-5882258726162415"
        data-ad-slot={config.slot}
        data-ad-format={config.format}
        {...(config.layout && { "data-ad-layout": config.layout })}
        data-full-width-responsive="true"
      />
    </div>
  );
};

export default AdUnit;
