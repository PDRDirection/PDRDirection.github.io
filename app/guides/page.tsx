import type { Metadata } from "next";
import { Container } from "@/components/ui/Container";
import { GuideExplorer } from "@/components/guides/GuideExplorer";
import { loadAllGuides, toGuideMeta } from "@/lib/guides/loader";
import { guideCategories } from "@/content/guides/categories";
import site from "@/content/site";

// 页面标题只写板块名；站点名由根布局的 title.template 统一追加
export const metadata: Metadata = {
  title: site.guidesHeading,
  description: site.guidesIntro,
  alternates: { canonical: "/guides" },
  openGraph: { type: "website" },
};

export default async function GuidesPage() {
  const guides = (await loadAllGuides()).map(toGuideMeta);
  return (
    <main id="main" className="py-16 md:py-24">
      <Container>
        <h1 className="text-[2rem] md:text-5xl font-heading font-extrabold tracking-tight">
          {site.guidesHeading}
        </h1>
        <p className="mt-3 max-w-xl text-base text-foreground-secondary">{site.guidesIntro}</p>
        <div className="mt-10">
          <GuideExplorer guides={guides} categories={guideCategories} />
        </div>
      </Container>
    </main>
  );
}
