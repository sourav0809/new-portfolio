"use client";

import { SKY_PHASE_DETAILS } from "@/components/sky/sky-phase-details";
import { useSky } from "@/components/sky/sky-provider";
import { Icons } from "@/components/icons";
import { DATA } from "@/data/resume";
import { useSoundEffects } from "@/hooks/use-sound-effects";
import {
  ANALYTICS_EVENTS,
  CLICK_LOCATIONS,
  CONTACT_CHANNELS,
  SKY_PREVIEW_SOURCES,
  type ContactChannel,
} from "@/lib/analytics/events";
import { trackEvent } from "@/lib/analytics/mixpanel";
import { launchConfetti } from "@/lib/confetti";
import { SKY_PHASES } from "@/lib/sky";
import {
  BriefcaseIcon,
  CopyIcon,
  FileTextIcon,
  FolderGit2Icon,
  GraduationCapIcon,
  type LucideIcon,
  MailIcon,
  MessageSquareQuoteIcon,
  MoonIcon,
  RotateCcwIcon,
  SendIcon,
  SunIcon,
  TerminalIcon,
  UserIcon,
  Volume2Icon,
  VolumeXIcon,
  WrenchIcon,
} from "lucide-react";
import { useTheme } from "next-themes";
import { useMemo } from "react";

export const COMMAND_GROUPS = {
  NAVIGATE: "Go to",
  CONTACT: "Contact",
  PREFERENCES: "Preferences",
  SKY: "Sky",
  SECRET: "Secret",
} as const;

export type CommandGroup = (typeof COMMAND_GROUPS)[keyof typeof COMMAND_GROUPS];

export interface Command {
  id: string;
  group: CommandGroup;
  label: string;
  /** Extra words the search should match. */
  keywords?: string;
  icon: LucideIcon | React.ComponentType<{ className?: string }>;
  /** Hidden until the query asks for it. */
  isSecret?: boolean;
  perform: () => void;
}

/** Shown only when the query starts with this. */
export const SECRET_COMMAND_PREFIX = "sudo";
const SECRET_COMMAND_LABEL = "sudo hire sourav";
const SECRET_EMAIL_SUBJECT = "sudo hire sourav";
/** Lets the confetti play before the email app takes focus. */
const SECRET_EMAIL_DELAY_MS = 1200;

const SECTIONS: readonly { id: string; label: string; icon: LucideIcon; keywords?: string }[] = [
  { id: "hero", label: "Intro", icon: UserIcon, keywords: "top home about" },
  { id: "skills", label: "Skills", icon: WrenchIcon, keywords: "stack tech" },
  { id: "work", label: "Experience", icon: BriefcaseIcon, keywords: "work jobs career" },
  { id: "projects", label: "Projects", icon: FolderGit2Icon, keywords: "portfolio apps" },
  { id: "recommendations", label: "Recommendations", icon: MessageSquareQuoteIcon, keywords: "testimonials reviews" },
  { id: "education", label: "Education", icon: GraduationCapIcon, keywords: "school college" },
  { id: "contact", label: "Contact", icon: SendIcon, keywords: "get in touch reach" },
];

function scrollToSection(sectionId: string): void {
  document.getElementById(sectionId)?.scrollIntoView({ behavior: "smooth", block: "start" });
}

function openExternal(url: string): void {
  window.open(url, "_blank", "noopener,noreferrer");
}

function trackContact(channel: ContactChannel): void {
  trackEvent(ANALYTICS_EVENTS.CONTACT_LINK_CLICKED, { channel, location: CLICK_LOCATIONS.COMMAND_MENU });
}

export function useCommands(notify: (message: string) => void): Command[] {
  const { resolvedTheme, setTheme } = useTheme();
  const { enabled: isSoundOn, supported: isSoundSupported, toggle: toggleSound } = useSoundEffects();
  const { previewPhase, previewSky } = useSky();

  return useMemo(() => {
    const isDark = resolvedTheme === "dark";
    const emailUrl = `mailto:${DATA.contact.email}`;

    const navigation: Command[] = SECTIONS.map((section) => ({
      id: `go-${section.id}`,
      group: COMMAND_GROUPS.NAVIGATE,
      label: section.label,
      keywords: section.keywords,
      icon: section.icon,
      perform: () => scrollToSection(section.id),
    }));

    const contact: Command[] = [
      {
        id: "copy-email",
        group: COMMAND_GROUPS.CONTACT,
        label: "Copy email address",
        keywords: DATA.contact.email,
        icon: CopyIcon,
        perform: () => {
          navigator.clipboard
            .writeText(DATA.contact.email)
            .then(() => notify("Email copied to clipboard"))
            .catch(() => notify(`Couldn't copy. It's ${DATA.contact.email}`));
          trackContact(CONTACT_CHANNELS.EMAIL);
        },
      },
      {
        id: "send-email",
        group: COMMAND_GROUPS.CONTACT,
        label: "Send an email",
        keywords: "mail write message",
        icon: MailIcon,
        perform: () => {
          trackContact(CONTACT_CHANNELS.EMAIL);
          window.location.href = emailUrl;
        },
      },
      {
        id: "open-resume",
        group: COMMAND_GROUPS.CONTACT,
        label: "Open resume",
        keywords: "cv pdf",
        icon: FileTextIcon,
        perform: () => {
          trackEvent(ANALYTICS_EVENTS.RESUME_OPENED, { location: CLICK_LOCATIONS.COMMAND_MENU });
          openExternal(DATA.contact.social.Resume.url);
        },
      },
      {
        id: "open-linkedin",
        group: COMMAND_GROUPS.CONTACT,
        label: "LinkedIn",
        keywords: "profile connect",
        icon: Icons.linkedin,
        perform: () => {
          trackContact(CONTACT_CHANNELS.LINKEDIN);
          openExternal(DATA.contact.social.LinkedIn.url);
        },
      },
      {
        id: "open-github",
        group: COMMAND_GROUPS.CONTACT,
        label: "GitHub",
        keywords: "code repos source",
        icon: Icons.github,
        perform: () => {
          trackContact(CONTACT_CHANNELS.GITHUB);
          openExternal(DATA.contact.social.GitHub.url);
        },
      },
    ];

    const preferences: Command[] = [
      {
        id: "toggle-theme",
        group: COMMAND_GROUPS.PREFERENCES,
        label: isDark ? "Switch to light theme" : "Switch to dark theme",
        keywords: "theme mode appearance",
        icon: isDark ? SunIcon : MoonIcon,
        perform: () => {
          const nextTheme = isDark ? "light" : "dark";
          setTheme(nextTheme);
          trackEvent(ANALYTICS_EVENTS.THEME_CHANGED, { theme: nextTheme });
        },
      },
      ...(isSoundSupported
        ? [
            {
              id: "toggle-sound",
              group: COMMAND_GROUPS.PREFERENCES,
              label: isSoundOn ? "Turn sound effects off" : "Turn sound effects on",
              keywords: "audio mute",
              icon: isSoundOn ? VolumeXIcon : Volume2Icon,
              perform: () => {
                toggleSound();
                trackEvent(ANALYTICS_EVENTS.SOUND_TOGGLED, { is_enabled: !isSoundOn });
              },
            },
          ]
        : []),
    ];

    const sky: Command[] = [
      ...SKY_PHASES.filter((phase) => phase !== previewPhase).map((phase) => ({
        id: `sky-${phase}`,
        group: COMMAND_GROUPS.SKY,
        label: `Preview the ${SKY_PHASE_DETAILS[phase].label.toLowerCase()} sky`,
        keywords: "background clouds time weather",
        icon: SKY_PHASE_DETAILS[phase].icon,
        perform: () => {
          previewSky(phase, SKY_PREVIEW_SOURCES.COMMAND_MENU);
          scrollToSection("hero");
        },
      })),
      ...(previewPhase
        ? [
            {
              id: "sky-live",
              group: COMMAND_GROUPS.SKY,
              label: "Back to the live sky",
              keywords: "reset real time",
              icon: RotateCcwIcon,
              perform: () => previewSky(null, SKY_PREVIEW_SOURCES.COMMAND_MENU),
            },
          ]
        : []),
    ];

    const secret: Command = {
      id: "sudo-hire",
      group: COMMAND_GROUPS.SECRET,
      label: SECRET_COMMAND_LABEL,
      icon: TerminalIcon,
      isSecret: true,
      perform: () => {
        launchConfetti();
        notify("Permission granted. Opening your email app…");
        trackContact(CONTACT_CHANNELS.EMAIL);
        setTimeout(() => {
          window.location.href = `${emailUrl}?subject=${encodeURIComponent(SECRET_EMAIL_SUBJECT)}`;
        }, SECRET_EMAIL_DELAY_MS);
      },
    };

    return [...navigation, ...contact, ...preferences, ...sky, secret];
  }, [resolvedTheme, setTheme, isSoundOn, isSoundSupported, toggleSound, previewPhase, previewSky, notify]);
}
