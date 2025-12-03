"use client";

import { useState, useEffect, useCallback } from "react";
import { getMaintenanceStatus } from "@/lib/api";

export const useMaintenanceStatus = (pollingInterval: number = 30000) => {
  const [workInProgress, setWorkInProgress] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  const checkMaintenanceStatus = useCallback(async () => {
    try {
      const response = await getMaintenanceStatus();
      setWorkInProgress(response.data?.workInProgress ?? false);
    } catch (error) {
      // If the endpoint fails, assume maintenance is not active
      console.error("Failed to check maintenance status:", error);
      setWorkInProgress(false);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    // Check immediately on mount
    checkMaintenanceStatus();

    // Set up polling
    const intervalId = setInterval(checkMaintenanceStatus, pollingInterval);

    // Cleanup on unmount
    return () => clearInterval(intervalId);
  }, [checkMaintenanceStatus, pollingInterval]);

  return { workInProgress, isLoading };
};
