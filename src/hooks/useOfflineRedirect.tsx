import { useEffect, useCallback } from "react";
import { useNavigate, useLocation } from "react-router-dom";

const useOfflineRedirect = () => {
  const navigate = useNavigate();
  const location = useLocation();

  const handleOffline = useCallback(() => {
    // Don't redirect if already on offline page
    if (location.pathname !== "/offline") {
      // Store the current path to return to when back online
      sessionStorage.setItem("returnPath", location.pathname);
      navigate("/offline");
    }
  }, [navigate, location.pathname]);

  const handleOnline = useCallback(() => {
    // If on offline page and now online, redirect back
    if (location.pathname === "/offline") {
      const returnPath = sessionStorage.getItem("returnPath") || "/";
      sessionStorage.removeItem("returnPath");
      navigate(returnPath);
    }
  }, [navigate, location.pathname]);

  useEffect(() => {
    // Check initial state
    if (!navigator.onLine && location.pathname !== "/offline") {
      handleOffline();
    }

    window.addEventListener("offline", handleOffline);
    window.addEventListener("online", handleOnline);

    return () => {
      window.removeEventListener("offline", handleOffline);
      window.removeEventListener("online", handleOnline);
    };
  }, [handleOffline, handleOnline, location.pathname]);
};

export default useOfflineRedirect;