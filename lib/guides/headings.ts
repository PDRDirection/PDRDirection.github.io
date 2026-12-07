import GithubSlugger from "github-slugger";
import remarkParse from "remark-parse";
import remarkMdx from "remark-mdx";
import { unified } from "unified";
import type { GuideHeading } from "@/content/types";

/**
 * 从 MDX 源文本提取二/三级标题（供目录与锚点跳转用）。
 * 为什么不用正则：代码块里的 "## x" 不是标题，只有走 mdast 才能可靠排除。
 * 为什么用 github-slugger：与 rehype-slug 生成的 id 保持一致，
 * 重名标题自动得到 "-1" 后缀，锚点跳转才不会错位。
 */
export async function extractHeadings(markdown: string): Promise<GuideHeading[]> {
  const tree = unified().use(remarkParse).use(remarkMdx).parse(markdown);
  const slugger = new GithubSlugger();
  const headings: GuideHeading[] = [];

  // 只收集 depth 2/3，同时忽略一级标题（页面自身就是 h1）
  type HeadingNode = { type: string; depth: number; children: Array<{ value?: string }> };
  function walk(node: unknown) {
    const current = node as { children?: unknown[]; type?: string; depth?: number };
    // 代码块（code / mdxJsxFlowElement 等）里的内容直接跳过，不递归
    if (current.type === "code") return;
    if (current.type === "heading" && (current.depth === 2 || current.depth === 3)) {
      const heading = node as HeadingNode;
      const text = heading.children
        .map((child) => child.value ?? "")
        .join("");
      headings.push({ depth: heading.depth as 2 | 3, text, id: slugger.slug(text) });
    }
    for (const child of current.children ?? []) walk(child);
  }
  walk(tree);
  return headings;
}
