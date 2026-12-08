"use client";

import { useEffect } from "react";

const AWAY_TAB_TITLE = "👋 Come back, I'm still here";

/** Swaps the tab title while the visitor is on another tab, and restores it when they return. */
export function TabTitleNudge() {
  useEffect(() => {
    let originalTitle: string | null = null;

    const handleVisibilityChange = () => {
      if (document.visibilityState === "hidden") {
        originalTitle = document.title;
        document.title = AWAY_TAB_TITLE;
        return;
      }
      if (originalTitle !== null) {
        document.title = originalTitle;
        originalTitle = null;
      }
    };

    document.addEventListener("visibilitychange", handleVisibilityChange);
    return () => {
      document.removeEventListener("visibilitychange", handleVisibilityChange);
      if (originalTitle !== null) document.title = originalTitle;
    };
  }, []);

  return null;
}
