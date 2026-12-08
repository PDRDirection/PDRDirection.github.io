import { Container } from "@/components/ui/Container";
import { SectionHeader } from "@/components/ui/SectionHeader";
import type { Profile } from "@/content/types";

/** 关于我：自述段落 + 数据统计行（stats 为空则整行不渲染） */
export function About({ profile }: { profile: Profile }) {
  return (
    <section id="about" className="border-t border-border py-16 md:py-24">
      <Container>
        <SectionHeader label="About" title="关于我" titleId="about-title" />
        <div className="mt-8 grid gap-8 md:grid-cols-[3fr_2fr]">
          <div className="space-y-4">
            {profile.about.map((paragraph, index) => (
              <p key={index} className="text-base leading-relaxed text-foreground-secondary">
                {paragraph}
              </p>
            ))}
          </div>
          {profile.stats.length > 0 ? (
            <dl className="grid grid-cols-2 gap-4 self-start">
              {profile.stats.map((stat) => (
                <div key={stat.label} className="rounded-lg border border-border bg-surface p-4">
                  <dt className="text-sm text-foreground-muted">{stat.label}</dt>
                  <dd className="mt-1 text-2xl font-heading font-extrabold text-foreground">
                    {stat.value}
                  </dd>
                </div>
              ))}
            </dl>
          ) : null}
        </div>
      </Container>
    </section>
  );
}
