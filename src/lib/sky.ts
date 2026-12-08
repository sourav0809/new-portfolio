/**
 * The hero sky follows my local time: dawn, day, sunset or night, with a
 * gentle crossfade between them instead of a hard switch.
 */

export const HOME_TIME_ZONE = "Asia/Kolkata";

export const SKY_PHASES = ["dawn", "day", "sunset", "night"] as const;
export type SkyPhase = (typeof SKY_PHASES)[number];
export type SkyWeights = Record<SkyPhase, number>;

const HOURS_PER_DAY = 24;
const MINUTES_PER_HOUR = 60;

/**
 * Local hours (0-24) at which each phase shows on its own. Between two
 * neighbouring keyframes the sky blends linearly from one to the next, and
 * the last keyframe wraps around to the first (night through to dawn).
 */
const SKY_KEYFRAMES: readonly { hour: number; phase: SkyPhase }[] = [
  { hour: 4.5, phase: "night" },
  { hour: 6, phase: "dawn" },
  { hour: 8, phase: "day" },
  { hour: 16.5, phase: "day" },
  { hour: 18, phase: "sunset" },
  { hour: 19.5, phase: "night" },
];

function emptyWeights(): SkyWeights {
  return { dawn: 0, day: 0, sunset: 0, night: 0 };
}

/** One phase fully on, the rest off: used when previewing a sky. */
export function weightsForPhase(phase: SkyPhase): SkyWeights {
  return { ...emptyWeights(), [phase]: 1 };
}

/** How much each phase shows at a local hour (fractional, 0-24). The weights sum to 1. */
export function getSkyWeights(hour: number): SkyWeights {
  const normalizedHour = ((hour % HOURS_PER_DAY) + HOURS_PER_DAY) % HOURS_PER_DAY;
  const weights = emptyWeights();

  for (let index = 0; index < SKY_KEYFRAMES.length; index++) {
    const from = SKY_KEYFRAMES[index];
    const isLast = index === SKY_KEYFRAMES.length - 1;
    const to = isLast ? SKY_KEYFRAMES[0] : SKY_KEYFRAMES[index + 1];
    const toHour = isLast ? to.hour + HOURS_PER_DAY : to.hour;
    // Hours before the first keyframe belong to the wrapping segment.
    const hourInSegment =
      isLast && normalizedHour < from.hour ? normalizedHour + HOURS_PER_DAY : normalizedHour;

    if (hourInSegment < from.hour || hourInSegment >= toHour) continue;

    const progress = (hourInSegment - from.hour) / (toHour - from.hour);
    weights[from.phase] += 1 - progress;
    weights[to.phase] += progress;
    return weights;
  }

  return weightsForPhase("night");
}

/** The phase that shows the most, for labels and icons. */
export function getDominantPhase(weights: SkyWeights): SkyPhase {
  return SKY_PHASES.reduce((best, phase) => (weights[phase] > weights[best] ? phase : best));
}

/** The current hour (fractional) in a time zone, independent of the visitor's clock. */
export function getHourInTimeZone(date: Date, timeZone: string): number {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone,
    hour: "numeric",
    minute: "numeric",
    hourCycle: "h23",
  }).formatToParts(date);
  const hour = Number(parts.find((part) => part.type === "hour")?.value ?? 0);
  const minute = Number(parts.find((part) => part.type === "minute")?.value ?? 0);
  return hour + minute / MINUTES_PER_HOUR;
}

export function isSkyPhase(value: unknown): value is SkyPhase {
  return typeof value === "string" && (SKY_PHASES as readonly string[]).includes(value);
}
