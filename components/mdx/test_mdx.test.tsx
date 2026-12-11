import { describe, expect, test } from "vitest";
import { render, screen } from "@testing-library/react";
import { createMdxComponents } from "./index";
import type { MDXComponents } from "mdx/types";

/** createMdxComponents 返回的映射表直接当 JSX 工厂用（模拟 MDX 渲染路径）；
 *  MDXComponents 的值是宽松类型，这里断言成可渲染的组件表 */
const components = createMdxComponents() as unknown as Record<
  string,
  React.ComponentType<Record<string, unknown>>
>;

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

  test("block_elements_render_with_typography", () => {
    render(<components.blockquote>引用块</components.blockquote>);
    expect(screen.getByText("引用块")).toBeInTheDocument();
    render(<components.table><tbody /></components.table>);
    render(<components.th>表头</components.th>);
    expect(screen.getByText("表头")).toBeInTheDocument();
    render(<components.td>单元格</components.td>);
    expect(screen.getByText("单元格")).toBeInTheDocument();
    render(<components.ul><li>a</li></components.ul>);
    render(<components.ol><li>1</li></components.ol>);
    render(<components.hr />);
    render(<components.p>正文段</components.p>);
    expect(screen.getByText("正文段")).toBeInTheDocument();
  });

  test("h3_also_renders_anchor", () => {
    const H3 = components.h3 as React.ComponentType<{ children: string }>;
    render(<H3>子节</H3>);
    expect(screen.getByText("#").getAttribute("href")).toMatch(/^#/);
  });

  test("h2_renders_anchor_link", () => {
    const H2 = components.h2 as React.ComponentType<{ children: string }>;
    render(<H2>准备</H2>);
    // 锚点是 aria-hidden 的装饰元素（屏幕阅读器已读标题，不需要重复）——按文本查询
    const anchor = screen.getByText("#");
    expect(anchor.getAttribute("href")).toMatch(/^#/);
  });
});
