"use client";

import { getNextSkyPhase, SKY_PHASE_DETAILS } from "@/components/sky/sky-phase-details";
import { useSky } from "@/components/sky/sky-provider";
import { useSoundEffects } from "@/hooks/use-sound-effects";
import { SKY_PREVIEW_SOURCES } from "@/lib/analytics/events";
import { cn } from "@/lib/utils";

/**
 * "Late night here, probably still shipping something." Clicking cycles
 * through the other skies and then back to the live one.
 */
export function SkyStatus({ className }: { className?: string }) {
  const { phase, livePhase, previewPhase, previewSky } = useSky();
  const { play } = useSoundEffects();

  // Keeps the line's height before mount so the hero doesn't shift.
  if (!phase || !livePhase) return <div className={cn("h-7", className)} aria-hidden />;

  const { caption, icon: Icon } = SKY_PHASE_DETAILS[phase];
  const nextPhase = getNextSkyPhase(phase);
  const isBackToLive = nextPhase === livePhase;

  const handleClick = () => {
    play("toggle");
    previewSky(isBackToLive ? null : nextPhase, SKY_PREVIEW_SOURCES.HERO);
  };

  return (
    <button
      type="button"
      onClick={handleClick}
      title={isBackToLive ? "Back to the live sky" : `Preview the ${SKY_PHASE_DETAILS[nextPhase].label.toLowerCase()} sky`}
      className={cn(
        "group inline-flex h-7 max-w-full items-center gap-2 self-start rounded-full border border-border/70 bg-card/60 pl-2 pr-3 text-xs text-muted-foreground backdrop-blur-sm transition-colors hover:border-border hover:text-foreground",
        className
      )}
    >
      <Icon className="size-3.5 shrink-0 text-accent-text transition-transform duration-500 group-hover:rotate-[20deg]" aria-hidden />
      <span className="truncate">{caption}</span>
      {previewPhase && (
        <span className="shrink-0 rounded-full bg-secondary px-1.5 py-px font-mono-label text-[10px] uppercase tracking-wide">
          preview
        </span>
      )}
    </button>
  );
}
