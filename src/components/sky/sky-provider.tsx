"use client";

import { ANALYTICS_EVENTS, LIVE_SKY, type SkyPreviewSource } from "@/lib/analytics/events";
import { trackEvent } from "@/lib/analytics/mixpanel";
import {
  HOME_TIME_ZONE,
  getDominantPhase,
  getHourInTimeZone,
  getSkyWeights,
  isSkyPhase,
  weightsForPhase,
  type SkyPhase,
  type SkyWeights,
} from "@/lib/sky";
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";

/** The sky shifts slowly; once a minute keeps crossfades smooth without busy work. */
const SKY_REFRESH_INTERVAL_MS = 60_000;
/** `?sky=night` opens the page with that sky, handy for sharing or checking a look. */
const SKY_PREVIEW_QUERY_PARAM = "sky";

interface SkyContextValue {
  /** Null until mounted: the time is only read in the browser. */
  weights: SkyWeights | null;
  phase: SkyPhase | null;
  /** The phase of the real sky right now, ignoring any preview. */
  livePhase: SkyPhase | null;
  /** The phase being previewed instead of the live sky, if any. */
  previewPhase: SkyPhase | null;
  /** Shows a phase instead of the live sky; null returns to the live sky. */
  previewSky: (phase: SkyPhase | null, source: SkyPreviewSource) => void;
}

const SkyContext = createContext<SkyContextValue | null>(null);

function readPreviewFromUrl(): SkyPhase | null {
  const value = new URLSearchParams(window.location.search).get(SKY_PREVIEW_QUERY_PARAM);
  return isSkyPhase(value) ? value : null;
}

export function SkyProvider({ children }: { children: React.ReactNode }) {
  const [liveWeights, setLiveWeights] = useState<SkyWeights | null>(null);
  const [previewPhase, setPreviewPhaseState] = useState<SkyPhase | null>(null);

  useEffect(() => {
    setPreviewPhaseState(readPreviewFromUrl());
    const update = () => setLiveWeights(getSkyWeights(getHourInTimeZone(new Date(), HOME_TIME_ZONE)));
    update();
    const intervalId = setInterval(update, SKY_REFRESH_INTERVAL_MS);
    return () => clearInterval(intervalId);
  }, []);

  const previewSky = useCallback((phase: SkyPhase | null, source: SkyPreviewSource) => {
    setPreviewPhaseState(phase);
    trackEvent(ANALYTICS_EVENTS.SKY_PREVIEWED, { phase: phase ?? LIVE_SKY, source });
  }, []);

  const value = useMemo<SkyContextValue>(() => {
    const weights = previewPhase ? weightsForPhase(previewPhase) : liveWeights;
    return {
      weights,
      phase: weights ? getDominantPhase(weights) : null,
      livePhase: liveWeights ? getDominantPhase(liveWeights) : null,
      previewPhase,
      previewSky,
    };
  }, [liveWeights, previewPhase, previewSky]);

  return <SkyContext.Provider value={value}>{children}</SkyContext.Provider>;
}

export function useSky(): SkyContextValue {
  const context = useContext(SkyContext);
  if (!context) throw new Error("useSky must be used within a SkyProvider");
  return context;
}
