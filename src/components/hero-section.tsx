"use client";

import { AboutText } from "@/components/about-text";
import { SkyStatus } from "@/components/sky/sky-status";
import { Icons } from "@/components/icons";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { useSoundEffects } from "@/hooks/use-sound-effects";
import { DATA } from "@/data/resume";
import { ANALYTICS_EVENTS, CLICK_LOCATIONS, CONTACT_CHANNELS } from "@/lib/analytics/events";
import { trackEvent } from "@/lib/analytics/mixpanel";
import { HOME_TIME_ZONE } from "@/lib/sky";
import { ClockIcon, FileTextIcon, MailIcon, MapPinIcon, PhoneIcon } from "lucide-react";
import { useEffect, useState } from "react";

const SOCIALS = [
  { label: "LinkedIn", href: DATA.contact.social.LinkedIn.url, icon: Icons.linkedin, channel: CONTACT_CHANNELS.LINKEDIN },
  { label: "GitHub", href: DATA.contact.social.GitHub.url, icon: Icons.github, channel: CONTACT_CHANNELS.GITHUB },
  { label: "Email", href: `mailto:${DATA.contact.email}`, icon: MailIcon, channel: CONTACT_CHANNELS.EMAIL },
];

const TIME_ZONE_OFFSET_MINUTES = 330; // IST, UTC+5:30 (no daylight saving)

/** My local time, plus how far ahead/behind it is of the visitor's clock. */
function useLocalTime() {
  const [label, setLabel] = useState<{ time: string; diff: string } | null>(null);

  useEffect(() => {
    const update = () => {
      const now = new Date();
      const time = now.toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit", timeZone: HOME_TIME_ZONE });
      const delta = TIME_ZONE_OFFSET_MINUTES + now.getTimezoneOffset();
      const hours = Math.floor(Math.abs(delta) / 60);
      const minutes = Math.abs(delta) % 60;
      const span = [hours && `${hours}h`, minutes && `${minutes}m`].filter(Boolean).join(" ");
      setLabel({ time, diff: delta === 0 ? "same time" : `${span} ${delta > 0 ? "ahead" : "behind"}` });
    };
    update();
    const id = setInterval(update, 30_000);
    return () => clearInterval(id);
  }, []);

  return label;
}

export function HeroSection({ years }: { years: number }) {
  const { play } = useSoundEffects();
  const localTime = useLocalTime();

  // Rendered after mount: the visitor's time zone is only known in the browser.
  const details = [
    { label: "Location", value: DATA.location, icon: MapPinIcon },
    {
      label: "Local time",
      value: localTime ? (
        <>
          {localTime.time} <span className="text-muted-foreground">{"// "}{localTime.diff}</span>
        </>
      ) : (
        "—"
      ),
      icon: ClockIcon,
    },
    {
      label: "Email",
      value: DATA.contact.email,
      href: `mailto:${DATA.contact.email}`,
      icon: MailIcon,
      channel: CONTACT_CHANNELS.EMAIL,
    },
    {
      label: "Phone",
      value: DATA.contact.tel,
      href: `tel:${DATA.contact.tel.replace(/\s/g, "")}`,
      icon: PhoneIcon,
      channel: CONTACT_CHANNELS.PHONE,
    },
  ];

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-5">
        <SkyStatus />
        {/* Photo sits beside the heading to keep the intro compact. */}
        <div className="flex items-center gap-4 sm:gap-5">
          <Avatar className="size-16 shrink-0 border sm:size-20">
            {/* The photo is portrait: fill the circle and keep the face in frame. */}
            <AvatarImage alt={DATA.name} src={DATA.avatarUrl} className="object-cover object-[50%_12%]" />
            <AvatarFallback>{DATA.initials}</AvatarFallback>
          </Avatar>
          <h1 className="text-3xl font-bold tracking-tight text-balance sm:text-4xl xl:text-5xl">
            Hi, I&rsquo;m {DATA.name.split(" ")[0]}
          </h1>
        </div>
        <AboutText years={years} />
      </div>

      <div className="flex items-center justify-between gap-4">
        <a
          className="btn btn-primary h-10 px-4 text-sm"
          href={DATA.contact.social.Resume.url}
          target="_blank"
          rel="noopener noreferrer"
          onMouseEnter={() => play("hover")}
          onClick={() => {
            play("click");
            trackEvent(ANALYTICS_EVENTS.RESUME_OPENED, { location: CLICK_LOCATIONS.HERO });
          }}
        >
          <FileTextIcon className="size-4" />
          <span>Resume / CV</span>
        </a>
        <div className="flex gap-2">
          {SOCIALS.map(({ label, href, icon: Icon, channel }) => (
            <a
              key={label}
              href={href}
              target={href.startsWith("mailto:") ? undefined : "_blank"}
              rel="noopener noreferrer"
              aria-label={label}
              title={label}
              onMouseEnter={() => play("hover")}
              onClick={() => {
                play("click");
                trackEvent(ANALYTICS_EVENTS.CONTACT_LINK_CLICKED, { channel, location: CLICK_LOCATIONS.HERO });
              }}
              className="btn btn-secondary size-10"
            >
              <Icon className="size-4" />
            </a>
          ))}
        </div>
      </div>

      <dl className="grid grid-cols-1 gap-x-6 gap-y-2.5 sm:grid-cols-2">
        {details.map(({ label, value, href, icon: Icon, channel }) => (
          <div key={label} className="flex min-w-0 items-center gap-3">
            <dt className="flex size-8 shrink-0 items-center justify-center rounded-lg border border-border bg-card">
              <Icon className="size-4 text-muted-foreground" aria-hidden />
              <span className="sr-only">{label}</span>
            </dt>
            <dd className="truncate font-mono-label text-sm">
              {href && channel ? (
                <a
                  href={href}
                  onClick={() =>
                    trackEvent(ANALYTICS_EVENTS.CONTACT_LINK_CLICKED, {
                      channel,
                      location: CLICK_LOCATIONS.HERO_DETAILS,
                    })
                  }
                  className="transition-colors hover:text-muted-foreground"
                >
                  {value}
                </a>
              ) : (
                value
              )}
            </dd>
          </div>
        ))}
      </dl>
    </div>
  );
}
