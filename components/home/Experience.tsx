import { Container } from "@/components/ui/Container";
import { SectionHeader } from "@/components/ui/SectionHeader";
import type { Experience as ExperienceItem, Education } from "@/content/types";

/**
 * 经历板块：工作经历走竖向时间线，其后是教育经历子列表。
 * 所有文案来自 content/experience.ts 与 content/education.ts。
 */
export function Experience({
  items,
  education,
  title = "工作经历",
}: {
  items: ExperienceItem[];
  education: Education[];
  /** 板块标题来自 content/site.ts，避免把文案写死在组件里 */
  title?: string;
}) {
  return (
    <section id="experience" className="border-t border-border py-16 md:py-24">
      <Container>
        <SectionHeader label="Experience" title={title} titleId="experience-title" />
        <ol className="mt-8 space-y-10">
          {items.map((job) => (
            // 竖向时间线：每个节点一条竖线，视觉上串成履历
            <li key={`${job.company}-${job.period}`} className="relative border-l border-border pl-6">
              <span
                aria-hidden
                className="absolute -left-[5px] top-1.5 size-[11px] rounded-full border-2 border-accent bg-background"
              />
              <p className="font-mono text-xs uppercase tracking-widest text-foreground-muted">
                {job.period}
              </p>
              <h3 className="mt-1 text-lg font-heading font-bold">
                {job.role} · {job.company}
              </h3>
              <ul className="mt-2 space-y-1">
                {job.bullets.map((bullet, index) => (
                  <li key={index} className="text-base text-foreground-secondary">
                    {bullet}
                  </li>
                ))}
              </ul>
              {job.link ? (
                <a
                  href={job.link}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="focus-ring mt-2 inline-block rounded-lg text-sm text-accent hover:underline"
                >
                  了解更多 ↗
                </a>
              ) : null}
            </li>
          ))}
        </ol>

        <div className="mt-12">
          <h3 className="font-mono text-xs uppercase tracking-widest text-foreground-muted">
            教育经历
          </h3>
          <ul className="mt-4 space-y-2">
            {education.map((edu) => (
              <li key={`${edu.school}-${edu.period}`} className="flex flex-wrap items-baseline gap-x-3">
                <span className="text-base font-medium">{edu.school}</span>
                <span className="text-sm text-foreground-secondary">{edu.degree}</span>
                <span className="font-mono text-xs text-foreground-muted">{edu.period}</span>
                {edu.details ? (
                  <span className="text-sm text-foreground-muted">{edu.details}</span>
                ) : null}
              </li>
            ))}
          </ul>
        </div>
      </Container>
    </section>
  );
}
