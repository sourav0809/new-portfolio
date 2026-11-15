"use client";

import type { AnalyticsEventName, AnalyticsEventProperties } from "@/lib/analytics/events";
import { trackEvent } from "@/lib/analytics/mixpanel";
import type { AnchorHTMLAttributes, MouseEvent } from "react";

type TrackedLinkProps<EventName extends AnalyticsEventName> = AnchorHTMLAttributes<HTMLAnchorElement> & {
  eventName: EventName;
  eventProperties: AnalyticsEventProperties[EventName];
};

/** A plain `<a>` that sends a Mixpanel event on click; lets server components track links. */
export function TrackedLink<EventName extends AnalyticsEventName>({
  eventName,
  eventProperties,
  onClick,
  ...anchorProps
}: TrackedLinkProps<EventName>) {
  const handleClick = (event: MouseEvent<HTMLAnchorElement>) => {
    trackEvent(eventName, eventProperties);
    onClick?.(event);
  };

  return <a {...anchorProps} onClick={handleClick} />;
}
