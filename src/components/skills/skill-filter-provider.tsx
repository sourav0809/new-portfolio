"use client";

import { useSoundEffects } from "@/hooks/use-sound-effects";
import { ANALYTICS_EVENTS } from "@/lib/analytics/events";
import { trackEvent } from "@/lib/analytics/mixpanel";
import { getSkillUsage, type SkillUsage } from "@/lib/skill-usage";
import { AnimatePresence, motion } from "framer-motion";
import { XIcon } from "lucide-react";
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";

interface SkillFilterContextValue {
  /** The skill picked to highlight its projects and roles across the page. */
  activeSkill: string | null;
  activeUsage: SkillUsage | null;
  toggleSkill: (skill: string) => void;
  clearSkill: () => void;
}

const SkillFilterContext = createContext<SkillFilterContextValue | null>(null);

function pluralize(count: number, singular: string, plural: string): string {
  return `${count} ${count === 1 ? singular : plural}`;
}

function ActiveSkillBanner({ skill, usage, onClear }: { skill: string; usage: SkillUsage; onClear: () => void }) {
  const counts = [
    usage.companies.length > 0 && pluralize(usage.companies.length, "company", "companies"),
    usage.projects.length > 0 && pluralize(usage.projects.length, "project", "projects"),
  ].filter(Boolean);

  return (
    <motion.div
      initial={{ opacity: 0, y: -12 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -12 }}
      transition={{ duration: 0.2, ease: "easeOut" }}
      role="status"
      className="fixed inset-x-0 top-4 z-40 mx-auto flex w-fit max-w-[calc(100vw-2rem)] items-center gap-3 rounded-full border border-border bg-background/85 py-1.5 pl-4 pr-1.5 text-sm shadow-lg shadow-black/5 backdrop-blur-md"
    >
      <span className="truncate text-muted-foreground">
        Highlighting <span className="font-medium text-foreground">{skill}</span>
        {counts.length > 0 && <span className="hidden sm:inline"> · {counts.join(" · ")}</span>}
      </span>
      <button
        type="button"
        onClick={onClear}
        aria-label="Stop highlighting"
        className="flex size-7 shrink-0 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"
      >
        <XIcon className="size-3.5" />
      </button>
    </motion.div>
  );
}

export function SkillFilterProvider({ children }: { children: React.ReactNode }) {
  const [activeSkill, setActiveSkill] = useState<string | null>(null);
  const { play } = useSoundEffects();

  const activeUsage = useMemo(() => (activeSkill ? getSkillUsage(activeSkill) : null), [activeSkill]);

  const toggleSkill = useCallback(
    (skill: string) => {
      const isActive = activeSkill !== skill;
      setActiveSkill(isActive ? skill : null);
      play("toggle");
      trackEvent(ANALYTICS_EVENTS.SKILL_FILTER_TOGGLED, { skill, is_active: isActive });
    },
    [activeSkill, play]
  );

  const clearSkill = useCallback(() => {
    if (!activeSkill) return;
    setActiveSkill(null);
    trackEvent(ANALYTICS_EVENTS.SKILL_FILTER_TOGGLED, { skill: activeSkill, is_active: false });
  }, [activeSkill]);

  useEffect(() => {
    if (!activeSkill) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") clearSkill();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [activeSkill, clearSkill]);

  const value = useMemo(
    () => ({ activeSkill, activeUsage, toggleSkill, clearSkill }),
    [activeSkill, activeUsage, toggleSkill, clearSkill]
  );

  return (
    <SkillFilterContext.Provider value={value}>
      {children}
      <AnimatePresence>
        {activeSkill && activeUsage && (
          <ActiveSkillBanner key={activeSkill} skill={activeSkill} usage={activeUsage} onClear={clearSkill} />
        )}
      </AnimatePresence>
    </SkillFilterContext.Provider>
  );
}

export function useSkillFilter(): SkillFilterContextValue {
  const context = useContext(SkillFilterContext);
  if (!context) throw new Error("useSkillFilter must be used within a SkillFilterProvider");
  return context;
}
