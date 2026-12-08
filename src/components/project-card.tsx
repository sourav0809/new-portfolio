"use client";

import { TechIcon } from "@/components/tech-icon";
import { useSoundEffects } from "@/hooks/use-sound-effects";
import { useSpotlightTilt } from "@/hooks/use-spotlight-tilt";
import { ANALYTICS_EVENTS, PROJECT_PREVIEW_LINK_TYPE, toAnalyticsValue } from "@/lib/analytics/events";
import { trackEvent } from "@/lib/analytics/mixpanel";
import { cn } from "@/lib/utils";
import { GlobeIcon } from "lucide-react";
import Image from "next/image";

interface Props {
  title: string;
  href?: string;
  category: string;
  description: string;
  dates: string;
  tags: readonly string[];
  image?: string;
  /** Tailwind gradient classes for the image panel. */
  gradient: string;
  /** The image is an app logo rather than a screenshot. */
  imageIsLogo?: boolean;
  isLive?: boolean;
  links?: readonly {
    type: string;
    href: string;
  }[];
  className?: string;
}

const LINK_LABELS: Record<string, string> = { Website: "Visit" };

function LinkIcon({ type }: { type: string }) {
  if (type === "Source") return <TechIcon name="GitHub" />;
  if (type === "Product Hunt") return <TechIcon name="Product Hunt" />;
  return <GlobeIcon className="size-3.5" />;
}

export function ProjectCard({
  title,
  href,
  category,
  description,
  dates,
  tags,
  image,
  gradient,
  imageIsLogo,
  isLive,
  links,
  className,
}: Props) {
  const { play } = useSoundEffects();
  const { elementRef, onPointerMove, onPointerLeave } = useSpotlightTilt<HTMLElement>();

  const handleLinkClick = (linkType: string, linkUrl?: string) => {
    play("click");
    trackEvent(ANALYTICS_EVENTS.PROJECT_LINK_CLICKED, {
      project_title: title,
      link_type: linkType,
      ...(linkUrl ? { link_url: linkUrl } : {}),
    });
  };

  return (
    <article
      ref={elementRef}
      className={cn(
        "spotlight-card group relative flex h-full flex-col rounded-3xl border border-border bg-card p-2.5 hover:shadow-lg hover:shadow-black/5",
        className
      )}
      onMouseEnter={() => play("hover")}
      onPointerMove={onPointerMove}
      onPointerLeave={onPointerLeave}
    >
      <a
        href={href || "#"}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={`Open ${title}`}
        onClick={() => handleLinkClick(PROJECT_PREVIEW_LINK_TYPE, href)}
        className={cn("relative block h-44 shrink-0 overflow-hidden rounded-2xl bg-gradient-to-br sm:h-48", gradient)}
      >
        {image && imageIsLogo && (
          <div className="absolute inset-0 flex items-center justify-center">
            <Image
              src={image}
              alt={title}
              width={88}
              height={88}
              className="size-20 rounded-2xl shadow-lg transition-transform duration-300 group-hover:-translate-y-1"
            />
          </div>
        )}
        {image && !imageIsLogo && (
          // Screenshot framed as a browser window peeking out of the panel.
          <div className="absolute -bottom-px -right-px left-[12%] top-[18%] overflow-hidden rounded-tl-lg border-l border-t border-black/10 bg-white shadow-xl transition-transform duration-300 group-hover:-translate-y-1">
            <div className="flex h-4 items-center gap-1 border-b border-black/5 bg-neutral-100 px-2">
              <span className="size-1.5 rounded-full bg-neutral-300" />
              <span className="size-1.5 rounded-full bg-neutral-300" />
              <span className="size-1.5 rounded-full bg-neutral-300" />
            </div>
            <div className="relative h-[calc(100%-1rem)]">
              <Image
                src={image}
                alt={title}
                fill
                sizes="(min-width: 640px) 360px, 90vw"
                className="object-cover object-left-top transition-transform duration-700 ease-out group-hover:scale-[1.04]"
              />
            </div>
          </div>
        )}
        {isLive && (
          <span className="absolute left-3 top-3 inline-flex items-center gap-1.5 rounded-full border border-white/60 bg-white/80 px-2.5 py-1 text-[11px] font-semibold text-emerald-700 shadow-sm backdrop-blur-md dark:border-white/10 dark:bg-black/50 dark:text-emerald-300">
            <span className="relative flex size-1.5">
              <span className="absolute inline-flex size-full animate-ping rounded-full bg-emerald-500 opacity-60 motion-reduce:hidden" />
              <span className="relative inline-flex size-1.5 rounded-full bg-emerald-500" />
            </span>
            Live
          </span>
        )}
      </a>

      <div className="flex flex-1 flex-col px-2.5 pb-1 pt-4">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <h3 className="text-lg font-semibold leading-tight tracking-tight">{title}</h3>
            <p className="mt-0.5 text-sm text-muted-foreground">{category}</p>
          </div>
          <time className="mt-1 shrink-0 font-mono-label text-[11px] tabular-nums text-muted-foreground">
            {dates}
          </time>
        </div>

        {/* Clamped so every card's text block is the same size; full text on hover. */}
        <p title={description} className="mt-3 line-clamp-3 text-sm leading-relaxed text-muted-foreground">
          {description}
        </p>

        <ul className="mt-4 flex flex-wrap gap-1.5" aria-label="Tech stack">
          {tags.map((tag) => (
            <li
              key={tag}
              className="inline-flex items-center gap-1.5 rounded-md border border-border bg-background px-2 py-0.5 text-xs font-medium"
            >
              <TechIcon name={tag} className="size-3" />
              {tag}
            </li>
          ))}
        </ul>

        {/* Pinned to the bottom so dividers line up across a row. */}
        {links && links.length > 0 && (
          <div className="mt-auto pt-4">
            <div className="flex flex-wrap gap-2 border-t border-border pt-3">
              {links.map((link) => (
                <a
                  key={link.href}
                  href={link.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => handleLinkClick(toAnalyticsValue(link.type), link.href)}
                  className="btn btn-secondary h-8 gap-1.5 px-2.5 text-xs"
                >
                  <LinkIcon type={link.type} />
                  {LINK_LABELS[link.type] ?? link.type}
                </a>
              ))}
            </div>
          </div>
        )}
      </div>
    </article>
  );
}
