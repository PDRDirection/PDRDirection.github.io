import { describe, expect, test } from "vitest";
import { render, screen } from "@testing-library/react";
import { Experience } from "./Experience";
import { Projects } from "./Projects";
import { selectProjects } from "@/lib/projects";
import type { Experience as ExperienceItem, Education, Project } from "@/content/types";

describe("selectProjects", () => {
  const items: Project[] = [
    { name: "普通A", description: "d", tech: ["x"], links: [] },
    { name: "精选B", description: "d", tech: ["x"], links: [], featured: true },
    { name: "普通C", description: "d", tech: ["x"], links: [] },
    { name: "精选D", description: "d", tech: ["x"], links: [], featured: true },
  ];

  test("test_selectProjects_prioritizes_featured_and_limits", () => {
    // featured 优先且保持原相对顺序，其余跟在后面，最后截断
    const picked = selectProjects(items, 3);
    expect(picked.map((p) => p.name)).toEqual(["精选B", "精选D", "普通A"]);
    expect(selectProjects(items, 2).map((p) => p.name)).toEqual(["精选B", "精选D"]);
  });
});

describe("Experience 组件", () => {
  const jobs: ExperienceItem[] = [
    {
      company: "甲公司",
      role: "高级工程师",
      period: "2023 – 至今",
      bullets: ["负责平台架构", "带 3 人小组"],
    },
  ];
  const education: Education[] = [
    { school: "某大学", degree: "计算机科学学士", period: "2012 – 2016" },
  ];

  test("test_experience_renders_timeline_and_education", () => {
    render(<Experience items={jobs} education={education} />);
    // h3 渲染为 "{role} · {company}"，文本节点被拆分，用正则匹配整行
    expect(screen.getByText(/甲公司/)).toBeInTheDocument();
    expect(screen.getByText(/高级工程师/)).toBeInTheDocument();
    expect(screen.getByText("负责平台架构")).toBeInTheDocument();
    expect(screen.getByText("某大学")).toBeInTheDocument();
    expect(screen.getByText("计算机科学学士")).toBeInTheDocument();
    expect(document.getElementById("experience")).toBeInTheDocument();
  });
});

describe("Projects 组件", () => {
  test("test_projects_render_cards_with_links", () => {
    const items: Project[] = [
      {
        name: "项目一",
        description: "一个示例项目",
        tech: ["Next.js", "Vitest"],
        links: [{ label: "源码", href: "https://github.com/" }],
      },
    ];
    render(<Projects items={items} />);
    expect(screen.getByText("项目一")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "源码" })).toHaveAttribute(
      "href",
      "https://github.com/",
    );
    expect(screen.getByText("Next.js")).toBeInTheDocument();
    expect(document.getElementById("projects")).toBeInTheDocument();
  });
});
