import { Container } from "@/components/ui/Container";
import { SectionHeader } from "@/components/ui/SectionHeader";
import type { Hobby } from "@/content/types";

/** 首页爱好预告：最多 4 张卡片，入口去 /hobbies */
export function HobbyTeaser({
  hobbies,
  title = "工作之外",
}: {
  hobbies: Hobby[];
  /** 板块标题来自 content/site.ts 的 hobbiesHeading */
  title?: string;
}) {
  return (
    <section id="hobbies" className="border-t border-border py-16 md:py-24">
      <Container>
        <SectionHeader
          label="Hobbies"
          title={title}
          titleId="hobbies-title"
          action={{ href: "/hobbies", label: "查看全部" }}
        />
        <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {hobbies.slice(0, 4).map((hobby) => (
            <div
              key={hobby.name}
              className="rounded-lg border border-border bg-surface p-5 text-center"
            >
              {hobby.emoji ? (
                <p aria-hidden className="text-4xl">
                  {hobby.emoji}
                </p>
              ) : null}
              <h3 className="mt-3 text-lg font-heading font-bold">{hobby.name}</h3>
              <p className="mt-2 text-sm text-foreground-secondary">{hobby.description}</p>
            </div>
          ))}
        </div>
      </Container>
    </section>
  );
}
