import { BRAND_ICONS } from "@/components/brand-icons";
import { cn } from "@/lib/utils";
import {
  BlocksIcon,
  BotIcon,
  CloudIcon,
  DatabaseIcon,
  DatabaseZapIcon,
  KeyRoundIcon,
  SparklesIcon,
  type LucideIcon,
} from "lucide-react";

// Tech names that share another tech's brand mark.
const ALIASES: Record<string, string> = {
  "Vercel Agent SDK": "Vercel",
  "Vercel Blob": "Vercel",
  "React Native": "React",
  Redux: "Redux Toolkit",
  "Shadcn UI": "ShadCN UI",
  "Claude Code": "Claude",
  Codex: "OpenAI",
  "OpenAI API": "OpenAI",
  "Gemini API": "Gemini",
  "CI/CD (GitHub Actions)": "GitHub Actions",
};

// No brand mark available: a neutral icon instead.
const FALLBACKS: Record<string, LucideIcon> = {
  "Next Auth": KeyRoundIcon,
  BlockNote: BlocksIcon,
  "Prompt Engineering": SparklesIcon,
  RAG: DatabaseZapIcon,
  "Agent SDK": BotIcon,
  SQL: DatabaseIcon,
};

export function TechIcon({ name, className }: { name: string; className?: string }) {
  const brand = BRAND_ICONS[ALIASES[name] ?? name];

  if (brand) {
    return (
      <svg
        role="img"
        aria-hidden
        viewBox="0 0 24 24"
        className={cn("size-3.5 shrink-0", className)}
        fill={brand.color ?? "currentColor"}
      >
        <path d={brand.path} />
      </svg>
    );
  }

  const Fallback = name.startsWith("AWS") ? CloudIcon : FALLBACKS[name] ?? BlocksIcon;
  return <Fallback aria-hidden className={cn("size-3.5 shrink-0 text-muted-foreground", className)} />;
}
