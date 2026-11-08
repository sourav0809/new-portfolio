"use client";

import { Icons } from "@/components/icons";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { useSoundEffects } from "@/hooks/use-sound-effects";
import { DATA } from "@/data/resume";
import { Download, MailIcon, MapPinIcon, PhoneIcon } from "lucide-react";

const SOCIALS = [
  { label: "LinkedIn", href: DATA.contact.social.LinkedIn.url, icon: Icons.linkedin },
  { label: "GitHub", href: DATA.contact.social.GitHub.url, icon: Icons.github },
  { label: "Email", href: `mailto:${DATA.contact.email}`, icon: MailIcon },
];

const DETAILS = [
  { label: "Location", value: DATA.location, icon: MapPinIcon },
  { label: "Email", value: DATA.contact.email, href: `mailto:${DATA.contact.email}`, icon: MailIcon },
  { label: "Phone", value: DATA.contact.tel, href: `tel:${DATA.contact.tel.replace(/\s/g, "")}`, icon: PhoneIcon },
];

export function HeroSection() {
  const { play } = useSoundEffects();

  return (
    <div className="flex flex-col gap-8">
      <div className="flex flex-col-reverse items-start gap-8 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-1 flex-col gap-4">
          <h1 className="text-4xl font-semibold tracking-tight text-balance sm:text-5xl xl:text-6xl">
            {DATA.name}
          </h1>
          <p className="max-w-[560px] text-base leading-relaxed text-muted-foreground md:text-lg">
            Software Engineer at{" "}
            <a
              href={DATA.work[0].href}
              target="_blank"
              rel="noopener noreferrer"
              className="font-semibold text-foreground underline-offset-4 hover:underline"
            >
              {DATA.work[0].company}
            </a>
            , building <span className="font-semibold text-foreground">AI features</span> for{" "}
            <span className="font-semibold text-foreground">Clinical Documentation</span>.
          </p>
        </div>
        <Avatar className="size-24 shrink-0 border sm:size-32">
          {/* The photo is portrait: fill the circle and keep the face in frame. */}
          <AvatarImage alt={DATA.name} src={DATA.avatarUrl} className="object-cover object-[50%_12%]" />
          <AvatarFallback>{DATA.initials}</AvatarFallback>
        </Avatar>
      </div>

      <div className="flex items-center justify-between gap-4">
        <a
          className="flex w-fit items-center gap-2 rounded-md bg-foreground px-4 py-2 text-sm font-medium text-background transition-colors hover:bg-foreground/85"
          href={DATA.contact.social.Resume.url}
          target="_blank"
          rel="noopener noreferrer"
          onMouseEnter={() => play("hover")}
          onClick={() => play("click")}
        >
          <span>Resume</span>
          <Download size={16} />
        </a>
        <div className="flex gap-2">
          {SOCIALS.map(({ label, href, icon: Icon }) => (
            <a
              key={label}
              href={href}
              target={href.startsWith("mailto:") ? undefined : "_blank"}
              rel="noopener noreferrer"
              aria-label={label}
              title={label}
              onMouseEnter={() => play("hover")}
              onClick={() => play("click")}
              className="inline-flex size-10 items-center justify-center rounded-lg border border-border bg-card shadow-sm transition-colors hover:bg-secondary"
            >
              <Icon className="size-4" />
            </a>
          ))}
        </div>
      </div>

      <dl className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        {DETAILS.map(({ label, value, href, icon: Icon }) => (
          <div key={label} className="flex min-w-0 items-center gap-3">
            <dt className="flex size-9 shrink-0 items-center justify-center rounded-lg border border-border bg-card">
              <Icon className="size-4 text-muted-foreground" aria-hidden />
              <span className="sr-only">{label}</span>
            </dt>
            <dd className="truncate font-mono-label text-sm">
              {href ? (
                <a href={href} className="transition-colors hover:text-muted-foreground">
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
