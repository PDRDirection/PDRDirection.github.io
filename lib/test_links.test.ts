import { describe, expect, test } from "vitest";
// @vitest-environment node
import { isExternalHref } from "./links";

describe("isExternalHref", () => {
  test("test_isExternalHref", () => {
    expect(isExternalHref("https://example.com")).toBe(true);
    expect(isExternalHref("http://example.com/x")).toBe(true);
    expect(isExternalHref("//cdn.example.com/a.js")).toBe(true);
    expect(isExternalHref("mailto:a@b.com")).toBe(true);
    expect(isExternalHref("/guides")).toBe(false);
    expect(isExternalHref("/downloads/a.zip")).toBe(false);
    expect(isExternalHref("#anchor")).toBe(false);
  });
});
