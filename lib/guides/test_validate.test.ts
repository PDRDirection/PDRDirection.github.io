// @vitest-environment node
import { describe, expect, test } from "vitest";
import type { GuideFrontmatter } from "@/content/types";
import {
  ContentValidationError,
  validateGuideFrontmatter,
  validateGuideSet,
} from "@/lib/guides/validate";

// 守护构建期的 frontmatter 校验：每类不合规内容都要被拦下，并指出文件与字段

/** 简报约定的校验上下文：已定义的分类只有 tech，public/ 下只存在 /downloads/ok.zip */
const CTX = {
  fileName: "g.mdx",
  categorySlugs: new Set(["tech"]),
  publicFileExists: (path: string) => path === "/downloads/ok.zip",
};

const SET_CTX = { publicFileExists: CTX.publicFileExists };

/** 一篇合法的教程 frontmatter；各用例在它的基础上改坏一个字段 */
function tutorial(overrides: Record<string, unknown> = {}) {
  return {
    title: "用 Next.js 搭建个人主页",
    type: "tutorial",
    category: "tech",
    tags: ["Next.js"],
    date: "2026-12-04",
    summary: "从初始化项目到部署上线的完整流程。",
    ...overrides,
  };
}

/** 一篇合法的资源类攻略：带一个站内下载项 */
function resource(overrides: Record<string, unknown> = {}) {
  return tutorial({
    type: "resource",
    downloads: [{ label: "示例源码", href: "/downloads/ok.zip" }],
    ...overrides,
  });
}

/** 逐个校验通过、slug 已补全的攻略——validateGuideSet 的入参 */
function publishedGuide(
  slug: string,
  related: string[] = [],
): GuideFrontmatter {
  return {
    slug,
    title: "标题",
    type: "tutorial",
    category: "tech",
    tags: [],
    date: "2026-12-04",
    summary: "摘要",
    related,
  };
}

/** 用约定的上下文校验一篇攻略，返回它的全部错误信息 */
function errorsOf(input: unknown): string[] {
  return validateGuideFrontmatter(input, CTX);
}

describe("单篇攻略的 frontmatter", () => {
  test("test_valid_frontmatter_returns_no_errors", () => {
    expect(errorsOf(tutorial())).toEqual([]);
    expect(errorsOf(resource())).toEqual([]);
  });

  test("test_optional_fields_are_accepted_when_well_formed", () => {
    const ctx = {
      ...CTX,
      publicFileExists: (path: string) =>
        path === "/images/guides/cover.jpg" || CTX.publicFileExists(path),
    };
    const input = tutorial({
      slug: "build-homepage",
      updated: "2026-12-05",
      cover: "/images/guides/cover.jpg",
      draft: false,
      license: "MIT",
      // 空的 tags 是允许的
      tags: [],
      resources: [
        { label: "源码", href: "/downloads/ok.zip", size: "2.3 MB" },
        { label: "在线演示", href: "https://example.com/demo", external: true },
      ],
      related: ["another-guide"],
    });
    expect(validateGuideFrontmatter(input, ctx)).toEqual([]);
    // 外链封面不需要文件存在
    const remoteCover = tutorial({ cover: "https://example.com/cover.jpg" });
    expect(validateGuideFrontmatter(remoteCover, ctx)).toEqual([]);
  });

  test("test_missing_title_is_rejected", () => {
    expect(errorsOf(tutorial({ title: undefined }))).toEqual([
      'g.mdx: 缺少必填字段 "title"',
    ]);
    // 类型不对、只含空白，都视同缺失
    expect(errorsOf(tutorial({ title: 42 }))).toEqual([
      'g.mdx: 缺少必填字段 "title"',
    ]);
    expect(errorsOf(tutorial({ title: " \n " }))).toEqual([
      'g.mdx: 缺少必填字段 "title"',
    ]);
    expect(errorsOf(tutorial({ summary: "" }))).toEqual([
      'g.mdx: 缺少必填字段 "summary"',
    ]);
  });

  test("test_every_missing_required_field_is_reported", () => {
    const input = { title: "标题", tags: ["Next.js"], summary: "摘要" };
    expect(errorsOf(input)).toEqual([
      'g.mdx: 缺少必填字段 "type"',
      'g.mdx: 缺少必填字段 "category"',
      'g.mdx: 缺少必填字段 "date"',
    ]);
  });

  test("test_non_object_input_reports_every_required_field", () => {
    // 防御输入的形状：不是对象的输入视同空对象，逐个报告缺失的必填字段，
    // 而不是在读取字段时抛出异常
    const required = ["title", "type", "category", "tags", "date", "summary"];
    const expected = required.map((field) => `g.mdx: 缺少必填字段 "${field}"`);
    for (const input of [null, "text", [], 42, undefined]) {
      expect(errorsOf(input)).toEqual(expected);
    }
  });

  test("test_invalid_type_is_rejected", () => {
    expect(errorsOf(tutorial({ type: "course" }))).toEqual([
      'g.mdx: "type" 必须是 "tutorial" 或 "resource"（实际为 "course"）',
    ]);
    // type 缺失时只报"缺少必填字段"，不重复报枚举错误
    expect(errorsOf(tutorial({ type: undefined }))).toEqual([
      'g.mdx: 缺少必填字段 "type"',
    ]);
  });

  test("test_invalid_date_is_rejected", () => {
    // 2026-02-30 符合格式，但现实中不存在这一天
    expect(errorsOf(tutorial({ date: "2026-02-30" }))).toEqual([
      'g.mdx: "date" 必须是有效日期，格式 YYYY-MM-DD（实际为 "2026-02-30"）',
    ]);
    expect(errorsOf(tutorial({ date: "2026/12/04" }))).toEqual([
      'g.mdx: "date" 必须是有效日期，格式 YYYY-MM-DD（实际为 "2026/12/04"）',
    ]);
    // 闰年规则：2024 年有 2 月 29 日，2026 年没有
    expect(errorsOf(tutorial({ date: "2024-02-29" }))).toEqual([]);
    expect(errorsOf(tutorial({ date: "2026-02-29" }))).toEqual([
      'g.mdx: "date" 必须是有效日期，格式 YYYY-MM-DD（实际为 "2026-02-29"）',
    ]);
    // 月份 13 同样不存在
    expect(errorsOf(tutorial({ date: "2026-13-01" }))).toEqual([
      'g.mdx: "date" 必须是有效日期，格式 YYYY-MM-DD（实际为 "2026-13-01"）',
    ]);
  });

  test("test_invalid_updated_date_is_rejected", () => {
    expect(errorsOf(tutorial({ updated: "2026-13-01" }))).toEqual([
      'g.mdx: "updated" 必须是有效日期，格式 YYYY-MM-DD（实际为 "2026-13-01"）',
    ]);
    expect(errorsOf(tutorial({ updated: "2026-02-30" }))).toEqual([
      'g.mdx: "updated" 必须是有效日期，格式 YYYY-MM-DD（实际为 "2026-02-30"）',
    ]);
    // 不写 updated 是合法的
    expect(errorsOf(tutorial())).toEqual([]);
  });

  test("test_date_parsed_as_date_object_is_rejected", () => {
    // gray-matter 默认把 `date: 2026-12-04` 解析成 Date 对象，而 `2026-02-30` 这样的
    // 错误日期会被它悄悄滚动成 3 月 2 日。校验器只接受字符串，这类无效日期才无处遁形。
    const date = new Date("2026-12-04T00:00:00.000Z");
    expect(errorsOf(tutorial({ date }))).toEqual([
      'g.mdx: 缺少必填字段 "date"',
      'g.mdx: "date" 必须是有效日期，格式 YYYY-MM-DD（实际为 "2026-12-04T00:00:00.000Z"）',
    ]);
    expect(errorsOf(tutorial({ updated: date }))).toEqual([
      'g.mdx: "updated" 必须是有效日期，格式 YYYY-MM-DD（实际为 "2026-12-04T00:00:00.000Z"）',
    ]);
  });

  test("test_category_with_whitespace_is_rejected", () => {
    // 不裁剪空白：尾部多一个空格就不是已定义的分类
    expect(errorsOf(tutorial({ category: "tech " }))).toEqual([
      'g.mdx: "category" "tech " 不在已定义的分类中',
    ]);
    // 区分大小写
    expect(errorsOf(tutorial({ category: "Tech" }))).toEqual([
      'g.mdx: "category" "Tech" 不在已定义的分类中',
    ]);
  });

  test("test_tags_must_be_an_array_of_non_blank_strings", () => {
    expect(errorsOf(tutorial({ tags: "Next.js" }))).toEqual([
      'g.mdx: 缺少必填字段 "tags"',
    ]);
    expect(errorsOf(tutorial({ tags: ["Next.js", " ", 3] }))).toEqual([
      'g.mdx: "tags[1]" 必须是非空白字符串',
      'g.mdx: "tags[2]" 必须是非空白字符串',
    ]);
  });

  test("test_missing_cover_file_is_rejected", () => {
    expect(errorsOf(tutorial({ cover: "/x.svg" }))).toEqual([
      'g.mdx: "cover" 指向的文件 "/x.svg" 不存在',
    ]);
    // 相对路径会被浏览器解析到当前目录下，只接受以 / 开头的站内路径
    expect(errorsOf(tutorial({ cover: "images/a.svg" }))).toEqual([
      'g.mdx: "cover" 不支持的前缀',
    ]);
  });

  test("test_missing_local_download_file_is_rejected", () => {
    const resources = [{ label: "源码", href: "/downloads/missing.zip" }];
    expect(errorsOf(tutorial({ resources }))).toEqual([
      'g.mdx: "resources[0].href" 指向的文件 "/downloads/missing.zip" 不存在',
    ]);
    // 下标按出错项的实际位置写
    const downloads = [
      { label: "甲", href: "/downloads/ok.zip" },
      { label: "乙", href: "/x.zip" },
    ];
    expect(errorsOf(resource({ downloads }))).toEqual([
      'g.mdx: "downloads[1].href" 指向的文件 "/x.zip" 不存在',
    ]);
  });

  test("test_unsupported_href_scheme_is_rejected", () => {
    const ftp = [{ label: "乙", href: "ftp://example.com/x.zip" }];
    expect(errorsOf(resource({ downloads: ftp }))).toEqual([
      'g.mdx: "downloads[0].href" 不支持的链接',
    ]);
    // 相对路径同样不支持
    const relative = [{ label: "乙", href: "downloads/ok.zip" }];
    expect(errorsOf(resource({ downloads: relative }))).toEqual([
      'g.mdx: "downloads[0].href" 不支持的链接',
    ]);
    // http(s) 外链放行，不会当作站内路径去 public/ 里找文件
    const remote = [{ label: "演示", href: "http://example.com/demo" }];
    expect(errorsOf(tutorial({ resources: remote }))).toEqual([]);
  });

  test("test_download_items_must_be_well_formed", () => {
    expect(errorsOf(tutorial({ resources: "源码" }))).toEqual([
      'g.mdx: "resources" 必须是数组',
    ]);
    const items = [
      null,
      { href: "/downloads/ok.zip" },
      { label: "甲", href: "/downloads/ok.zip", size: 1, external: "yes" },
    ];
    expect(errorsOf(tutorial({ resources: items }))).toEqual([
      'g.mdx: "resources[0]" 必须是对象',
      'g.mdx: "resources[1].label" 必须是非空白字符串',
      'g.mdx: "resources[2].size" 必须是字符串',
      'g.mdx: "resources[2].external" 必须是布尔值',
    ]);
    const noHref = [{ label: "甲" }];
    expect(errorsOf(resource({ downloads: noHref }))).toEqual([
      'g.mdx: "downloads[0].href" 必须是非空白字符串',
    ]);
  });

  test("test_resource_without_downloads_is_rejected", () => {
    expect(errorsOf(tutorial({ type: "resource" }))).toEqual([
      'g.mdx: 资源类攻略至少需要一个 "downloads" 项',
    ]);
    expect(errorsOf(resource({ downloads: [] }))).toEqual([
      'g.mdx: 资源类攻略至少需要一个 "downloads" 项',
    ]);
    // 教程的 resources 是可选的
    expect(errorsOf(tutorial())).toEqual([]);
  });

  test("test_optional_scalars_are_type_checked", () => {
    // YAML 解析器把 `draft: yes` 解析成字符串 "yes"，而不是布尔值
    const input = tutorial({ slug: "", draft: "yes", license: " " });
    expect(errorsOf(input)).toEqual([
      'g.mdx: "slug" 必须是非空白字符串',
      'g.mdx: "draft" 必须是布尔值',
      'g.mdx: "license" 必须是非空白字符串',
    ]);
    expect(errorsOf(tutorial({ cover: 42 }))).toEqual([
      'g.mdx: "cover" 必须是字符串',
    ]);
  });

  test("test_related_must_be_an_array_of_non_blank_strings", () => {
    expect(errorsOf(tutorial({ related: "build-homepage" }))).toEqual([
      'g.mdx: "related" 必须是字符串数组',
    ]);
    expect(errorsOf(tutorial({ related: ["a", 1] }))).toEqual([
      'g.mdx: "related[1]" 必须是非空白字符串',
    ]);
  });

  test("test_multiple_errors_are_all_reported", () => {
    // 四个互不相关的错误全部收集，而不是遇到第一个就停
    const input = tutorial({
      type: "course",
      category: "tech ",
      date: "2026-02-30",
      cover: "/x.svg",
    });
    expect(errorsOf(input)).toEqual([
      'g.mdx: "type" 必须是 "tutorial" 或 "resource"（实际为 "course"）',
      'g.mdx: "category" "tech " 不在已定义的分类中',
      'g.mdx: "date" 必须是有效日期，格式 YYYY-MM-DD（实际为 "2026-02-30"）',
      'g.mdx: "cover" 指向的文件 "/x.svg" 不存在',
    ]);
  });

  test("test_errors_start_with_the_file_name", () => {
    const errors = validateGuideFrontmatter(tutorial({ title: undefined }), {
      ...CTX,
      fileName: "build-homepage.mdx",
    });
    expect(errors).toEqual(['build-homepage.mdx: 缺少必填字段 "title"']);
  });
});

describe("整个攻略集合", () => {
  test("test_valid_set_returns_no_errors", () => {
    const guides = [publishedGuide("a", ["b"]), publishedGuide("b", ["a"])];
    expect(validateGuideSet(guides, ["a.mdx", "b.mdx"], SET_CTX)).toEqual([]);
  });

  test("test_duplicate_slugs_are_rejected", () => {
    const guides = [
      publishedGuide("x"),
      publishedGuide("y"),
      publishedGuide("x"),
    ];
    const names = ["a.mdx", "b.mdx", "c.mdx"];
    expect(validateGuideSet(guides, names, SET_CTX)).toEqual([
      'c.mdx: slug "x" 与另一篇攻略重复',
    ]);
  });

  test("test_related_to_unknown_or_self_slug_is_rejected", () => {
    const guides = [
      publishedGuide("a", ["ghost", "a", "b"]),
      publishedGuide("b"),
    ];
    const names = ["a.mdx", "b.mdx"];
    expect(validateGuideSet(guides, names, SET_CTX)).toEqual([
      'a.mdx: related 引用了不存在的攻略 "ghost"',
      "a.mdx: related 不能指向自己",
    ]);
  });
});

describe("ContentValidationError", () => {
  test("test_carries_every_error_for_the_build_log", () => {
    const errors = [
      'a.mdx: 缺少必填字段 "title"',
      'b.mdx: 缺少必填字段 "date"',
    ];
    const error = new ContentValidationError(errors);
    expect(error).toBeInstanceOf(ContentValidationError);
    expect(error).toBeInstanceOf(Error);
    expect(error.name).toBe("ContentValidationError");
    expect(error.errors).toEqual(errors);
    // 每条错误占一行，构建失败时整段输出
    expect(error.message).toBe(
      'a.mdx: 缺少必填字段 "title"\nb.mdx: 缺少必填字段 "date"',
    );
  });
});
