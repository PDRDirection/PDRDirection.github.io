import { describe, expect, test } from "vitest";
import { render, screen } from "@testing-library/react";
import { formatDateZh } from "@/lib/format-date";
import { GuideCard } from "@/components/guides/GuideCard";
import { LatestGuides } from "@/components/home/LatestGuides";
import { HobbyTeaser } from "@/components/home/HobbyTeaser";
import { Contact } from "@/components/home/Contact";
import type { GuideMeta, Hobby } from "@/content/types";

const guide: GuideMeta = {
  slug: "test-guide",
  title: "测试攻略",
  type: "tutorial",
  category: "tech",
  categoryName: "技术",
  tags: ["Next.js"],
  date: "2026-11-20",
  summary: "用于单元测试的攻略",
  readingMinutes: 5,
};

describe("formatDateZh", () => {
  test("test_formatDateZh", () => {
    expect(formatDateZh("2026-11-20")).toBe("2026 年 11 月 20 日");
    expect(formatDateZh("2026-01-05")).toBe("2026 年 1 月 5 日");
  });
});

describe("GuideCard", () => {
  test("test_guide_card_shows_type_badge_and_reading_time", () => {
    render(<GuideCard guide={guide} />);
    expect(screen.getByText("教程")).toBeInTheDocument();
    expect(screen.getByText("技术")).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "测试攻略" })).toBeInTheDocument();
    const link = screen.getByRole("link", { name: /测试攻略/ });
    expect(link).toHaveAttribute("href", "/guides/test-guide");
    expect(screen.getByText(/5 分钟/)).toBeInTheDocument();
  });

  test("resource_guide_shows_download_size", () => {
    render(
      <GuideCard
        guide={{ ...guide, type: "resource", downloadSize: "2 KB / 5 MB" }}
      />,
    );
    expect(screen.getByText(/2 KB \/ 5 MB/)).toBeInTheDocument();
  });
});

describe("LatestGuides", () => {
  const many = Array.from({ length: 5 }, (_, i) => ({
    ...guide,
    slug: `g${i}`,
    title: `攻略${i}`,
  }));

  test("test_latest_guides_shows_at_most_three_and_link_to_all", () => {
    render(<LatestGuides guides={many} />);
    expect(screen.getByText("攻略0")).toBeInTheDocument();
    expect(screen.getByText("攻略2")).toBeInTheDocument();
    expect(screen.queryByText("攻略3")).toBeNull();
    expect(screen.getByRole("link", { name: /查看全部/ })).toHaveAttribute("href", "/guides");
    expect(document.getElementById("guides")).toBeInTheDocument();
  });
});

describe("HobbyTeaser", () => {
  const hobbies: Hobby[] = [
    { name: "摄影", emoji: "📷", description: "d" },
    { name: "徒步", emoji: "🥾", description: "d" },
    { name: "咖啡", emoji: "☕", description: "d" },
    { name: "阅读", emoji: "📚", description: "d" },
    { name: "多出的第五个", emoji: "🎯", description: "d" },
  ];

  test("test_hobby_teaser_limits_to_four", () => {
    render(<HobbyTeaser hobbies={hobbies} />);
    expect(screen.getByText("摄影")).toBeInTheDocument();
    expect(screen.queryByText("多出的第五个")).toBeNull();
    expect(screen.getByRole("link", { name: /查看全部/ })).toHaveAttribute("href", "/hobbies");
    expect(document.getElementById("hobbies")).toBeInTheDocument();
  });
});

describe("Contact", () => {
  test("test_contact_renders_email_and_socials", () => {
    render(
      <Contact
        site={{ contactHeading: "想聊聊？随时找我。" } as never}
        profile={{
          name: "林川",
          email: "lin@example.com",
          socials: [{ label: "GitHub", href: "https://github.com/" }],
        } as never}
      />,
    );
    expect(screen.getByRole("link", { name: /发邮件/ })).toHaveAttribute(
      "href",
      "mailto:lin@example.com",
    );
    expect(screen.getByRole("link", { name: "GitHub" })).toHaveAttribute(
      "href",
      "https://github.com/",
    );
    expect(document.getElementById("contact")).toBeInTheDocument();
  });
});
