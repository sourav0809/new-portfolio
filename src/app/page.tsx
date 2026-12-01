import heroClouds from "@/assets/hero-clouds.webp";
import { HeroSection } from "@/components/hero-section";
import { Icons } from "@/components/icons";
import { ProjectCard } from "@/components/project-card";
import { RecommendationCard } from "@/components/recommendation-card";
import { ResumeCard } from "@/components/resume-card";
import { SectionHeading } from "@/components/section-heading";
import { TechIcon } from "@/components/tech-icon";
import { TrackedLink } from "@/components/tracked-link";
import { Badge } from "@/components/ui/badge";
import { DATA } from "@/data/resume";
import { ANALYTICS_EVENTS, CLICK_LOCATIONS, CONTACT_CHANNELS } from "@/lib/analytics/events";
import { getExperienceYears } from "@/lib/experience";
import { MailIcon } from "lucide-react";
import Image from "next/image";

const EXPERIENCE_YEARS = getExperienceYears();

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
      {/* Soft clouds behind the intro, fading into the page; only a faint texture in dark mode. */}
      <div aria-hidden className="cloud-backdrop">
        <Image
          src={heroClouds}
          alt=""
          priority
          placeholder="blur"
          sizes="100vw"
          className="object-cover object-top opacity-60 dark:opacity-[0.07]"
          fill
        />
      </div>
      <main className="page-in mx-auto flex min-h-[100dvh] max-w-3xl flex-col gap-16 px-6 py-12 sm:py-16">
        <section id="hero">
          <HeroSection years={EXPERIENCE_YEARS} />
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
                      <Badge
                        key={skill}
                        variant="outline"
                        className="gap-1.5 bg-card px-2.5 py-1 text-sm font-medium"
                      >
                        <TechIcon name={skill} />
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
                    location={latest.location}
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
            <div className="flex flex-col gap-5 rounded-lg border border-border bg-card px-6 py-8 sm:px-10 sm:py-10">
              <p className="max-w-[560px] text-base leading-relaxed text-muted-foreground md:text-lg">
                I&rsquo;m always open to a good conversation, whether it&rsquo;s a{" "}
                <span className="font-medium text-foreground">role</span>, a{" "}
                <span className="font-medium text-foreground">product idea</span>, or just{" "}
                <span className="font-medium text-foreground">tech talk</span>. Drop me a message
                and I&rsquo;ll get back to you.
              </p>
              <div className="flex flex-wrap gap-3">
                <TrackedLink
                  href={`mailto:${DATA.contact.email}`}
                  eventName={ANALYTICS_EVENTS.CONTACT_LINK_CLICKED}
                  eventProperties={{ channel: CONTACT_CHANNELS.EMAIL, location: CLICK_LOCATIONS.CONTACT_SECTION }}
                  className="btn btn-primary h-10 px-4 text-sm"
                >
                  <MailIcon className="size-4" />
                  Email me
                </TrackedLink>
                <TrackedLink
                  href={DATA.contact.social.LinkedIn.url}
                  eventName={ANALYTICS_EVENTS.CONTACT_LINK_CLICKED}
                  eventProperties={{ channel: CONTACT_CHANNELS.LINKEDIN, location: CLICK_LOCATIONS.CONTACT_SECTION }}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn btn-secondary h-10 px-4 text-sm"
                >
                  <Icons.linkedin className="size-4" />
                  Message on LinkedIn
                </TrackedLink>
              </div>
            </div>
          </div>
        </section>
      </main>
      <footer className="mx-auto max-w-3xl px-6 pb-28 pt-2 text-center">
        <p className="inline-flex flex-wrap items-center justify-center gap-x-1.5 text-sm text-muted-foreground">
          Made with
          <span className="inline-flex items-center gap-1 font-medium text-foreground">
            <TechIcon name="Claude Code" />
            Claude Code
          </span>
          and way too many &ldquo;make it 10x better&rdquo; prompts.
        </p>
      </footer>
    </>
  );
}
