"use client";

import dayImage from "@/assets/hero-clouds.webp";
import dawnImage from "@/assets/sky/dawn.jpg";
import nightImage from "@/assets/sky/night.jpg";
import sunsetImage from "@/assets/sky/sunset.jpg";
import { useSky } from "@/components/sky/sky-provider";
import { useDesktopMotion } from "@/hooks/use-desktop-motion";
import { SKY_PHASES, type SkyPhase, type SkyWeights } from "@/lib/sky";
import { motion, useMotionValue, useScroll, useSpring, useTransform } from "framer-motion";
import { useTheme } from "next-themes";
import Image, { type StaticImageData } from "next/image";
import { useEffect, useState } from "react";

const SKY_IMAGES: Record<SkyPhase, StaticImageData> = {
  dawn: dawnImage,
  day: dayImage,
  sunset: sunsetImage,
  night: nightImage,
};

type ResolvedTheme = "light" | "dark";

/**
 * How strongly each sky shows per theme. In light mode the night sky is only a
 * cool tint, so dark text stays readable; in dark mode it is the main look and
 * the daytime skies are a faint texture.
 */
const LAYER_MAX_OPACITY: Record<ResolvedTheme, SkyWeights> = {
  light: { dawn: 0.75, day: 0.6, sunset: 0.7, night: 0.35 },
  dark: { dawn: 0.1, day: 0.07, sunset: 0.12, night: 0.85 },
};

/** Below this weight a layer is invisible, so its image isn't fetched. */
const MIN_VISIBLE_WEIGHT = 0.01;

/** Matches .cloud-backdrop's height in globals.css. */
const BACKDROP_HEIGHT_PX = 680;
/** The sky scrolls at 65% of page speed, so it seems further away than the content. */
const SCROLL_PARALLAX_FACTOR = 0.35;
const POINTER_SHIFT_PX = 14;
const POINTER_SPRING = { stiffness: 40, damping: 20, mass: 0.8 };

const STAR_COUNT = 60;
const STAR_SEED = 20_260_809;

interface Star {
  left: number;
  top: number;
  size: number;
  delay: number;
  duration: number;
}

/** Small seeded PRNG so stars sit in the same places on the server, client and every visit. */
function createRandom(seed: number): () => number {
  let state = seed;
  return () => {
    state = (state + 0x6d2b79f5) | 0;
    let value = Math.imul(state ^ (state >>> 15), 1 | state);
    value = (value + Math.imul(value ^ (value >>> 7), 61 | value)) ^ value;
    return ((value ^ (value >>> 14)) >>> 0) / 4_294_967_296;
  };
}

const STARS: readonly Star[] = (() => {
  const random = createRandom(STAR_SEED);
  return Array.from({ length: STAR_COUNT }, () => ({
    left: random() * 100,
    // Upper part of the sky only; the lower part fades into the page anyway.
    top: random() * 65,
    size: random() < 0.85 ? 1 : 2,
    delay: random() * 6,
    duration: 3 + random() * 4,
  }));
})();

function SkyLayer({ phase, opacity }: { phase: SkyPhase; opacity: number }) {
  const [isLoaded, setIsLoaded] = useState(false);

  return (
    <Image
      src={SKY_IMAGES[phase]}
      alt=""
      fill
      priority
      sizes="100vw"
      onLoad={() => setIsLoaded(true)}
      className="sky-drift object-cover object-top transition-opacity duration-[1600ms] ease-out"
      style={{ opacity: isLoaded ? opacity : 0 }}
    />
  );
}

function Stars({ opacity }: { opacity: number }) {
  return (
    <div className="absolute inset-0 transition-opacity duration-[1600ms]" style={{ opacity }}>
      {STARS.map((star, index) => (
        <span
          key={index}
          className="sky-star absolute rounded-full bg-white"
          style={{
            left: `${star.left}%`,
            top: `${star.top}%`,
            width: star.size,
            height: star.size,
            animationDelay: `${star.delay}s`,
            animationDuration: `${star.duration}s`,
          }}
        />
      ))}
      <span className="sky-shooting-star" />
    </div>
  );
}

/** Moves the sky slightly with the cursor on devices with a precise pointer. */
function usePointerParallax(isEnabled: boolean) {
  const pointerX = useMotionValue(0);
  const pointerY = useMotionValue(0);
  const x = useSpring(pointerX, POINTER_SPRING);
  const y = useSpring(pointerY, POINTER_SPRING);

  useEffect(() => {
    if (!isEnabled || !window.matchMedia("(pointer: fine)").matches) return;

    const handlePointerMove = (event: PointerEvent) => {
      pointerX.set((event.clientX / window.innerWidth - 0.5) * -2 * POINTER_SHIFT_PX);
      pointerY.set((event.clientY / window.innerHeight - 0.5) * -2 * POINTER_SHIFT_PX);
    };
    window.addEventListener("pointermove", handlePointerMove, { passive: true });
    return () => window.removeEventListener("pointermove", handlePointerMove);
  }, [isEnabled, pointerX, pointerY]);

  return { x, y };
}

/** Clouds behind the intro, matching the time of day where I am, fading into the page. */
export function SkyBackdrop() {
  const { weights } = useSky();
  const { resolvedTheme } = useTheme();
  const isMotionEnabled = useDesktopMotion() === true;
  const theme: ResolvedTheme = resolvedTheme === "dark" ? "dark" : "light";

  // Once a layer has been shown it stays mounted, so it can fade out instead of vanishing.
  const [mountedPhases, setMountedPhases] = useState<ReadonlySet<SkyPhase>>(new Set());
  useEffect(() => {
    if (!weights) return;
    setMountedPhases((previous) => {
      const visible = SKY_PHASES.filter((phase) => weights[phase] > MIN_VISIBLE_WEIGHT);
      if (visible.every((phase) => previous.has(phase))) return previous;
      return new Set([...Array.from(previous), ...visible]);
    });
  }, [weights]);

  const { scrollY } = useScroll();
  const scrollOffset = useTransform(
    scrollY,
    [0, BACKDROP_HEIGHT_PX],
    [0, isMotionEnabled ? BACKDROP_HEIGHT_PX * SCROLL_PARALLAX_FACTOR : 0],
    { clamp: true }
  );
  const pointer = usePointerParallax(isMotionEnabled);
  const combinedY = useTransform(() => scrollOffset.get() + pointer.y.get());

  const starOpacity = weights && theme === "dark" ? weights.night : 0;

  return (
    <div aria-hidden className="cloud-backdrop">
      <motion.div className="absolute -inset-4" style={{ x: pointer.x, y: combinedY }}>
        {SKY_PHASES.filter((phase) => mountedPhases.has(phase)).map((phase) => (
          <SkyLayer
            key={phase}
            phase={phase}
            opacity={(weights?.[phase] ?? 0) * LAYER_MAX_OPACITY[theme][phase]}
          />
        ))}
        <Stars opacity={starOpacity} />
      </motion.div>
    </div>
  );
}
