"use client";

import { Dock, DockIcon } from "@/components/magicui/dock";
import { AnimatedThemeToggler } from "@/components/ui/animated-theme-toggler";
import { buttonVariants } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { DATA } from "@/data/resume";
import { cn } from "@/lib/utils";
import { useDesktopMotion } from "@/hooks/use-desktop-motion";
import { useSoundEffects } from "@/hooks/use-sound-effects";
import { Volume2, VolumeX } from "lucide-react";
import { useTheme } from "next-themes";
import Link from "next/link";
import { useEffect, useState } from "react";

function SoundToggle() {
  const isDesktopMotion = useDesktopMotion();
  const { enabled, supported, toggle, play } = useSoundEffects();

  if (!isDesktopMotion || !supported) return null;

  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <button
          type="button"
          onClick={() => {
            toggle();
            setTimeout(() => play("toggle"), 30);
          }}
          className={cn(
            buttonVariants({ variant: "ghost", size: "icon" }),
            "size-10"
          )}
          aria-label={enabled ? "Mute sound effects" : "Enable sound effects"}
        >
          {enabled ? (
            <Volume2 className="size-4" />
          ) : (
            <VolumeX className="size-4" />
          )}
        </button>
      </TooltipTrigger>
      <TooltipContent>
        <p>{enabled ? "Sound on" : "Sound off"}</p>
      </TooltipContent>
    </Tooltip>
  );
}

function ThemeToggle() {
  const { resolvedTheme, setTheme } = useTheme();
  const { play } = useSoundEffects();
  // The theme is only known in the browser; render the default icon until mounted
  // so the server and first client render match (avoids a hydration error).
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  return (
    <Tooltip>
      {/* span wrapper: the toggler doesn't forward refs, which asChild needs. */}
      <TooltipTrigger asChild>
        <span className="inline-flex">
          <AnimatedThemeToggler
            variant="square"
            theme={mounted && resolvedTheme === "dark" ? "dark" : "light"}
            onThemeChange={(next) => {
              setTheme(next);
              play("toggle");
            }}
            className={cn(
              buttonVariants({ variant: "ghost", size: "icon" }),
              "size-10 [&_svg]:size-4"
            )}
          />
        </span>
      </TooltipTrigger>
      <TooltipContent>
        <p>Theme</p>
      </TooltipContent>
    </Tooltip>
  );
}

export default function Navbar() {
  const { play } = useSoundEffects();

  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-0 z-30 mx-auto mb-4 flex origin-bottom h-full max-h-14">
      <div className="fixed bottom-0 inset-x-0 h-16 w-full bg-background to-transparent backdrop-blur-lg [-webkit-mask-image:linear-gradient(to_top,black,transparent)] dark:bg-background"></div>
      <Dock className="z-50 pointer-events-auto relative mx-auto flex min-h-full h-full items-center px-1 bg-background [box-shadow:0_0_0_1px_rgba(0,0,0,.03),0_2px_4px_rgba(0,0,0,.05),0_12px_24px_rgba(0,0,0,.05)] transform-gpu dark:[border:1px_solid_rgba(255,255,255,.1)] dark:[box-shadow:0_-20px_80px_-20px_#ffffff1f_inset] ">
        {DATA.navbar.map((item) => (
          <DockIcon key={item.href}>
            <Tooltip>
              <TooltipTrigger asChild>
                <Link
                  href={item.href}
                  onMouseEnter={() => play("hover")}
                  onClick={() => play("click")}
                  className={cn(
                    buttonVariants({ variant: "ghost", size: "icon" }),
                    "size-10"
                  )}
                >
                  <item.icon className="size-4" />
                </Link>
              </TooltipTrigger>
              <TooltipContent>
                <p>{item.label}</p>
              </TooltipContent>
            </Tooltip>
          </DockIcon>
        ))}
        <Separator orientation="vertical" className="h-full" />
        {Object.entries(DATA.contact.social)
          .filter(([_, social]) => social.navbar)
          .map(([name, social]) => (
            <DockIcon key={name}>
              <Tooltip>
                <TooltipTrigger asChild>
                  <Link
                    href={social.url}
                    onMouseEnter={() => play("hover")}
                    onClick={() => play("click")}
                    className={cn(
                      buttonVariants({ variant: "ghost", size: "icon" }),
                      "size-10"
                    )}
                  >
                    <social.icon className="size-4" />
                  </Link>
                </TooltipTrigger>
                <TooltipContent>
                  <p>{name}</p>
                </TooltipContent>
              </Tooltip>
            </DockIcon>
          ))}
        <Separator orientation="vertical" className="h-full py-2" />
        <DockIcon>
          <SoundToggle />
        </DockIcon>
        <DockIcon>
          <ThemeToggle />
        </DockIcon>
      </Dock>
    </div>
  );
}
