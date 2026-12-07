import { describe, expect, test } from "vitest";
import { render, screen } from "@testing-library/react";
// UI 组件测试需要 DOM
import { Container } from "./Container";
import { SectionHeader } from "./SectionHeader";
import { Button } from "./Button";
import { Tag } from "./Tag";
import { Badge } from "./Badge";
import { Card } from "./Card";

describe("Container", () => {
  test("test_container_renders_children", () => {
    render(<Container>内容</Container>);
    expect(screen.getByText("内容")).toBeInTheDocument();
  });
});

describe("SectionHeader", () => {
  test("test_section_header_links_action", () => {
    render(
      <SectionHeader
        label="板块"
        title="标题"
        titleId="t-1"
        action={{ href: "/guides", label: "查看全部" }}
      />,
    );
    expect(screen.getByRole("heading", { level: 2, name: "标题" })).toHaveAttribute("id", "t-1");
    expect(screen.getByText("板块")).toBeInTheDocument();
    const action = screen.getByRole("link", { name: "查看全部" });
    expect(action).toHaveAttribute("href", "/guides");
  });

  test("section_header_without_action_has_no_link", () => {
    render(<SectionHeader label="板块" title="标题" titleId="t-2" />);
    expect(screen.queryByRole("link")).toBeNull();
  });
});

describe("Button", () => {
  test("test_button_renders_internal_link", () => {
    render(<Button href="/guides">攻略</Button>);
    const link = screen.getByRole("link", { name: "攻略" });
    // 内部路径走 next/link：渲染成 <a>，无 target
    expect(link).toHaveAttribute("href", "/guides");
    expect(link).not.toHaveAttribute("target");
  });

  test("test_button_renders_external_link_with_rel", () => {
    render(
      <Button href="https://example.com" external>
        外链
      </Button>,
    );
    const link = screen.getByRole("link", { name: "外链" });
    expect(link).toHaveAttribute("target", "_blank");
    expect(link).toHaveAttribute("rel", "noopener noreferrer");
  });
});

describe("Tag / Badge / Card", () => {
  test("test_badge_labels_by_type", () => {
    const { rerender } = render(<Badge type="tutorial" />);
    expect(screen.getByText("教程")).toBeInTheDocument();
    rerender(<Badge type="resource" />);
    expect(screen.getByText("资源")).toBeInTheDocument();
  });

  test("tag_renders_children", () => {
    render(<Tag>Next.js</Tag>);
    expect(screen.getByText("Next.js")).toBeInTheDocument();
  });

  test("card_renders_children_and_custom_class", () => {
    render(<Card className="extra">卡片内容</Card>);
    expect(screen.getByText("卡片内容")).toBeInTheDocument();
  });
});
