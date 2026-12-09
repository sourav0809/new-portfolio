import { DATA } from "@/data/resume";

/** The bare domain, e.g. "sourav.pro", for places that show the address as text. */
export const SITE_HOST = new URL(DATA.url).host;

/**
 * What link previews and search results say. Deliberately general: no
 * employer and no single project.
 */
export const SITE_TITLE = `${DATA.name} · Software Engineer`;
export const SITE_DESCRIPTION =
  "Software engineer crafting AI-powered products and full-stack web apps that feel fast, simple and calm to use. I also write about software engineering, generative AI and open source.";
