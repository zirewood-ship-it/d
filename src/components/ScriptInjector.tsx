import { useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";

export default function ScriptInjector() {
  useEffect(() => {
    const injectAll = async () => {
      // 1. Fetch Global IDs & Custom Scripts
      const [settingsRes, scriptsRes] = await Promise.all([
        (supabase.from("site_settings" as any) as any).select("*"),
        (supabase.from("site_scripts" as any) as any).select("*").eq("is_active", true)
      ]);

      // A. Inject Standard Google Services
      settingsRes.data?.forEach((s: any) => {
        if (!s.value) return;

        if (s.key === 'google_analytics_id') {
          const gaScript = document.createElement("script");
          gaScript.src = `https://www.googletagmanager.com/gtag/js?id=${s.value}`;
          gaScript.async = true;
          document.head.appendChild(gaScript);

          const inline = document.createElement("script");
          inline.innerHTML = `window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('js',new Date());gtag('config','${s.value}');`;
          document.head.appendChild(inline);
        }

        if (s.key === 'google_adsense_id') {
          const adScript = document.createElement("script");
          adScript.src = `https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${s.value}`;
          adScript.async = true;
          adScript.crossOrigin = "anonymous";
          document.head.appendChild(adScript);
        }
      });

      // B. Inject Custom Scripts (Clarity, FB, etc.)
      scriptsRes.data?.forEach((script: any) => {
        const container = document.createElement("div");
        container.innerHTML = script.script_code;
        const actualScript = container.querySelector("script");

        if (actualScript) {
          const newScript = document.createElement("script");
          Array.from(actualScript.attributes).forEach(attr => newScript.setAttribute(attr.name, attr.value));
          newScript.innerHTML = actualScript.innerHTML;
          
          if (script.placement === "head") document.head.appendChild(newScript);
          else if (script.placement === "body_start") document.body.prepend(newScript);
          else document.body.appendChild(newScript);
        }
      });
    };

    injectAll();
  }, []);

  return null;
}