import { Container } from "@/components/ui/Container";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { GuideCard } from "@/components/guides/GuideCard";
import type { GuideMeta } from "@/content/types";

/** 首页"最新攻略"板块：最多展示 3 张卡片 + 查看全部入口 */
export function LatestGuides({
  guides,
  title = "攻略 & 资源",
}: {
  guides: GuideMeta[];
  /** 板块标题来自 content/site.ts 的 guidesHeading */
  title?: string;
}) {
  return (
    <section id="guides" className="border-t border-border py-16 md:py-24">
      <Container>
        <SectionHeader
          label="Guides"
          title={title}
          titleId="guides-title"
          action={{ href: "/guides", label: "查看全部" }}
        />
        <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {guides.slice(0, 3).map((guide) => (
            <GuideCard key={guide.slug} guide={guide} />
          ))}
        </div>
      </Container>
    </section>
  );
}
