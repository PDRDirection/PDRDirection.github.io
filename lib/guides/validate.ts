/**
 * 攻略 frontmatter 的构建期校验器——spec §6.4 要求不合规的内容让构建失败，
 * 并指出出错的文件与字段，而不是上线后才发现。
 *
 * 两级校验：validateGuideFrontmatter 检查单个文件，validateGuideSet 检查整个攻略集合。
 * 两者都是纯函数："文件是否存在"的查询通过上下文注入，所以可以用内联对象完整地测试。
 *
 * 注意：日期必须是字符串。gray-matter 默认会把 `date: 2026-12-04` 解析成 Date 对象，
 * 并把 `2026-02-30` 这类不存在的日期悄悄滚动成 3 月 2 日。Date 对象在这里会被拒绝，
 * 调用方需要让解析结果里的日期保持为字符串。
 */
import type { GuideFrontmatter, GuideType } from "@/content/types";

export interface GuideValidationContext {
  /** 写进错误信息的来源文件名，如 build-homepage.mdx */
  fileName: string;
  /** 已定义的分类 slug（content/guides/categories.ts）；category 必须精确命中其中之一 */
  categorySlugs: ReadonlySet<string>;
  /** 站内路径对应的文件是否存在于 public/ */
  publicFileExists: (publicPath: string) => boolean;
}

export interface GuideSetContext {
  publicFileExists: (publicPath: string) => boolean;
}

/** 构建期内容校验失败；errors 的每一条都指明了文件与字段，构建日志逐条输出 */
export class ContentValidationError extends Error {
  readonly errors: readonly string[];

  constructor(errors: readonly string[]) {
    super(errors.join("\n"));
    this.name = "ContentValidationError";
    this.errors = errors;
  }
}

/** 校验之前的解析结果：只保证它是一个普通对象，每个字段的类型都还未知 */
type Data = Record<string, unknown>;

/** 每条规则只看自己负责的字段，返回不带文件名前缀的错误信息 */
type Rule = (data: Data, ctx: GuideValidationContext) => string[];

const GUIDE_TYPES: readonly GuideType[] = ["tutorial", "resource"];
const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/;

function isData(value: unknown): value is Data {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isString(value: unknown): value is string {
  return typeof value === "string";
}

function isBoolean(value: unknown): value is boolean {
  return typeof value === "boolean";
}

/** 要求"非空白"而不是"非空"：只含空格或换行的标题、标签、链接没有任何展示价值 */
function isNonBlankString(value: unknown): value is string {
  return isString(value) && value.trim() !== "";
}

/** YYYY-MM-DD 是否对应真实存在的一天 */
function isRealDate(isoDate: string): boolean {
  const [year, month, day] = isoDate.split("-").map(Number);
  const date = new Date(0);
  // 全程用 UTC 方法：本机时区可能把日期挪到前一天，使合法日期被判为非法。
  // 用 setUTCFullYear 而不是 Date.UTC：后者会把 0–99 年当成 1900–1999 年。
  date.setUTCFullYear(year, month - 1, day);
  return (
    date.getUTCFullYear() === year &&
    date.getUTCMonth() === month - 1 &&
    date.getUTCDate() === day
  );
}

/** 错误信息里的字面量：字符串带引号，其余按 JSON 显示，方便与 YAML 原文对照 */
function show(value: unknown): string {
  return JSON.stringify(value) ?? String(value);
}

/** 单文件错误信息的统一形式：`"字段" 说明` */
function fieldError(field: string, detail: string): string {
  return `"${field}" ${detail}`;
}

/** 每条错误信息都以来源文件名开头，构建日志里才能直接定位到文件 */
function at(fileName: string, message: string): string {
  return `${fileName}: ${message}`;
}

function checkRequiredString(field: string, value: unknown): string[] {
  return isNonBlankString(value) ? [] : [fieldError(field, "必须是非空白字符串")];
}

/** 可选字段：不写就跳过；一旦写了，类型就必须正确 */
function checkOptional(
  field: string,
  value: unknown,
  isWellTyped: (value: unknown) => boolean,
  expected: string,
): string[] {
  return value === undefined || isWellTyped(value)
    ? []
    : [fieldError(field, `必须是${expected}`)];
}

/** 必填字段及其类型守卫 */
type RequiredField = readonly [
  field: string,
  isWellTyped: (value: unknown) => boolean,
];

/** 必填字段的排列顺序即错误信息的输出顺序 */
const REQUIRED_FIELDS: readonly RequiredField[] = [
  ["title", isNonBlankString],
  ["type", isString],
  ["category", isString],
  ["tags", Array.isArray],
  ["date", isString],
  ["summary", isNonBlankString],
];

function checkRequired(data: Data): string[] {
  // 缺失与类型不对报同一条信息：对作者而言，修复方式都是把正确的值写上
  return REQUIRED_FIELDS.flatMap(([field, isWellTyped]) =>
    isWellTyped(data[field]) ? [] : [`缺少必填字段 ${show(field)}`],
  );
}

function checkType(data: Data): string[] {
  const { type } = data;
  // 类型不对（缺失、数字……）已由必填检查报告，这里只判断取值
  if (!isString(type)) return [];
  const isKnownType = GUIDE_TYPES.some((allowed) => allowed === type);
  if (isKnownType) return [];
  const expected = GUIDE_TYPES.map(show).join(" 或 ");
  return [fieldError("type", `必须是 ${expected}（实际为 ${show(type)}）`)];
}

function checkCategory(data: Data, ctx: GuideValidationContext): string[] {
  const { category } = data;
  // 精确比较，不裁剪空白也不忽略大小写：带尾空格的 category 会变成对不上的筛选条件
  if (!isString(category) || ctx.categorySlugs.has(category)) return [];
  return [fieldError("category", `${show(category)} 不在已定义的分类中`)];
}

function checkTags(data: Data): string[] {
  const { tags } = data;
  // 缺失或不是数组已由必填检查报告
  return Array.isArray(tags) ? checkStringItems("tags", tags) : [];
}

/** related 是可选字段，形状不对只能在这里报告；集合校验会直接遍历它 */
function checkRelated(data: Data): string[] {
  const { related } = data;
  if (related === undefined) return [];
  return Array.isArray(related)
    ? checkStringItems("related", related)
    : [fieldError("related", "必须是字符串数组")];
}

/** 数组里的每一项都必须是非空白字符串；下标写进信息，方便直接找到出错的那一项 */
function checkStringItems(field: string, items: unknown[]): string[] {
  return items.flatMap((item, index) =>
    checkRequiredString(`${field}[${index}]`, item),
  );
}

function checkDates(data: Data): string[] {
  return ["date", "updated"].flatMap((field) => {
    const value = data[field];
    const isValid =
      isString(value) && ISO_DATE.test(value) && isRealDate(value);
    // 不写 updated 就跳过。date 类型不对时必填检查也会报"缺少"，这里再给出格式提示：
    // YAML 解析器可能交来 Date 对象或数字，只说"缺少"会让作者无从下手
    if (value === undefined || isValid) return [];
    return [
      fieldError(field, `必须是有效日期，格式 YYYY-MM-DD（实际为 ${show(value)}）`),
    ];
  });
}

function checkCover(data: Data, ctx: GuideValidationContext): string[] {
  const { cover } = data;
  if (cover === undefined) return [];
  if (!isString(cover)) return [fieldError("cover", "必须是字符串")];
  return checkLink("cover", cover, ctx, "不支持的前缀");
}

/**
 * 站内路径与外链的统一判断。`/` 开头的文件必须真实存在于 public/，否则点击后得到 404；
 * http(s) 外链放行；相对路径、ftp:// 等其它写法不会被解析成作者预期的地址，一律不支持。
 */
function checkLink(
  field: string,
  href: string,
  ctx: GuideValidationContext,
  unsupported: string,
): string[] {
  if (href.startsWith("/")) {
    return ctx.publicFileExists(href)
      ? []
      : [fieldError(field, `指向的文件 ${show(href)} 不存在`)];
  }
  return /^https?:\/\//.test(href) ? [] : [fieldError(field, unsupported)];
}

function checkDownloads(data: Data, ctx: GuideValidationContext): string[] {
  return ["resources", "downloads"].flatMap((field) =>
    checkDownloadList(field, data[field], ctx),
  );
}

function checkDownloadList(
  field: string,
  items: unknown,
  ctx: GuideValidationContext,
): string[] {
  if (items === undefined) return [];
  if (!Array.isArray(items)) return [fieldError(field, "必须是数组")];
  return items.flatMap((item, index) =>
    checkDownload(`${field}[${index}]`, item, ctx),
  );
}

/** 一个下载项：label 与 href 必填，size 与 external 可选但类型要对 */
function checkDownload(
  field: string,
  item: unknown,
  ctx: GuideValidationContext,
): string[] {
  if (!isData(item)) return [fieldError(field, "必须是对象")];
  const linkErrors = isNonBlankString(item.href)
    ? checkLink(`${field}.href`, item.href, ctx, "不支持的链接")
    : [];
  return [
    ...checkRequiredString(`${field}.label`, item.label),
    ...checkRequiredString(`${field}.href`, item.href),
    ...checkOptional(`${field}.size`, item.size, isString, "字符串"),
    ...checkOptional(`${field}.external`, item.external, isBoolean, "布尔值"),
    ...linkErrors,
  ];
}

function checkResourceHasDownloads(data: Data): string[] {
  const { type, downloads } = data;
  // 写成非数组（如字符串）时由下载项检查报告，这里只管"没写"与"空数组"
  const isEmpty =
    downloads === undefined ||
    (Array.isArray(downloads) && downloads.length === 0);
  return type === "resource" && isEmpty
    ? ['资源类攻略至少需要一个 "downloads" 项']
    : [];
}

function checkOptionalScalars(data: Data): string[] {
  return [
    ...checkOptional("slug", data.slug, isNonBlankString, "非空白字符串"),
    ...checkOptional("draft", data.draft, isBoolean, "布尔值"),
    ...checkOptional("license", data.license, isNonBlankString, "非空白字符串"),
  ];
}

/** 规则的执行顺序决定错误信息的输出顺序，大体与字段在 frontmatter 中的书写顺序一致 */
const RULES: readonly Rule[] = [
  checkRequired,
  checkType,
  checkCategory,
  checkTags,
  checkDates,
  checkCover,
  checkDownloads,
  checkResourceHasDownloads,
  checkRelated,
  checkOptionalScalars,
];

export function validateGuideFrontmatter(
  input: unknown,
  ctx: GuideValidationContext,
): string[] {
  // 不是普通对象的输入（空文件、只有一行文字）视同空对象：
  // 逐个报告缺失的必填字段，而不是在读取字段时抛出异常
  const data = isData(input) ? input : {};
  // 每条规则各自判断前提并返回错误，这里统一汇总并加上文件名前缀——
  // 一个文件里的所有问题一次列全，作者不必改一个错、构建一次
  return RULES.flatMap((rule) => rule(data, ctx)).map((message) =>
    at(ctx.fileName, message),
  );
}

/** 集合校验只用到这三个字段；fileNames 与 guides 按相同下标对应，所以在这里合并 */
interface GuideEntry {
  fileName: string;
  slug: string;
  related: string[];
}

export function validateGuideSet(
  guides: GuideFrontmatter[],
  fileNames: string[],
  // ctx 是简报约定的接口；三条跨文件规则都不需要查询文件，所以目前用不到它
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  ctx: GuideSetContext,
): string[] {
  const entries = guides.map((guide, index) => ({
    fileName: fileNames[index],
    // slug 由调用方在调用前补全；万一漏了，空 slug 之间会互相判为重复，问题因此暴露
    slug: guide.slug ?? "",
    related: guide.related ?? [],
  }));
  const slugs = new Set(entries.map((entry) => entry.slug));
  return [...checkUniqueSlugs(entries), ...checkRelatedTargets(entries, slugs)];
}

/** 同一个 slug 对应同一个 URL：先出现的视为原版，后出现的报错 */
function checkUniqueSlugs(entries: GuideEntry[]): string[] {
  const seen = new Set<string>();
  return entries.flatMap(({ fileName, slug }) => {
    if (seen.has(slug)) {
      return [at(fileName, `slug ${show(slug)} 与另一篇攻略重复`)];
    }
    seen.add(slug);
    return [];
  });
}

/** related 的每一项要么是集合里的另一篇攻略，要么是一条错误 */
function checkRelatedTargets(
  entries: GuideEntry[],
  slugs: ReadonlySet<string>,
): string[] {
  return entries.flatMap(({ fileName, slug, related }) =>
    related.flatMap((target) => {
      if (target === slug) return [at(fileName, "related 不能指向自己")];
      return slugs.has(target)
        ? []
        : [at(fileName, `related 引用了不存在的攻略 ${show(target)}`)];
    }),
  );
}
