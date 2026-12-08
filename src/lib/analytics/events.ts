/**
 * Single source of truth for every custom Mixpanel event and its properties.
 * Naming follows Mixpanel's convention: `object_verb` in snake_case, lowercase values.
 *
 * Page views, generic clicks, scroll depth, rage/dead clicks, referrer, UTM
 * params, device and location are captured automatically by Mixpanel
 * autocapture; these events add the portfolio-specific meaning on top.
 */
export const ANALYTICS_EVENTS = {
  RESUME_OPENED: "resume_opened",
  CONTACT_LINK_CLICKED: "contact_link_clicked",
  PROJECT_LINK_CLICKED: "project_link_clicked",
  COMPANY_LINK_CLICKED: "company_link_clicked",
  EXPERIENCE_DETAILS_TOGGLED: "experience_details_toggled",
  RECOMMENDATION_TOGGLED: "recommendation_toggled",
  RECOMMENDER_PROFILE_CLICKED: "recommender_profile_clicked",
  NAV_LINK_CLICKED: "nav_link_clicked",
  SECTION_VIEWED: "section_viewed",
  THEME_CHANGED: "theme_changed",
  SOUND_TOGGLED: "sound_toggled",
  SKY_PREVIEWED: "sky_previewed",
  COMMAND_MENU_OPENED: "command_menu_opened",
  COMMAND_RUN: "command_run",
  SKILL_FILTER_TOGGLED: "skill_filter_toggled",
} as const;

export type AnalyticsEventName = (typeof ANALYTICS_EVENTS)[keyof typeof ANALYTICS_EVENTS];

/** Where on the page a click happened, so the same link can be compared across placements. */
export const CLICK_LOCATIONS = {
  HERO: "hero",
  HERO_DETAILS: "hero_details",
  NAVBAR: "navbar",
  CONTACT_SECTION: "contact_section",
  COMMAND_MENU: "command_menu",
} as const;

export type ClickLocation = (typeof CLICK_LOCATIONS)[keyof typeof CLICK_LOCATIONS];

export const CONTACT_CHANNELS = {
  EMAIL: "email",
  PHONE: "phone",
  LINKEDIN: "linkedin",
  GITHUB: "github",
} as const;

export type ContactChannel = (typeof CONTACT_CHANNELS)[keyof typeof CONTACT_CHANNELS];

/** Where a sky preview was started from. */
export const SKY_PREVIEW_SOURCES = {
  HERO: "hero",
  COMMAND_MENU: "command_menu",
} as const;

export type SkyPreviewSource = (typeof SKY_PREVIEW_SOURCES)[keyof typeof SKY_PREVIEW_SOURCES];

/** The sky_previewed value when a preview ends and the live sky returns. */
export const LIVE_SKY = "live";

export const COMMAND_MENU_TRIGGERS = {
  KEYBOARD: "keyboard",
  NAVBAR: "navbar",
} as const;

export type CommandMenuTrigger = (typeof COMMAND_MENU_TRIGGERS)[keyof typeof COMMAND_MENU_TRIGGERS];

/** The project card's image panel; other link types come from the project data ("Website", "Source", ...). */
export const PROJECT_PREVIEW_LINK_TYPE = "preview";

export interface AnalyticsEventProperties {
  [ANALYTICS_EVENTS.RESUME_OPENED]: { location: ClickLocation };
  [ANALYTICS_EVENTS.CONTACT_LINK_CLICKED]: { channel: ContactChannel; location: ClickLocation };
  [ANALYTICS_EVENTS.PROJECT_LINK_CLICKED]: { project_title: string; link_type: string; link_url?: string };
  [ANALYTICS_EVENTS.COMPANY_LINK_CLICKED]: { company_name: string; link_url: string };
  [ANALYTICS_EVENTS.EXPERIENCE_DETAILS_TOGGLED]: { company_name: string; is_expanded: boolean };
  [ANALYTICS_EVENTS.RECOMMENDATION_TOGGLED]: { recommender_name: string; is_expanded: boolean };
  [ANALYTICS_EVENTS.RECOMMENDER_PROFILE_CLICKED]: { recommender_name: string };
  [ANALYTICS_EVENTS.NAV_LINK_CLICKED]: { label: string; link_url: string };
  [ANALYTICS_EVENTS.SECTION_VIEWED]: { section_id: string };
  [ANALYTICS_EVENTS.THEME_CHANGED]: { theme: string };
  [ANALYTICS_EVENTS.SOUND_TOGGLED]: { is_enabled: boolean };
  [ANALYTICS_EVENTS.SKY_PREVIEWED]: { phase: string; source: SkyPreviewSource };
  [ANALYTICS_EVENTS.COMMAND_MENU_OPENED]: { trigger: CommandMenuTrigger };
  [ANALYTICS_EVENTS.COMMAND_RUN]: { command_id: string };
  [ANALYTICS_EVENTS.SKILL_FILTER_TOGGLED]: { skill: string; is_active: boolean };
}

/** "Product Hunt" -> "product_hunt", so property values stay lowercase snake_case. */
export function toAnalyticsValue(label: string): string {
  return label.trim().toLowerCase().replace(/[^a-z0-9]+/g, "_").replace(/^_+|_+$/g, "");
}
