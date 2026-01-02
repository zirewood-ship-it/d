import { useEffect } from "react";

/**
 * Analytics Component
 * 
 * This component injects Google Analytics (GA4) and Microsoft Clarity scripts.
 * Replace the placeholder IDs before deploying to production:
 * - YOUR_MEASUREMENT_ID: Your Google Analytics GA4 Measurement ID (e.g., G-XXXXXXXXXX)
 * - YOUR_CLARITY_ID: Your Microsoft Clarity Project ID
 */
const Analytics = () => {
  useEffect(() => {
    // Google Analytics (GA4)
    const GA_MEASUREMENT_ID = "YOUR_MEASUREMENT_ID";
    
    if (GA_MEASUREMENT_ID !== "YOUR_MEASUREMENT_ID") {
      // Load gtag.js
      const gtagScript = document.createElement("script");
      gtagScript.async = true;
      gtagScript.src = `https://www.googletagmanager.com/gtag/js?id=${GA_MEASUREMENT_ID}`;
      document.head.appendChild(gtagScript);

      // Initialize gtag
      const gtagInit = document.createElement("script");
      gtagInit.innerHTML = `
        window.dataLayer = window.dataLayer || [];
        function gtag(){dataLayer.push(arguments);}
        gtag('js', new Date());
        gtag('config', '${GA_MEASUREMENT_ID}');
      `;
      document.head.appendChild(gtagInit);
    }

    // Microsoft Clarity
    const CLARITY_ID = "YOUR_CLARITY_ID";
    
    if (CLARITY_ID !== "YOUR_CLARITY_ID") {
      const clarityScript = document.createElement("script");
      clarityScript.innerHTML = `
        (function(c,l,a,r,i,t,y){
          c[a]=c[a]||function(){(c[a].q=c[a].q||[]).push(arguments)};
          t=l.createElement(r);t.async=1;t.src="https://www.clarity.ms/tag/"+i;
          y=l.getElementsByTagName(r)[0];y.parentNode.insertBefore(t,y);
        })(window, document, "clarity", "script", "${CLARITY_ID}");
      `;
      document.head.appendChild(clarityScript);
    }
  }, []);

  return null;
};

export default Analytics;
