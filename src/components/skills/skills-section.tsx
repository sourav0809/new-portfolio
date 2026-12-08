"use client";

import { useSkillFilter } from "@/components/skills/skill-filter-provider";
import { TechIcon } from "@/components/tech-icon";
import { DATA } from "@/data/resume";
import { useSoundEffects } from "@/hooks/use-sound-effects";
import { getSkillUsage, hasSkillUsage, type SkillUsage } from "@/lib/skill-usage";
import { cn } from "@/lib/utils";
import { useMemo, useState } from "react";

function joinNames(names: readonly string[]): string {
  return names.join(", ");
}

function UsageSummary({ skill, usage }: { skill: string; usage: SkillUsage }) {
  if (!hasSkillUsage(usage)) {
    return (
      <>
        <span className="font-medium text-foreground">{skill}</span> is part of my everyday toolkit.
      </>
    );
  }

  return (
    <>
      <span className="font-medium text-foreground">{skill}</span>
      {usage.companies.length > 0 && (
        <>
          {" "}
          at <span className="text-foreground">{joinNames(usage.companies)}</span>
        </>
      )}
      {usage.companies.length > 0 && usage.projects.length > 0 && " ·"}
      {usage.projects.length > 0 && (
        <>
          {" "}
          in <span className="text-foreground">{joinNames(usage.projects)}</span>
        </>
      )}
    </>
  );
}

function SkillChip({
  skill,
  isActive,
  canFilter,
  onPreview,
}: {
  skill: string;
  isActive: boolean;
  canFilter: boolean;
  onPreview: (skill: string | null) => void;
}) {
  const { toggleSkill } = useSkillFilter();
  const { play } = useSoundEffects();

  return (
    <button
      type="button"
      onMouseEnter={() => {
        onPreview(skill);
        play("hover");
      }}
      onMouseLeave={() => onPreview(null)}
      onFocus={() => onPreview(skill)}
      onBlur={() => onPreview(null)}
      onClick={() => canFilter && toggleSkill(skill)}
      aria-pressed={canFilter ? isActive : undefined}
      className={cn(
        "inline-flex items-center gap-1.5 rounded-md border bg-card px-2.5 py-1 text-sm font-medium transition-[color,background-color,border-color,transform] duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
        canFilter ? "cursor-pointer hover:-translate-y-px hover:border-accent/50" : "cursor-default",
        isActive ? "border-accent bg-accent/10 text-accent-text" : "border-border"
      )}
    >
      <TechIcon name={skill} />
      {skill}
    </button>
  );
}

export function SkillsSection() {
  const { activeSkill } = useSkillFilter();
  const [previewSkill, setPreviewSkill] = useState<string | null>(null);

  // Usage never changes at runtime, so it's worked out once per skill.
  const usageBySkill = useMemo(
    () =>
      new Map<string, SkillUsage>(
        DATA.skillCategories.flatMap((group) => group.skills.map((skill) => [skill, getSkillUsage(skill)] as const))
      ),
    []
  );

  const shownSkill = previewSkill ?? activeSkill;
  const shownUsage = shownSkill ? usageBySkill.get(shownSkill) : undefined;

  return (
    <div className="flex flex-col gap-5">
      {DATA.skillCategories.map((group) => (
        <div key={group.category} className="flex flex-col gap-2 sm:flex-row sm:gap-4">
          <h3 className="w-full shrink-0 font-mono-label text-xs uppercase tracking-wider text-muted-foreground sm:w-40">
            {group.category}
          </h3>
          <div className="flex flex-wrap gap-1.5">
            {group.skills.map((skill) => {
              const usage = usageBySkill.get(skill);
              return (
                <SkillChip
                  key={skill}
                  skill={skill}
                  isActive={activeSkill === skill}
                  canFilter={Boolean(usage && hasSkillUsage(usage))}
                  onPreview={setPreviewSkill}
                />
              );
            })}
          </div>
        </div>
      ))}

      {/* Space stays reserved so the page doesn't jump when a skill is hovered. */}
      <p
        aria-live="polite"
        className={cn(
          "min-h-[2.75rem] border-l-2 pl-3 text-sm leading-relaxed text-muted-foreground transition-colors",
          shownSkill ? "border-accent/40" : "border-transparent"
        )}
      >
        {shownSkill && shownUsage && <UsageSummary skill={shownSkill} usage={shownUsage} />}
      </p>
    </div>
  );
}
