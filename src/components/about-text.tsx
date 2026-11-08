import { TechIcon } from "@/components/tech-icon";
import { DATA } from "@/data/resume";

// Key phrases stand out in the foreground colour; the rest stays muted.
const Strong = ({ children }: { children: React.ReactNode }) => (
  <span className="font-medium text-foreground">{children}</span>
);

const Tool = ({ name }: { name: string }) => (
  <span className="inline-flex items-baseline gap-1 whitespace-nowrap font-medium text-foreground">
    <TechIcon name={name} className="size-4 translate-y-0.5" />
    {name}
  </span>
);

export function AboutText({ years }: { years: number }) {
  const [current] = DATA.work;

  return (
    <div className="flex flex-col gap-3 text-pretty text-base leading-relaxed text-muted-foreground sm:text-lg">
      <p>
        Currently working as a{" "}
        <Strong>
          {current.title} at{" "}
          <a
            href={current.href}
            target="_blank"
            rel="noopener noreferrer"
            className="underline-offset-4 hover:underline"
          >
            {current.company}
          </a>
        </Strong>
        , building <Strong>AI-powered Clinical Documentation features</Strong>, with around{" "}
        <Strong>{years} years of experience</Strong> shipping production-grade web and mobile
        applications.
      </p>
      <p>
        I enjoy building <Strong>scalable systems</Strong>, breaking them down to understand how they{" "}
        <Strong>fail</Strong>, and making them <Strong>better, faster, and more reliable</Strong>, from
        the first prototype all the way to production.
      </p>
      <p>
        My everyday AI pair programmers: <Tool name="Claude Code" />
        <span aria-hidden> · </span>
        <Tool name="Cursor" />
        <span aria-hidden> · </span>
        <Tool name="Codex" />
      </p>
    </div>
  );
}
