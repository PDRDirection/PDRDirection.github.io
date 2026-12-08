import type { ComponentType, ReactNode } from "react";
import type { MDXComponents } from "mdx/types";
import { isExternalHref } from "@/lib/links";

/**
 * MDX 正文排版映射表：攻略正文里所有块级/行内元素的样式都定义在这里，
 * MDX 文件本身零样式代码。锚点 id 由 rehype-slug 生成，这里只补"可点击的锚"。
 */
export function createMdxComponents(): MDXComponents {
  return {
    h2: (({ children, id }: HeadingProps) => (
      <h2 id={id} className="group mt-10 text-2xl font-heading font-extrabold">
        {children}
        {/* 悬停标题显示 # 锚点，点击直达该小节 */}
        <a href={`#${id}`} aria-hidden className="ml-2 text-accent opacity-0 transition-opacity group-hover:opacity-100 focus-ring rounded-lg">
          #
        </a>
      </h2>
    )) as ComponentType<HeadingProps>,
    h3: (({ children, id }: HeadingProps) => (
      <h3 id={id} className="group mt-8 text-xl font-heading font-bold">
        {children}
        <a href={`#${id}`} aria-hidden className="ml-2 text-accent opacity-0 transition-opacity group-hover:opacity-100 focus-ring rounded-lg">
          #
        </a>
      </h3>
    )) as ComponentType<HeadingProps>,
    p: (({ children }: NodeProps) => (
      <p className="mt-4 leading-relaxed text-foreground-secondary">{children}</p>
    )) as ComponentType<NodeProps>,
    a: (({ href, children }: LinkProps) =>
      isExternalHref(href ?? "") ? (
        <a href={href} target="_blank" rel="noopener noreferrer" className="focus-ring rounded-lg text-accent hover:underline">
          {children} <span aria-hidden>↗</span>
        </a>
      ) : (
        <a href={href} className="focus-ring rounded-lg text-accent hover:underline">
          {children}
        </a>
      )) as ComponentType<LinkProps>,
    ul: (({ children }: NodeProps) => (
      <ul className="mt-4 list-disc space-y-1 pl-6 text-foreground-secondary">{children}</ul>
    )) as ComponentType<NodeProps>,
    ol: (({ children }: NodeProps) => (
      <ol className="mt-4 list-decimal space-y-1 pl-6 text-foreground-secondary">{children}</ol>
    )) as ComponentType<NodeProps>,
    blockquote: (({ children }: NodeProps) => (
      <blockquote className="mt-4 border-l-4 border-border pl-4 text-foreground-muted italic">
        {children}
      </blockquote>
    )) as ComponentType<NodeProps>,
    table: (({ children }: NodeProps) => (
      <div className="mt-6 overflow-x-auto">
        <table className="w-full border-collapse text-sm">{children}</table>
      </div>
    )) as ComponentType<NodeProps>,
    th: (({ children }: NodeProps) => (
      <th className="border border-border bg-surface px-3 py-2 text-left font-medium">{children}</th>
    )) as ComponentType<NodeProps>,
    td: (({ children }: NodeProps) => (
      <td className="border border-border px-3 py-2">{children}</td>
    )) as ComponentType<NodeProps>,
    hr: (() => <hr className="my-10 border-border" />) as ComponentType,
    // img 用 figure 包裹：alt 即图注，图片缺失文字也不会丢
    img: (({ src, alt }: ImageProps) => (
      <figure className="mt-6">
        {/* 静态导出不走图片优化（eslint 已全局关闭 no-img-element） */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={src} alt={alt} className="rounded-lg border border-border" />
        {alt ? <figcaption className="mt-2 text-center text-sm text-foreground-muted">{alt}</figcaption> : null}
      </figure>
    )) as ComponentType<ImageProps>,
    // 行内 code（代码块由 Shiki 输出 pre，不走这个映射）
    code: (({ children }: NodeProps) => (
      <code className="rounded bg-surface border border-border px-1.5 py-0.5 font-mono text-[0.9em]">
        {children}
      </code>
    )) as ComponentType<NodeProps>,
  };
}

interface NodeProps {
  children?: ReactNode;
}
interface HeadingProps extends NodeProps {
  id?: string;
}
interface LinkProps extends NodeProps {
  href?: string;
}
interface ImageProps {
  src?: string;
  alt?: string;
}
