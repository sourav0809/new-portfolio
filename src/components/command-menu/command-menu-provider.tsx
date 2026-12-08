"use client";

import { CommandMenu } from "@/components/command-menu/command-menu";
import { useSoundEffects } from "@/hooks/use-sound-effects";
import { ANALYTICS_EVENTS, type CommandMenuTrigger, COMMAND_MENU_TRIGGERS } from "@/lib/analytics/events";
import { trackEvent } from "@/lib/analytics/mixpanel";
import { AnimatePresence, motion } from "framer-motion";
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";

const TOAST_DURATION_MS = 2600;
const MENU_SHORTCUT_KEY = "k";
const QUICK_OPEN_KEY = "/";

interface CommandMenuContextValue {
  open: (trigger: CommandMenuTrigger) => void;
  /** "⌘K" on Apple devices, "Ctrl K" elsewhere; null until mounted. */
  shortcutLabel: string | null;
}

const CommandMenuContext = createContext<CommandMenuContextValue | null>(null);

function isTypingInField(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  return target.isContentEditable || ["INPUT", "TEXTAREA", "SELECT"].includes(target.tagName);
}

function isApplePlatform(): boolean {
  return /Mac|iPhone|iPad|iPod/.test(navigator.userAgent);
}

export function CommandMenuProvider({ children }: { children: React.ReactNode }) {
  const [isOpen, setIsOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [shortcutLabel, setShortcutLabel] = useState<string | null>(null);
  const previouslyFocusedRef = useRef<HTMLElement | null>(null);
  const toastTimerRef = useRef<ReturnType<typeof setTimeout>>();
  const { play } = useSoundEffects();

  const open = useCallback(
    (trigger: CommandMenuTrigger) => {
      previouslyFocusedRef.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
      setIsOpen(true);
      play("expand");
      trackEvent(ANALYTICS_EVENTS.COMMAND_MENU_OPENED, { trigger });
    },
    [play]
  );

  const close = useCallback(() => {
    setIsOpen(false);
    previouslyFocusedRef.current?.focus({ preventScroll: true });
  }, []);

  const notify = useCallback((message: string) => {
    setToastMessage(message);
    clearTimeout(toastTimerRef.current);
    toastTimerRef.current = setTimeout(() => setToastMessage(null), TOAST_DURATION_MS);
  }, []);

  useEffect(() => () => clearTimeout(toastTimerRef.current), []);

  useEffect(() => {
    setShortcutLabel(isApplePlatform() ? "⌘K" : "Ctrl K");
  }, []);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      const isMenuShortcut = (event.metaKey || event.ctrlKey) && event.key.toLowerCase() === MENU_SHORTCUT_KEY;
      if (isMenuShortcut) {
        event.preventDefault();
        if (isOpen) close();
        else open(COMMAND_MENU_TRIGGERS.KEYBOARD);
        return;
      }
      if (event.key === QUICK_OPEN_KEY && !isOpen && !isTypingInField(event.target)) {
        event.preventDefault();
        open(COMMAND_MENU_TRIGGERS.KEYBOARD);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, open, close]);

  // Keep the page behind the menu still while it's open.
  useEffect(() => {
    if (!isOpen) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, [isOpen]);

  const value = useMemo(() => ({ open, shortcutLabel }), [open, shortcutLabel]);

  return (
    <CommandMenuContext.Provider value={value}>
      {children}
      <AnimatePresence>{isOpen && <CommandMenu onClose={close} notify={notify} />}</AnimatePresence>
      <div aria-live="polite" className="pointer-events-none fixed inset-x-0 bottom-24 z-[70] flex justify-center px-4">
        <AnimatePresence>
          {toastMessage && (
            <motion.div
              key={toastMessage}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 8 }}
              className="rounded-full bg-foreground px-4 py-2 text-sm font-medium text-background shadow-lg"
            >
              {toastMessage}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </CommandMenuContext.Provider>
  );
}

export function useCommandMenu(): CommandMenuContextValue {
  const context = useContext(CommandMenuContext);
  if (!context) throw new Error("useCommandMenu must be used within a CommandMenuProvider");
  return context;
}
