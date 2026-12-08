"use client";

import { useSkillFilter } from "@/components/skills/skill-filter-provider";
import { cn } from "@/lib/utils";

interface SkillFilterTargetProps {
  /** A project title or a company name. */
  name: string;
  kind: "project" | "company";
  className?: string;
  children: React.ReactNode;
}

/** Fades its content out while a skill is highlighted that this project or role didn't use. */
export function SkillFilterTarget({ name, kind, className, children }: SkillFilterTargetProps) {
  const { activeUsage } = useSkillFilter();
  const matchingNames = kind === "project" ? activeUsage?.projects : activeUsage?.companies;
  const isDimmed = Boolean(matchingNames && !matchingNames.includes(name));

  return (
    <div
      className={cn(
        "transition-[opacity,filter] duration-300",
        isDimmed && "opacity-30 grayscale-[70%] hover:opacity-70",
        className
      )}
    >
      {children}
    </div>
  );
}
