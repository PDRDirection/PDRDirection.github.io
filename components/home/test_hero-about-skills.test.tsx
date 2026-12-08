import { describe, expect, test } from "vitest";
import { render, screen } from "@testing-library/react";
import { Hero } from "./Hero";
import { About } from "./About";
import { Skills } from "./Skills";
import type { Profile, SkillGroup } from "@/content/types";

/** 最小可渲染的示例资料；各用例在它基础上做增删 */
const profile: Profile = {
  name: "林川",
  title: "软件开发工程师",
  headline: "十年打磨的工程师\n把复杂问题拆简单",
  summary: "全栈开发者，喜欢把工具链调教到顺手。",
  about: ["第一段", "第二段"],
  stats: [
    { value: "10+", label: "年经验" },
    { value: "30+", label: "个项目" },
  ],
  email: "lin@example.com",
  resumeUrl: "/resume.pdf",
  socials: [{ label: "GitHub", href: "https://github.com/" }],
};

describe("Hero", () => {
  test("test_hero_renders_title_headline_and_buttons", () => {
    render(<Hero profile={profile} />);
    expect(screen.getByText("软件开发工程师")).toBeInTheDocument();
    // headline 用 <br> 分行，两行文字都要渲染出来
    expect(screen.getByText("十年打磨的工程师")).toBeInTheDocument();
    expect(screen.getByText("把复杂问题拆简单")).toBeInTheDocument();
    expect(screen.getByRole("heading", { level: 1 })).toBeInTheDocument();
    const download = screen.getByRole("link", { name: /下载简历/ });
    expect(download).toHaveAttribute("href", "/resume.pdf");
    expect(screen.getByRole("link", { name: /看看我的攻略/ })).toHaveAttribute("href", "/guides");
  });

  test("test_hero_omits_avatar_when_empty", () => {
    const { rerender } = render(<Hero profile={{ ...profile, avatar: undefined }} />);
    expect(screen.queryByRole("img")).toBeNull();
    rerender(<Hero profile={{ ...profile, avatar: "" }} />);
    expect(screen.queryByRole("img")).toBeNull();
    // 有头像时才渲染
    rerender(<Hero profile={{ ...profile, avatar: "/images/avatar.svg" }} />);
    expect(screen.getByRole("img")).toBeInTheDocument();
  });
});

describe("About", () => {
  test("test_about_renders_stats_only_when_present", () => {
    const { rerender } = render(<About profile={profile} />);
    expect(screen.getByText("10+")).toBeInTheDocument();
    expect(screen.getByText("年经验")).toBeInTheDocument();
    // 空数组时不渲染统计行
    rerender(<About profile={{ ...profile, stats: [] }} />);
    expect(screen.queryByText("10+")).toBeNull();
  });

  test("about_section_has_anchor_id", () => {
    render(<About profile={profile} />);
    expect(document.getElementById("about")).toBeInTheDocument();
  });
});

describe("Skills", () => {
  test("test_skills_renders_groups_and_tags", () => {
    const groups: SkillGroup[] = [
      { name: "前端", items: ["React", "Vue"] },
      { name: "后端", items: ["Python", "Go"] },
    ];
    render(<Skills groups={groups} />);
    expect(screen.getByText("前端")).toBeInTheDocument();
    expect(screen.getByText("后端")).toBeInTheDocument();
    expect(screen.getByText("React")).toBeInTheDocument();
    expect(screen.getByText("Go")).toBeInTheDocument();
    expect(document.getElementById("skills")).toBeInTheDocument();
  });
});
