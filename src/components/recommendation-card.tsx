"use client";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { useSoundEffects } from "@/hooks/use-sound-effects";
import { ANALYTICS_EVENTS } from "@/lib/analytics/events";
import { trackEvent } from "@/lib/analytics/mixpanel";
import { ChevronDown, ChevronUp, Linkedin } from "lucide-react";
import { useState } from "react";

interface RecommendationCardProps {
  name: string;
  role: string;
  relationship: string;
  avatarUrl: string;
  recommendation: string;
  linkedinUrl?: string;
}

export function RecommendationCard({
  name,
  role,
  relationship,
  avatarUrl,
  recommendation,
  linkedinUrl,
}: RecommendationCardProps) {
  const [isExpanded, setIsExpanded] = useState(false);
  const { play } = useSoundEffects();

  // Split recommendation into paragraphs for proper spacing
  const paragraphs = recommendation
    .split("\n\n")
    .filter((p) => p.trim().length > 0);

  // Preview enough paragraphs to read as a real quote (~160 chars), not just one short line.
  let previewCount = 1;
  while (
    previewCount < paragraphs.length &&
    paragraphs.slice(0, previewCount).join(" ").length < 160
  ) {
    previewCount++;
  }
  const previewParagraphs = paragraphs.slice(0, previewCount);
  const remainingParagraphs = paragraphs.slice(previewCount);
  const hasMore = remainingParagraphs.length > 0;

  const toggleExpanded = () => {
    play(isExpanded ? "collapse" : "expand");
    trackEvent(ANALYTICS_EVENTS.RECOMMENDATION_TOGGLED, { recommender_name: name, is_expanded: !isExpanded });
    setIsExpanded((prev) => !prev);
  };

  return (
    <div className="overflow-hidden rounded-lg border border-border bg-card">

      {/* Header: Avatar + Name + Role */}
      <div className="px-5 pt-5 pb-3">
        <div className="flex items-start gap-3.5">
          <Avatar className="size-12 border border-border shadow-sm flex-shrink-0">
            <AvatarImage alt={name} src={avatarUrl} className="object-cover" />
            <AvatarFallback className="text-xs font-semibold bg-muted">
              {name
                .split(" ")
                .map((n) => n[0])
                .join("")}
            </AvatarFallback>
          </Avatar>

          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2">
              <h4 className="text-base font-semibold text-foreground leading-tight">
                {name}
              </h4>
              {linkedinUrl && (
                <a
                  href={linkedinUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => trackEvent(ANALYTICS_EVENTS.RECOMMENDER_PROFILE_CLICKED, { recommender_name: name })}
                  className="text-muted-foreground hover:text-accent-text transition-colors flex-shrink-0"
                  aria-label={`${name}'s LinkedIn profile`}
                >
                  <Linkedin className="size-3.5" />
                </a>
              )}
            </div>
            <p className="text-sm text-muted-foreground mt-0.5 leading-snug">
              {role}
            </p>
            <p className="mt-1 text-xs text-muted-foreground">
              {relationship}
            </p>
          </div>
        </div>
      </div>

      {/* Divider */}
      <div className="mx-5 h-px bg-border" />

      {/* Recommendation Text */}
      <div className="px-5 pt-3 pb-4">
        <div className="space-y-3">
          {/* Preview — first paragraph, always visible */}
          {previewParagraphs.map((para, i) => (
            <p key={i} className="text-base leading-relaxed text-foreground">
              {para}
            </p>
          ))}

          {isExpanded &&
            remainingParagraphs.map((para, i) => (
              <p key={i} className="text-base leading-relaxed text-foreground">
                {para}
              </p>
            ))}
        </div>

        {/* Read More / Read Less Button */}
        {hasMore && (
          <button
            type="button"
            onClick={toggleExpanded}
            className="mt-3 flex items-center gap-1 text-sm font-medium text-muted-foreground hover:text-foreground transition-colors duration-200 group"
          >
            <span className="underline underline-offset-2 decoration-muted-foreground/30 group-hover:decoration-foreground/60 transition-colors">
              {isExpanded ? "Show less" : "Read more"}
            </span>
            {isExpanded ? (
              <ChevronUp className="size-3.5 transition-transform" />
            ) : (
              <ChevronDown className="size-3.5 transition-transform" />
            )}
          </button>
        )}
      </div>
    </div>
  );
}
