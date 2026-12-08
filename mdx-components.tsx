import { createMdxComponents } from "@/components/mdx";

// 根级映射：@next/mdx 渲染所有 MDX 时调用，正文样式统一来自 components/mdx
export function useMDXComponents() {
  return createMdxComponents();
}
