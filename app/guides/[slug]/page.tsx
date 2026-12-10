import Link from "next/link";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Container } from "@/components/ui/Container";
import { Breadcrumb } from "@/components/guides/Breadcrumb";
import { GuideMetaLine } from "@/components/guides/GuideMetaLine";
import { DownloadBox } from "@/components/guides/DownloadBox";
import { RelatedGuides } from "@/components/guides/RelatedGuides";
import { TableOfContents } from "@/components/guides/TableOfContents";
import { CopyLinkButton } from "@/components/guides/CopyLinkButton";
import { PrevNext } from "@/components/guides/PrevNext";
import { createMdxComponents } from "@/components/mdx";
import { Badge } from "@/components/ui/Badge";
import { loadAllGuides, getAdjacentGuides, toGuideMeta } from "@/lib/guides/loader";
import { articleJsonLd } from "@/lib/seo";
import site from "@/content/site";

// 静态导出：只构建 generateStaticParams 给出的 slug，未知路径直接 404
export const dynamicParams = false;

export async function generateStaticParams() {
  const guides = await loadAllGuides();
  return guides.map((guide) => ({ slug: guide.slug }));
}

type PageProps = { params: Promise<{ slug: string }> };

async function findGuide(slug: string) {
  const all = await loadAllGuides();
  const guide = all.find((g) => g.slug === slug);
  if (!guide) notFound();
  return { guide, metas: all.map(toGuideMeta) };
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const { guide } = await findGuide(slug);
  return {
    title: guide.title,
    description: guide.summary,
    alternates: { canonical: `/guides/${guide.slug}` },
  };
}

export default async function GuideDetailPage({ params }: PageProps) {
  const { slug } = await params;
  const { guide, metas } = await findGuide(slug);
  const { prev, next } = getAdjacentGuides(guide.slug, metas);

  // 正文组件在构建期从 content/guides 动态导入——fileName 已由加载器校验为真实文件
  const { default: MDXContent } = await import(`@/content/guides/${guide.fileName}`);
  const guideMeta = toGuideMeta(guide);
  const canonicalUrl = `${site.url}/guides/${guide.slug}`;

  return (
    <main id="main" className="py-10 md:py-16">
      <Container>
        <Link href="/guides" className="focus-ring rounded-lg text-sm text-accent hover:underline">
          ← 返回攻略列表
        </Link>
        <div className="mt-4">
          <Breadcrumb
            items={[
              { label: "首页", href: "/" },
              { label: site.guidesHeading, href: "/guides" },
              { label: guide.title },
            ]}
          />
        </div>

        <header className="mt-6">
          <div className="flex flex-wrap items-center gap-2">
            <Badge type={guide.type} />
            <span className="text-xs text-foreground-muted">{guide.categoryName}</span>
          </div>
          <h1 className="mt-3 text-[2rem] md:text-4xl font-heading font-extrabold tracking-tight">
            {guide.title}
          </h1>
          <GuideMetaLine guide={guideMeta} />
          <div className="mt-3">
            <CopyLinkButton />
          </div>
        </header>

        <div className="mt-8 grid gap-10 lg:grid-cols-[1fr_240px]">
          <article>
            <TableOfContents headings={guide.headings} />
            <div className="mt-6 lg:hidden" />
            {/* 正文：MDX 组件映射（标题锚点、图注、表格样式）来自 createMdxComponents */}
            <MDXContent components={createMdxComponents()} />

            {guide.type === "tutorial" && guide.resources ? (
              <DownloadBox title="配套资源" items={guide.resources} />
            ) : null}
            {guide.type === "resource" && guide.downloads ? (
              <DownloadBox title="下载" items={guide.downloads} />
            ) : null}
            {guide.type === "resource" ? <RelatedGuides guides={guide.relatedGuides} /> : null}
          </article>

          {/* 桌面端粘性目录：与移动端 <details> 同数据不同位置 */}
          <aside className="hidden lg:block">
            <div className="sticky top-20">
              <TableOfContents headings={guide.headings} />
            </div>
          </aside>
        </div>

        <PrevNext prev={prev} next={next} />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(articleJsonLd(site, guideMeta, canonicalUrl)),
          }}
        />
      </Container>
    </main>
  );
}
