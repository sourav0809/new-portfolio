import { cn } from "@/lib/utils";

interface SectionHeadingProps {
  title: string;
  description?: string;
  /** Shown on the right of the title, e.g. a summary figure. */
  aside?: React.ReactNode;
  className?: string;
}

export function SectionHeading({ title, description, aside, className }: SectionHeadingProps) {
  return (
    <div className={cn("flex flex-col gap-1.5 border-b border-border pb-3", className)}>
      <div className="flex items-end justify-between gap-4">
        <h2 className="text-xl font-semibold tracking-tight sm:text-2xl">{title}</h2>
        {aside}
      </div>
      {description && (
        <p className="max-w-[600px] text-base text-muted-foreground">{description}</p>
      )}
    </div>
  );
}
