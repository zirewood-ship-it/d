import { useEffect, useState } from "react";
import { Helmet } from "react-helmet-async";
import { supabase } from "@/integrations/supabase/client";

interface SiteScript {
  id: string;
  name: string;
  script_code: string;
  placement: "head" | "body_start" | "body_end";
  is_active: boolean;
}

/**
 * GlobalScriptLoader Component
 * Loads and injects site scripts into the appropriate locations:
 * - head: Via react-helmet-async (for meta scripts, tracking pixels, etc.)
 * - body_start & body_end: Via DOM manipulation (for analytics, ad networks, etc.)
 *
 * Place this component early in your App.tsx after <HelmetProvider>
 */
const GlobalScriptLoader = () => {
  const [scripts, setScripts] = useState<SiteScript[]>([]);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    // Fetch scripts from database on mount
    const fetchScripts = async () => {
      try {
        const { data, error } = await supabase
          .from("site_scripts" as any)
          .select("*")
          .eq("is_active", true);

        if (error) {
          console.error("Error fetching scripts:", error);
          return;
        }

        setScripts((data as unknown as SiteScript[]) || []);
        setLoaded(true);
      } catch (err) {
        console.error("Failed to load site scripts:", err);
        setLoaded(true);
      }
    };

    fetchScripts();
  }, []);

  // Handle body_start and body_end scripts
  useEffect(() => {
    if (!loaded) return;

    const bodyStartScripts = scripts.filter((s: SiteScript) => s.placement === "body_start");
    const bodyEndScripts = scripts.filter((s: SiteScript) => s.placement === "body_end");

    const scriptElements: HTMLScriptElement[] = [];

    // Inject body_start scripts at the beginning of body
    bodyStartScripts.forEach((script: SiteScript) => {
      try {
        const scriptEl = createAndInjectScript(script.script_code, document.body, "afterbegin");
        if (scriptEl) scriptElements.push(scriptEl);
      } catch (err) {
        console.error(`Failed to load script "${script.name}":`, err);
      }
    });

    // Inject body_end scripts at the end of body
    bodyEndScripts.forEach((script: SiteScript) => {
      try {
        const scriptEl = createAndInjectScript(script.script_code, document.body, "beforeend");
        if (scriptEl) scriptElements.push(scriptEl);
      } catch (err) {
        console.error(`Failed to load script "${script.name}":`, err);
      }
    });

    // Cleanup: Remove scripts on unmount or when scripts change
    return () => {
      scriptElements.forEach((el) => {
        try {
          el.remove();
        } catch (err) {
          console.error("Error removing script:", err);
        }
      });
    };
  }, [scripts, loaded]);

  /**
   * Create a script element from code and inject it into the DOM
   * Handles both external scripts and inline code
   */
  const createAndInjectScript = (
    code: string,
    parentElement: HTMLElement,
    position: "afterbegin" | "beforeend"
  ): HTMLScriptElement | null => {
    try {
      // Parse the code to check if it's an external script or inline code
      const parser = new DOMParser();
      const doc = parser.parseFromString(code, "text/html");
      const scriptTags = doc.querySelectorAll("script");

      if (scriptTags.length > 0) {
        // It's a script tag, use first one
        const originalScript = scriptTags[0];
        const newScript = document.createElement("script");

        // Copy attributes (async, defer, src, type, etc.)
        Array.from(originalScript.attributes).forEach((attr) => {
          newScript.setAttribute(attr.name, attr.value);
        });

        // Copy inline content if present
        if (originalScript.textContent) {
          newScript.textContent = originalScript.textContent;
        }

        // Inject into DOM
        if (position === "afterbegin") {
          parentElement.insertAdjacentElement("afterbegin", newScript);
        } else {
          parentElement.insertAdjacentElement("beforeend", newScript);
        }

        return newScript;
      } else {
        // It's inline code, wrap in a script tag
        const newScript = document.createElement("script");
        newScript.textContent = code;

        if (position === "afterbegin") {
          parentElement.insertAdjacentElement("afterbegin", newScript);
        } else {
          parentElement.insertAdjacentElement("beforeend", newScript);
        }

        return newScript;
      }
    } catch (err) {
      console.error("Error creating script element:", err);
      return null;
    }
  };

  // Get scripts for head injection via Helmet
  const headScripts = scripts.filter((s: SiteScript) => s.placement === "head");

  return (
    <>
      {/* Head Scripts - Injected via Helmet */}
      <Helmet>
        {headScripts.map((script: SiteScript) => {
          try {
            const parser = new DOMParser();
            const doc = parser.parseFromString(script.script_code, "text/html");
            const scriptTag = doc.querySelector("script");

            if (scriptTag?.src) {
              // External script
              return (
                <script
                  key={script.id}
                  src={scriptTag.src}
                  async={scriptTag.async}
                  defer={scriptTag.defer}
                  type={scriptTag.type || "text/javascript"}
                />
              );
            } else if (scriptTag?.textContent) {
              // Inline script
              return (
                <script
                  key={script.id}
                  type="text/javascript"
                  dangerouslySetInnerHTML={{ __html: scriptTag.textContent }}
                />
              );
            }
          } catch (err) {
            console.error(`Failed to parse head script "${script.name}":`, err);
          }
          return null;
        })}
      </Helmet>

      {/* Body scripts are handled via useEffect above */}
      {/* This component returns null as it doesn't render any visible content */}
    </>
  );
};

export default GlobalScriptLoader;
