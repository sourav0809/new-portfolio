"use client";

import { initAnalytics } from "@/lib/analytics/mixpanel";
import { observeSectionViews } from "@/lib/analytics/section-views";
import { useEffect } from "react";

/** Starts Mixpanel after hydration. Renders nothing. */
export function AnalyticsProvider() {
  useEffect(() => {
    initAnalytics();
    return observeSectionViews();
  }, []);

  return null;
}
