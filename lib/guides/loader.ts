import { load as yamlLoad, dump as yamlDump, CORE_SCHEMA } from "js-yaml";
import matter from "gray-matter";
import { readdirSync, readFileSync, existsSync } from "node:fs";
import { join } from "node:path";
import type { GuideRecord, GuideMeta, GuideHeading, GuideFrontmatter } from "@/content/types";
import { guideCategories } from "@/content/guides/categories";
import { validateGuideFrontmatter, validateGuideSet, ContentValidationError } from "./validate";
import { estimateReadingMinutes } from "./reading-time";
import { extractHeadings } from "./headings";

/**
 * 攻略加载器：构建期读取 content/guides/*.mdx，
 * 校验 → 派生元数据（slug / 阅读时长 / 标题 / 相邻攻略），不合规直接抛错让构建失败。
 */

export interface LoadGuidesOptions {
  /** 是否包含 draft: true 的草稿；默认开发模式包含、构建排除 */
  includeDrafts?: boolean;
  guidesDir?: string;
  publicDir?: string;
}

/** gray-matter 的 YAML 引擎换成 CORE_SCHEMA：date 保持字符串，避免 2026-02-30 被悄悄转成 3 月 2 日 */
function parseFrontmatter(raw: string): { data: Record<string, unknown>; content: string } {
  const parsed = matter(raw, {
    engines: {
      yaml: {
        parse: (s: string) => yamlLoad(s, { schema: CORE_SCHEMA }) as Record<string, unknown>,
        stringify: yamlDump,
      },
    },
  });
  return { data: parsed.data, content: parsed.content };
}

/** 读取单个 mdx 文件并补全 slug（frontmatter.slug 优先，否则用文件名） */
function readGuideFile(path: string): { fileName: string; frontmatter: Record<string, unknown>; body: string } {
  const raw = readFileSync(path, "utf8");
  const { data, content } = parseFrontmatter(raw);
  const fileName = path.split(/[\\/]/).pop() ?? path;
  if (typeof data.slug !== "string" || data.slug.length === 0) {
    data.slug = fileName.replace(/\.mdx$/, "");
  }
  return { fileName, frontmatter: data, body: content };
}

/** 由 frontmatter 与正文派生 GuideRecord 的元数据部分（时长、标题、日期相关字段） */
async function enrichGuide(
  fileName: string,
  frontmatter: Record<string, unknown>,
  body: string,
): Promise<{ headings: GuideHeading[]; readingMinutes: number }> {
  const headings = await extractHeadings(body);
  const readingMinutes = estimateReadingMinutes(body);
  return { headings, readingMinutes };
}

/** 按 date 倒序，同日按 slug 升序——保证输出顺序稳定可预测 */
function sortGuides(guides: GuideRecord[]): GuideRecord[] {
  return [...guides].sort((a, b) => {
    if (a.date !== b.date) return a.date < b.date ? 1 : -1;
    return a.slug < b.slug ? -1 : a.slug > b.slug ? 1 : 0;
  });
}

/** 资源类攻略的下载体积：多个 size 去重后用 " / " 连接（例如 "2 KB / 5 MB"） */
function deriveDownloadSize(frontmatter: Record<string, unknown>): string | undefined {
  const downloads = frontmatter.downloads as Array<{ size?: string }> | undefined;
  if (!Array.isArray(downloads)) return undefined;
  const sizes = downloads
    .map((d) => (typeof d?.size === "string" ? d.size : undefined))
    .filter((s): s is string => Boolean(s));
  const unique = [...new Set(sizes)];
  return unique.length > 0 ? unique.join(" / ") : undefined;
}

export async function loadAllGuides(options: LoadGuidesOptions = {}): Promise<GuideRecord[]> {
  const guidesDir = options.guidesDir ?? join(process.cwd(), "content", "guides");
  const publicDir = options.publicDir ?? join(process.cwd(), "public");
  const includeDrafts =
    options.includeDrafts ?? process.env.NODE_ENV === "development";
  const categorySlugs = new Set(guideCategories.map((c) => c.slug));

  const files = readdirSync(guidesDir).filter((f) => f.endsWith(".mdx"));
  const rawGuides = files.map((file) => readGuideFile(join(guidesDir, file)));

  // 逐文件校验（单文件规则）→ 聚合所有错误一次性抛出
  const errors: string[] = [];
  const valid: Array<{ fileName: string; frontmatter: Record<string, unknown>; body: string }> = [];
  for (const guide of rawGuides) {
    const fileErrors = validateGuideFrontmatter(guide.frontmatter, {
      fileName: guide.fileName,
      categorySlugs,
      publicFileExists: (p) => existsSync(join(publicDir, p.replace(/^\//, ""))),
    });
    if (fileErrors.length > 0) {
      errors.push(...fileErrors);
      continue;
    }
    valid.push(guide);
  }
  errors.push(
    ...validateGuideSet(
      valid.map((g) => g.frontmatter as unknown as GuideFrontmatter),
      valid.map((g) => g.fileName),
    ),
  );
  if (errors.length > 0) throw new ContentValidationError(errors);

  // 派生元数据并组装 GuideRecord
  const records: GuideRecord[] = [];
  for (const guide of valid) {
    const { headings, readingMinutes } = await enrichGuide(guide.fileName, guide.frontmatter, guide.body);
    const fm = guide.frontmatter as Record<string, unknown>;
    const categoryName = guideCategories.find((c) => c.slug === fm.category)?.name ?? String(fm.category);
    const downloadSize = fm.type === "resource" ? deriveDownloadSize(fm) : undefined;
    records.push({
      ...(fm as unknown as GuideRecord),
      categoryName,
      readingMinutes,
      downloadSize,
      fileName: guide.fileName,
      body: guide.body,
      headings,
    } as GuideRecord);
  }

  // 草稿过滤：默认排除；开发模式或显式要求时包含
  // draft 存在于 frontmatter 层，GuideMeta 不暴露它，所以用 enrich 前的原始数据判断
  const isDraft = new Map(valid.map((g) => [g.frontmatter.slug as string, g.frontmatter.draft === true]));
  const visible = includeDrafts ? records : records.filter((r) => !isDraft.get(r.slug));
  const sorted = sortGuides(visible);

  // relatedGuides 依赖完整 slug → meta 映射，排序后统一回填
  const metaBySlug = new Map(sorted.map((r) => [r.slug, toGuideMeta(r)]));
  for (const record of sorted) {
    record.relatedGuides = (record.related ?? [])
      .map((slug: string) => metaBySlug.get(slug))
      .filter((meta): meta is GuideMeta => Boolean(meta));
  }
  return sorted;
}

export async function getGuideBySlug(
  slug: string,
  options: LoadGuidesOptions = {},
): Promise<GuideRecord | undefined> {
  const guides = await loadAllGuides(options);
  return guides.find((g) => g.slug === slug);
}

/** 在倒序列表中取相邻攻略：prev = 更新的一篇，next = 更旧的一篇 */
export function getAdjacentGuides(
  slug: string,
  all: GuideMeta[],
): { prev: GuideMeta | null; next: GuideMeta | null } {
  const index = all.findIndex((g) => g.slug === slug);
  if (index === -1) return { prev: null, next: null };
  return {
    prev: index > 0 ? all[index - 1] : null,
    next: index < all.length - 1 ? all[index + 1] : null,
  };
}

/** GuideRecord → GuideMeta：剥离正文等重字段，只留列表页需要的元数据 */
export function toGuideMeta(record: GuideRecord): GuideMeta {
  const { fileName: _f, body: _b, headings: _h, relatedGuides: _r, ...meta } = record;
  return meta as GuideMeta;
}
