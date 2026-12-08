import { describe, expect, test } from "vitest";
import { personJsonLd } from "./seo";
import site from "@/content/site";
import profile from "@/content/profile";

describe("personJsonLd", () => {
  test("test_personJsonLd_contains_identity_fields", () => {
    const jsonLd = personJsonLd(site, profile);
    expect(jsonLd["@type"]).toBe("Person");
    expect(jsonLd.name).toBe(profile.name);
    expect(jsonLd.url).toBe(site.url);
    expect(jsonLd.email).toBe(profile.email);
    // sameAs 是社交主页数组，顺序与 profile.socials 一致
    expect(jsonLd.sameAs).toEqual(profile.socials.map((s) => s.href));
  });
});
