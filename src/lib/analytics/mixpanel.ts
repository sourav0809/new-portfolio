import mixpanel, { type Config } from "mixpanel-browser";
import type { AnalyticsEventName, AnalyticsEventProperties } from "@/lib/analytics/events";

// Both values come from env only. NEXT_PUBLIC_* vars are inlined at build time,
// so a change needs a rebuild/redeploy.
const MIXPANEL_TOKEN = process.env.NEXT_PUBLIC_MIXPANEL_TOKEN?.trim();
/** Region endpoint of the Mixpanel project (e.g. India residency); the SDK defaults to US when unset. */
const MIXPANEL_API_HOST = process.env.NEXT_PUBLIC_MIXPANEL_API_HOST?.trim();

const IS_PRODUCTION = process.env.NODE_ENV === "production";
/** Local visits are not tracked unless explicitly enabled, so they don't inflate visitor counts. */
const IS_DEV_TRACKING_ENABLED = process.env.NEXT_PUBLIC_MIXPANEL_DEV_TRACKING === "true";

const APP_NAME = "portfolio";
/** Low-traffic site: record every session so any visit can be replayed. */
const SESSION_REPLAY_SAMPLE_PERCENT = 100;
const LOG_PREFIX = "[analytics]";

const MIXPANEL_CONFIG: Partial<Config> = {
  debug: !IS_PRODUCTION,
  persistence: "localStorage",
  autocapture: {
    pageview: "url-with-path-and-query-string",
    click: true,
    // Everything on the page is public, so button/link text makes click reports readable.
    capture_text_content: true,
    scroll: true,
    rage_click: true,
    dead_click: true,
    input: true,
    submit: true,
  },
  record_sessions_percent: SESSION_REPLAY_SAMPLE_PERCENT,
  // Public content only; inputs (none today) stay masked by the SDK default.
  record_mask_all_text: false,
  record_heatmap_data: true,
  ...(MIXPANEL_API_HOST ? { api_host: MIXPANEL_API_HOST } : {}),
};

let isInitialized = false;

function shouldTrack(): boolean {
  return typeof window !== "undefined" && (IS_PRODUCTION || IS_DEV_TRACKING_ENABLED);
}

/** Safe to call repeatedly (React strict mode, remounts); initializes once, in the browser only. */
export function initAnalytics(): void {
  if (isInitialized || !shouldTrack()) return;

  if (!MIXPANEL_TOKEN) {
    console.warn(`${LOG_PREFIX} NEXT_PUBLIC_MIXPANEL_TOKEN is not set; Mixpanel tracking is disabled.`);
    return;
  }

  try {
    mixpanel.init(MIXPANEL_TOKEN, MIXPANEL_CONFIG);
    mixpanel.register({
      app_name: APP_NAME,
      environment: IS_PRODUCTION ? "production" : "development",
    });
    isInitialized = true;
  } catch (error) {
    // Analytics must never break the site; surface the failure without throwing.
    console.warn(`${LOG_PREFIX} Mixpanel failed to initialize`, error);
  }
}

export function trackEvent<EventName extends AnalyticsEventName>(
  eventName: EventName,
  properties: AnalyticsEventProperties[EventName]
): void {
  if (!isInitialized) return;

  try {
    mixpanel.track(eventName, properties);
  } catch (error) {
    console.warn(`${LOG_PREFIX} Failed to track "${eventName}"`, error);
  }
}
