import { describe, expect, test, vi, beforeEach, afterEach } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { Header } from "./Header";
import { Footer } from "./Footer";
import type { SiteConfig, Profile, NavLink } from "@/content/types";

const nav: NavLink[] = [
  { label: "关于", href: "#about" },
  { label: "攻略", href: "/guides" },
  { label: "爱好", href: "/hobbies" },
];

const site: SiteConfig = {
  title: "测试站点",
  description: "desc",
  url: "https://example.com",
  locale: "zh-CN",
  nav,
  guidesHeading: "攻略",
  guidesIntro: "i",
  hobbiesHeading: "爱好",
  hobbiesIntro: "i",
  contactHeading: "联系",
};

const profile: Profile = {
  name: "林川",
  title: "开发者",
  headline: "h",
  summary: "s",
  about: [],
  stats: [],
  email: "a@b.com",
  resumeUrl: "/resume.pdf",
  socials: [],
};

beforeEach(() => {
  vi.stubGlobal("matchMedia", vi.fn().mockImplementation((query: string) => ({
    matches: false,
    media: query,
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
  })));
});

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("Header", () => {
  test("test_header_renders_nav_links_and_resume_button", () => {
    render(<Header site={site} profile={profile} />);
    // # 开头的导航渲染为 /#xxx，保证从任何页面都能回到首页对应板块
    expect(screen.getByRole("link", { name: "关于" })).toHaveAttribute("href", "/#about");
    expect(screen.getByRole("link", { name: "攻略" })).toHaveAttribute("href", "/guides");
    // 简历下载按钮
    expect(screen.getByRole("link", { name: /简历/ })).toHaveAttribute("href", "/resume.pdf");
  });

  test("header_has_landmark_nav", () => {
    render(<Header site={site} profile={profile} />);
    expect(screen.getByRole("navigation", { name: "主导航" })).toBeInTheDocument();
  });
});

describe("MobileMenu", () => {
  test("test_mobile_menu_toggles_open", () => {
    render(<Header site={site} profile={profile} />);
    const toggle = screen.getByRole("button", { name: /菜单/ });
    expect(toggle).toHaveAttribute("aria-expanded", "false");
    fireEvent.click(toggle);
    expect(toggle).toHaveAttribute("aria-expanded", "true");
    expect(screen.getByRole("navigation", { name: "移动导航" })).toBeInTheDocument();
  });

  test("test_mobile_menu_closes_on_escape_and_restores_focus", () => {
    render(<Header site={site} profile={profile} />);
    const toggle = screen.getByRole("button", { name: /菜单/ });
    fireEvent.click(toggle);
    const menu = screen.getByRole("navigation", { name: "移动导航" });
    // 焦点在菜单内时按 Esc：菜单关闭，焦点回到按钮
    menu.focus();
    fireEvent.keyDown(menu, { key: "Escape" });
    expect(toggle).toHaveAttribute("aria-expanded", "false");
    expect(document.activeElement).toBe(toggle);
  });

  test("mobile_menu_link_click_closes_menu", () => {
    render(<Header site={site} profile={profile} />);
    fireEvent.click(screen.getByRole("button", { name: /菜单/ }));
    // 从移动导航容器里拿链接（桌面导航的"攻略"点击不该关菜单）
    const menu = screen.getByRole("navigation", { name: "移动导航" });
    const menuLink = menu.querySelector('a[href="/guides"]')!;
    fireEvent.click(menuLink);
    expect(screen.getByRole("button", { name: /菜单/ })).toHaveAttribute("aria-expanded", "false");
  });
});

describe("Footer", () => {
  test("test_footer_shows_year_and_site_name", () => {
    render(<Footer siteName="林川" />);
    const year = new Date().getFullYear();
    // Footer 渲染带 © 前缀：匹配完整文本 "© 2026 林川"
    expect(screen.getByText(`© ${year} 林川`)).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /返回顶部/ })).toHaveAttribute("href", "#top");
  });
});
