import { ANALYTICS_EVENTS } from "@/lib/analytics/events";
import { trackEvent } from "@/lib/analytics/mixpanel";

const TRACKED_SECTION_SELECTOR = "main section[id]";
/** A section counts as viewed once 40% of it is on screen. */
const SECTION_VISIBLE_RATIO = 0.4;

/**
 * Sends `section_viewed` the first time each section scrolls into view, giving a
 * scroll funnel (hero -> skills -> work -> ... -> contact). Returns a cleanup function.
 */
export function observeSectionViews(): () => void {
  if (typeof IntersectionObserver === "undefined") return () => {};

  const viewedSectionIds = new Set<string>();
  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        const sectionId = entry.target.id;
        if (!entry.isIntersecting || viewedSectionIds.has(sectionId)) continue;

        viewedSectionIds.add(sectionId);
        observer.unobserve(entry.target);
        trackEvent(ANALYTICS_EVENTS.SECTION_VIEWED, { section_id: sectionId });
      }
    },
    { threshold: SECTION_VISIBLE_RATIO }
  );

  document.querySelectorAll(TRACKED_SECTION_SELECTOR).forEach((section) => observer.observe(section));

  return () => observer.disconnect();
}
