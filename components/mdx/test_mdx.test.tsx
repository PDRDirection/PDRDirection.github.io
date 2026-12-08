import { describe, expect, test } from "vitest";
import { render, screen } from "@testing-library/react";
import { createMdxComponents } from "./index";
import type { MDXComponents } from "mdx/types";

/** createMdxComponents 返回的映射表直接当 JSX 工厂用（模拟 MDX 渲染路径） */
const components = createMdxComponents() as Required<
  Pick<MDXComponents, "a" | "img" | "code">
> & Record<string, React.ComponentType<{ children?: React.ReactNode }>>;

describe("MDX 排版组件", () => {
  test("test_mdx_link_marks_external", () => {
    render(<components.a href="https://example.com/x">外链</components.a>);
    const link = screen.getByRole("link", { name: "外链" });
    expect(link).toHaveAttribute("target", "_blank");
    expect(link).toHaveAttribute("rel", "noopener noreferrer");
  });

  test("mdx_internal_link_is_plain", () => {
    render(<components.a href="/guides">内链</components.a>);
    const link = screen.getByRole("link", { name: "内链" });
    expect(link).not.toHaveAttribute("target");
  });

  test("test_mdx_image_renders_caption", () => {
    render(<components.img src="/images/guides/cover-python.svg" alt="示意图" />);
    const img = screen.getByRole("img", { name: "示意图" });
    expect(img).toHaveAttribute("src", "/images/guides/cover-python.svg");
    // alt 变成可见图注（figure + figcaption）
    expect(screen.getByText("示意图")).toBeInTheDocument();
  });

  test("test_mdx_inline_code_has_class", () => {
    render(<components.code>npm install</components.code>);
    const code = screen.getByText("npm install");
    expect(code.className).toContain("rounded");
  });

  test("h2_renders_anchor_link", () => {
    const H2 = components.h2 as React.ComponentType<{ children: string }>;
    render(<H2>准备</H2>);
    // 锚点是 aria-hidden 的装饰元素（屏幕阅读器已读标题，不需要重复）——按文本查询
    const anchor = screen.getByText("#");
    expect(anchor.getAttribute("href")).toMatch(/^#/);
  });
});
