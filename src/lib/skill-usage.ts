import { DATA } from "@/data/resume";

export interface SkillUsage {
  /** Project titles that use the skill. */
  projects: readonly string[];
  /** Companies where the skill shows up in my work, newest first. */
  companies: readonly string[];
}

/** Other names a skill goes by in project tags and work descriptions. */
const SKILL_ALIASES: Readonly<Record<string, readonly string[]>> = {
  "Gemini API": ["Gemini"],
  "OpenAI API": ["OpenAI", "Whisper"],
  "Shadcn UI": ["ShadCN"],
};

/** Inner parts of a skill like "AWS (EC2, Lambda, SQS)", for matching each service on its own. */
const PARENTHESISED_PARTS = /\(([^)]*)\)/;

function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

/** Every name a skill might appear under: "AWS (EC2, Lambda)" -> AWS, EC2, Lambda. */
export function getSkillTerms(skill: string): string[] {
  const baseName = skill.replace(PARENTHESISED_PARTS, "").trim();
  const innerParts = skill.match(PARENTHESISED_PARTS)?.[1].split(",").map((part) => part.trim()) ?? [];
  const terms = [baseName, ...innerParts, ...(SKILL_ALIASES[skill] ?? [])].filter(Boolean);
  return Array.from(new Set(terms));
}

/**
 * Whole-word, case-insensitive match, so "SQL" doesn't match "PostgreSQL"
 * and "Git" doesn't match "GitHub".
 */
function mentionsAnyTerm(text: string, terms: readonly string[]): boolean {
  return terms.some((term) =>
    new RegExp(`(^|[^A-Za-z0-9])${escapeRegExp(term)}(?=$|[^A-Za-z0-9])`, "i").test(text)
  );
}

export function getSkillUsage(skill: string): SkillUsage {
  const terms = getSkillTerms(skill);

  const projects = DATA.projects
    .filter((project) => mentionsAnyTerm([...project.technologies, project.description].join(" \n "), terms))
    .map((project) => project.title);

  const companies = Array.from(
    new Set(
      DATA.work
        .filter((work) => mentionsAnyTerm(work.description, terms))
        .map((work) => work.company)
    )
  );

  return { projects, companies };
}

export function hasSkillUsage(usage: SkillUsage): boolean {
  return usage.projects.length > 0 || usage.companies.length > 0;
}
