import { DATA } from "@/data/resume";

/** Whole years since the first role started (e.g. Mar 2024 → Nov 2026 ≈ 3). */
export function getExperienceYears(now = new Date()) {
  const first = new Date(`1 ${DATA.work[DATA.work.length - 1].start}`);
  const months = (now.getFullYear() - first.getFullYear()) * 12 + now.getMonth() - first.getMonth();
  return Math.max(1, Math.round(months / 12));
}
