"use client";

import { useState, useEffect, useCallback, useRef } from "react";

const INACTIVITY_TIMEOUT = 4 * 60 * 1000; // 4 minutes in milliseconds
const SLEEP_MODE_STORAGE_KEY = "sleepModeActive";

export const useInactivity = () => {
  // Initialize state from localStorage if available
  const [isInactive, setIsInactive] = useState(() => {
    if (typeof window !== "undefined") {
      const stored = localStorage.getItem(SLEEP_MODE_STORAGE_KEY);
      return stored === "true";
    }
    return false;
  });
  const timeoutRef = useRef<NodeJS.Timeout | null>(null);

  const resetTimer = useCallback(() => {
    // Clear existing timeout
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
    }

    // If already inactive, don't reset (user needs to unlock)
    if (isInactive) {
      return;
    }

    // Set new timeout
    timeoutRef.current = setTimeout(() => {
      setIsInactive(true);
      // Persist inactive state to localStorage
      if (typeof window !== "undefined") {
        localStorage.setItem(SLEEP_MODE_STORAGE_KEY, "true");
      }
    }, INACTIVITY_TIMEOUT);
  }, [isInactive]);

  const unlock = useCallback(() => {
    setIsInactive(false);
    // Clear sleep mode state from localStorage
    if (typeof window !== "undefined") {
      localStorage.removeItem(SLEEP_MODE_STORAGE_KEY);
    }
    resetTimer();
  }, [resetTimer]);

  useEffect(() => {
    // Events that indicate user activity
    const events = [
      "mousedown",
      "mousemove",
      "keypress",
      "scroll",
      "touchstart",
      "click",
    ];

    // Add event listeners
    events.forEach((event) => {
      document.addEventListener(event, resetTimer, true);
    });

    // Start initial timer
    resetTimer();

    // Cleanup
    return () => {
      events.forEach((event) => {
        document.removeEventListener(event, resetTimer, true);
      });
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
    };
  }, [resetTimer]);

  return { isInactive, unlock };
};
