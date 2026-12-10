import { describe, expect, test, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { DownloadBox } from "./DownloadBox";
import { GuideMetaLine } from "./GuideMetaLine";
import { Breadcrumb } from "./Breadcrumb";
import { CopyLinkButton } from "./CopyLinkButton";
import { PrevNext } from "./PrevNext";
import { articleJsonLd } from "@/lib/seo";
import type { Download, GuideMeta } from "@/content/types";

const guide: GuideMeta = {
  slug: "test-guide",
  title: "测试攻略",
  type: "tutorial",
  category: "tech",
  categoryName: "技术",
  tags: ["Next.js"],
  date: "2026-11-20",
  updated: "2026-12-01",
  summary: "用于单元测试",
  readingMinutes: 5,
};

describe("DownloadBox", () => {
  const items: Download[] = [
    { label: "本地包", href: "/downloads/ok.zip", size: "2 KB" },
    { label: "外部仓库", href: "https://github.com/", external: true },
    { label: "看着像外链但没标 external", href: "https://example.com/x" },
  ];

  test("test_download_box_marks_external_links", () => {
    render(<DownloadBox title="配套资源" items={items} />);
    const external = screen.getByRole("link", { name: /外部仓库/ });
    expect(external).toHaveAttribute("target", "_blank");
    expect(external).toHaveAttribute("rel", "noopener noreferrer");
    // href 是 https:// 但 frontmatter 没写 external 也按外链处理
    const implicit = screen.getByRole("link", { name: /看着像外链但没标 external/ });
    expect(implicit).toHaveAttribute("target", "_blank");
  });

  test("test_download_box_local_file_has_download_attribute", () => {
    render(<DownloadBox title="配套资源" items={items} />);
    const local = screen.getByRole("link", { name: /本地包/ });
    expect(local).toHaveAttribute("download");
    expect(local).not.toHaveAttribute("target");
  });
});

describe("GuideMetaLine", () => {
  test("test_meta_line_shows_updated_and_license", () => {
    render(<GuideMetaLine guide={{ ...guide, license: "MIT" }} />);
    expect(screen.getByText(/更新于/)).toBeInTheDocument();
    expect(screen.getByText(/MIT/)).toBeInTheDocument();
    expect(screen.getByText(/5 分钟/)).toBeInTheDocument();
    expect(screen.getByText("Next.js")).toBeInTheDocument();
  });
});

describe("Breadcrumb", () => {
  test("renders_home_then_list_then_current", () => {
    render(
      <Breadcrumb
        items={[
          { label: "首页", href: "/" },
          { label: "攻略 & 资源", href: "/guides" },
          { label: "测试攻略" },
        ]}
      />,
    );
    expect(screen.getByRole("link", { name: "首页" })).toHaveAttribute("href", "/");
    expect(screen.getByRole("link", { name: /攻略/ })).toHaveAttribute("href", "/guides");
    // 当前页是纯文本，不可点
    expect(screen.getByText("测试攻略").closest("a")).toBeNull();
  });
});

describe("CopyLinkButton", () => {
  test("test_copy_button_copies_url_and_shows_feedback", async () => {
    // jsdom 的 navigator.clipboard 是只读 getter；用 stubGlobal 覆盖
    const writeText = vi.fn().mockResolvedValue(undefined);
    vi.stubGlobal("navigator", { clipboard: { writeText } });
    render(<CopyLinkButton />);
    screen.getByRole("button", { name: /复制链接/ }).click();
    // 组件内部是 promise 链；等微任务排空再断言
    await vi.waitFor(() => expect(writeText).toHaveBeenCalled());
    expect(writeText).toHaveBeenCalledWith(window.location.href);
    expect(await screen.findByText("已复制")).toBeInTheDocument();
  });
});

describe("PrevNext", () => {
  test("test_prev_next_renders_both_directions", () => {
    // 只传 prev/next 实际用到的两个字段；完整 GuideMeta 对该组件是多余的
    const asMeta = (slug: string, title: string) => ({ slug, title }) as unknown as GuideMeta;
    render(<PrevNext prev={asMeta("newer", "更新的一篇")} next={asMeta("older", "更旧的一篇")} />);
    const prev = screen.getByRole("link", { name: /上一篇/ });
    expect(prev).toHaveAttribute("href", "/guides/newer");
    const next = screen.getByRole("link", { name: /下一篇/ });
    expect(next).toHaveAttribute("href", "/guides/older");
  });

  test("missing_entries_render_nothing_for_that_side", () => {
    render(<PrevNext prev={null} next={null} />);
    expect(screen.queryByRole("link")).toBeNull();
  });
});

describe("articleJsonLd", () => {
  test("test_articleJsonLd_contains_headline_and_date", () => {
    const jsonLd = articleJsonLd(
      { url: "https://example.com" } as never,
      guide,
      "https://example.com/guides/test-guide",
    );
    expect(jsonLd["@type"]).toBe("Article");
    expect(jsonLd.headline).toBe("测试攻略");
    expect(jsonLd.datePublished).toBe("2026-11-20");
    expect(jsonLd.dateModified).toBe("2026-12-01");
    expect(jsonLd.url).toBe("https://example.com/guides/test-guide");
  });
});
