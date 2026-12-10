import { describe, expect, test } from "vitest";
import { render, screen } from "@testing-library/react";
import { HobbyCard } from "./HobbyCard";
import type { Hobby } from "@/content/types";

describe("HobbyCard", () => {
  test("test_hobby_card_links_to_tagged_guides", () => {
    const hobby: Hobby = {
      name: "手冲咖啡",
      emoji: "☕",
      description: "早晨的一杯手冲。",
      guideTag: "咖啡",
    };
    render(<HobbyCard hobby={hobby} />);
    const link = screen.getByRole("link", { name: /相关攻略/ });
    // 标签进 query 前必须 encodeURIComponent（中文标签）
    expect(link).toHaveAttribute("href", "/guides?tag=%E5%92%96%E5%95%A1");
  });

  test("test_hobby_card_without_tag_has_no_link", () => {
    const hobby: Hobby = { name: "徒步", emoji: "🥾", description: "山里待四天。" };
    render(<HobbyCard hobby={hobby} />);
    expect(screen.queryByRole("link")).toBeNull();
    expect(screen.getByText("徒步")).toBeInTheDocument();
  });
});
