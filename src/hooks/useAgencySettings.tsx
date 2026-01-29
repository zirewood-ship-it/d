import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";

interface SocialLinks {
  linkedin?: string;
  twitter?: string;
  instagram?: string;
  [key: string]: string | undefined;
}

interface AgencySettings {
  id: number;
  agency_name: string;
  logo_url: string | null;
  contact_email: string | null;
  phone_number: string | null;
  address: string | null;
  social_links: SocialLinks;
  created_at: string;
  updated_at: string;
}

interface UseAgencySettingsReturn {
  settings: AgencySettings | null;
  loading: boolean;
  error: Error | null;
  refetch: () => Promise<void>;
}

/**
 * Custom hook to fetch and manage agency settings
 * Useful for displaying agency info in Navbar, Footer, etc.
 *
 * @returns { settings, loading, error, refetch }
 */
export const useAgencySettings = (): UseAgencySettingsReturn => {
  const [settings, setSettings] = useState<AgencySettings | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  const fetchAgencySettings = async () => {
    try {
      setLoading(true);
      setError(null);

      // We remove the specific .eq("id", "1") to make it more robust
      // taking the single row that exists regardless of ID
      const { data, error: supabaseError } = await (supabase
        .from("agency_settings" as any)
        .select("*")
        .limit(1)
        .single() as any);

      if (supabaseError) {
        throw supabaseError;
      }

      setSettings(data as unknown as AgencySettings);
    } catch (err) {
      const error = err instanceof Error ? err : new Error("Failed to fetch agency settings");
      // Only log strictly necessary errors to avoid console noise
      console.error("useAgencySettings fetch error:", error);
      setError(error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAgencySettings();
  }, []);

  return {
    settings,
    loading,
    error,
    refetch: fetchAgencySettings,
  };
};

export default useAgencySettings;