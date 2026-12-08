"use client";

import { useDesktopMotion } from "@/hooks/use-desktop-motion";
import { useCallback, useRef } from "react";

/** Kept small: enough to feel physical, not enough to make text hard to read. */
const MAX_TILT_DEGREES = 3;

/**
 * Tracks the cursor over a card through CSS variables (no re-renders):
 * --spot-x / --spot-y for a light that follows it, --tilt-x / --tilt-y for a
 * slight 3D lean. Mouse only, and off when reduced motion is preferred.
 */
export function useSpotlightTilt<T extends HTMLElement>() {
  const elementRef = useRef<T>(null);
  const frameRef = useRef<number | null>(null);
  const isMotionEnabled = useDesktopMotion() === true;

  const onPointerMove = useCallback(
    (event: React.PointerEvent<T>) => {
      const element = elementRef.current;
      if (!element || event.pointerType !== "mouse") return;

      const { clientX, clientY } = event;
      if (frameRef.current !== null) cancelAnimationFrame(frameRef.current);
      frameRef.current = requestAnimationFrame(() => {
        frameRef.current = null;
        const bounds = element.getBoundingClientRect();
        const relativeX = (clientX - bounds.left) / bounds.width;
        const relativeY = (clientY - bounds.top) / bounds.height;
        element.style.setProperty("--spot-x", `${relativeX * 100}%`);
        element.style.setProperty("--spot-y", `${relativeY * 100}%`);
        if (!isMotionEnabled) return;
        element.style.setProperty("--tilt-x", `${(0.5 - relativeY) * 2 * MAX_TILT_DEGREES}deg`);
        element.style.setProperty("--tilt-y", `${(relativeX - 0.5) * 2 * MAX_TILT_DEGREES}deg`);
      });
    },
    [isMotionEnabled]
  );

  const onPointerLeave = useCallback(() => {
    const element = elementRef.current;
    if (frameRef.current !== null) cancelAnimationFrame(frameRef.current);
    frameRef.current = null;
    element?.style.setProperty("--tilt-x", "0deg");
    element?.style.setProperty("--tilt-y", "0deg");
  }, []);

  return { elementRef, onPointerMove, onPointerLeave };
}
