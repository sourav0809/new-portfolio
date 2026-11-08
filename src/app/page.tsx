import { HeroSection } from "@/components/hero-section";
import { ProjectCard } from "@/components/project-card";
import { RecommendationCard } from "@/components/recommendation-card";
import { ResumeCard } from "@/components/resume-card";
import { SectionHeading } from "@/components/section-heading";
import { Badge } from "@/components/ui/badge";
import { DATA } from "@/data/resume";

// Whole years since the first role started (e.g. Mar 2024 → Nov 2026 ≈ 3).
const EXPERIENCE_YEARS = (() => {
  const first = new Date(`1 ${DATA.work[DATA.work.length - 1].start}`);
  const now = new Date();
  const months = (now.getFullYear() - first.getFullYear()) * 12 + now.getMonth() - first.getMonth();
  return Math.max(1, Math.round(months / 12));
})();

// Consecutive roles at the same company (newest first) render as one entry.
const WORK = DATA.work.reduce<(typeof DATA.work)[number][][]>((groups, work) => {
  const last = groups[groups.length - 1];
  if (last && last[0].company === work.company) last.push(work);
  else groups.push([work]);
  return groups;
}, []);

export default function Page() {
  return (
    <>
      <div aria-hidden className="hero-backdrop" />
      <main className="page-in mx-auto flex min-h-[100dvh] max-w-3xl flex-col gap-20 px-6 py-16 sm:py-24">
        <section id="hero">
          <HeroSection />
        </section>

        <section id="about" className="flex flex-col gap-6">
          <SectionHeading title="About" />
          {DATA.summary}
        </section>

        <section id="skills" className="flex flex-col gap-6">
          <SectionHeading title="Skills" />
          <div className="flex flex-col gap-5">
            {DATA.skillCategories.map((group, groupId) => (
              <div key={group.category}>
                <div className="flex flex-col gap-2 sm:flex-row sm:gap-4">
                  <h3 className="w-full shrink-0 font-mono-label text-xs uppercase tracking-wider text-muted-foreground sm:w-40">
                    {group.category}
                  </h3>
                  <div className="flex flex-wrap gap-1.5">
                    {group.skills.map((skill) => (
                      <Badge key={skill} variant="secondary" className="text-sm px-2.5 py-1">
                        {skill}
                      </Badge>
                    ))}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>

        <section id="work" className="flex flex-col gap-6">
          <SectionHeading
            title="Experience"
            aside={
              <p className="shrink-0 text-sm text-muted-foreground">
                Approx.{" "}
                <span className="text-2xl font-semibold tracking-tight text-foreground">
                  {EXPERIENCE_YEARS}
                </span>{" "}
                {EXPERIENCE_YEARS === 1 ? "year" : "years"}
              </p>
            }
          />
          <div className="flex flex-col">
            {WORK.map((roles, id) => {
              const [latest] = roles;
              const earliest = roles[roles.length - 1];
              const isGrouped = roles.length > 1;

              return (
                <div key={latest.company + latest.title}>
                  <ResumeCard
                    logoUrl={latest.logoUrl}
                    altText={latest.company}
                    title={latest.company}
                    subtitle={isGrouped ? undefined : latest.title}
                    href={latest.href}
                    badges={latest.badges}
                    period={`${earliest.start} - ${latest.end ?? "Present"}`}
                    description={isGrouped ? undefined : latest.description}
                    roles={
                      isGrouped
                        ? roles.map((role) => ({
                            title: role.title,
                            period: `${role.start} - ${role.end}`,
                            description: role.description,
                          }))
                        : undefined
                    }
                    isCurrent={latest.end === "Present"}
                    isLast={id === WORK.length - 1}
                  />
                </div>
              );
            })}
          </div>
        </section>

        <section id="projects" className="flex flex-col gap-6">
          <SectionHeading
            title="Projects"
            description="A few things I've built, from full-stack apps to internal tools."
          />
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            {DATA.projects.map((project, id) => (
              <div key={project.title} className="h-full">
                <ProjectCard
                  href={project.href}
                  title={project.title}
                  category={project.category}
                  description={project.description}
                  dates={project.dates}
                  tags={project.technologies}
                  image={project.image}
                  gradient={project.gradient}
                  imageIsLogo={project.imageIsLogo}
                  isLive={project.active}
                  links={project.links}
                  className="h-full"
                />
              </div>
            ))}
          </div>
        </section>

        <section id="recommendations" className="flex flex-col gap-6">
          <SectionHeading
            title="Recommendations"
            description="Kind words from the people and teams I've had the privilege to collaborate with."
          />
          <div className="flex flex-col gap-4">
            {DATA.recommendations.map((rec, id) => (
              <div key={rec.name}>
                <RecommendationCard
                  name={rec.name}
                  role={rec.role}
                  relationship={rec.relationship}
                  avatarUrl={rec.avatarUrl}
                  recommendation={rec.recommendation}
                  linkedinUrl={rec.linkedinUrl}
                />
              </div>
            ))}
          </div>
        </section>

        <section id="education" className="flex flex-col gap-6">
          <SectionHeading title="Education" />
          <div className="flex flex-col">
            {DATA.education.map((education, id) => (
              <div key={education.school}>
                <ResumeCard
                  href={education.href}
                  logoUrl={education.logoUrl}
                  altText={education.school}
                  title={education.school}
                  subtitle={education.degree}
                  period={`${education.start} - ${education.end}`}
                  isLast={id === DATA.education.length - 1}
                />
              </div>
            ))}
          </div>
        </section>

        <section id="contact" className="flex flex-col items-start gap-6 pb-8">
          <SectionHeading title="Get in Touch" className="w-full" />
          <div className="w-full">
            <div className="rounded-lg border border-border bg-card px-6 py-8 sm:px-10 sm:py-10">
              <p className="max-w-[520px] text-muted-foreground md:text-lg">
                Have a question? Send me a message on{" "}
                <a
                  className="font-semibold text-foreground underline decoration-accent decoration-2 underline-offset-4 hover:text-accent-text"
                  href="https://www.linkedin.com/in/devsourav"
                  target="_blank"
                >
                  LinkedIn
                </a>{" "}
                and I&rsquo;ll reply as soon as possible, or email me directly at{" "}
                <a
                  href="mailto:souravpathakatwork@gmail.com"
                  className="font-semibold text-foreground underline decoration-accent decoration-2 underline-offset-4 hover:text-accent-text"
                >
                  souravpathakatwork@gmail.com
                </a>
                .
              </p>
            </div>
          </div>
        </section>
      </main>
    </>
  );
}
