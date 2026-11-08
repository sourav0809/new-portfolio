import { BRAND_ICONS } from "@/components/brand-icons";
import { cn } from "@/lib/utils";
import { BlocksIcon, KeyRoundIcon, type LucideIcon } from "lucide-react";

// Tech names that share another tech's brand mark.
const ALIASES: Record<string, string> = {
  "Vercel Agent SDK": "Vercel",
  "Vercel Blob": "Vercel",
};

// No brand mark available: a neutral icon instead.
const FALLBACKS: Record<string, LucideIcon> = {
  "Next Auth": KeyRoundIcon,
  BlockNote: BlocksIcon,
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

  const Fallback = FALLBACKS[name] ?? BlocksIcon;
  return <Fallback aria-hidden className={cn("size-3.5 shrink-0 text-muted-foreground", className)} />;
}
