import { SKY_PHASES, type SkyPhase } from "@/lib/sky";
import { MoonStarIcon, SunIcon, SunriseIcon, SunsetIcon, type LucideIcon } from "lucide-react";

export interface SkyPhaseDetails {
  label: string;
  /** What I'm probably up to at this time of day. */
  caption: string;
  icon: LucideIcon;
}

export const SKY_PHASE_DETAILS: Record<SkyPhase, SkyPhaseDetails> = {
  dawn: { label: "Sunrise", caption: "Early morning here, chai's brewing.", icon: SunriseIcon },
  day: { label: "Daytime", caption: "Daytime here, probably deep in a pull request.", icon: SunIcon },
  sunset: { label: "Sunset", caption: "Sunset here, wrapping up the day's commits.", icon: SunsetIcon },
  night: { label: "Night", caption: "Late night here, probably still shipping something.", icon: MoonStarIcon },
};

/** The phase after this one, wrapping from night back to dawn. */
export function getNextSkyPhase(phase: SkyPhase): SkyPhase {
  return SKY_PHASES[(SKY_PHASES.indexOf(phase) + 1) % SKY_PHASES.length];
}
