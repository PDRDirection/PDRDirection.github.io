# 个人主页重制 · 实施计划

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 把现有占位主页重制为"混合式首页 + 攻略/资源 + 爱好"的静态个人主页，内容全部来自仓库内的配置文件与 MDX，带自动化测试、CI、SEO，可免费部署。

**Architecture:** Next.js 16 App Router 静态导出（`output: 'export'`）。内容层（`content/`）是类型化的 TS 配置 + 带 frontmatter 的 MDX；服务端加载器（`lib/guides/`）在构建期读取、校验、派生元数据，不合规即构建失败。展示层是同步展示组件（数据经 props 传入，可单测），`app/` 页面只做薄封装；仅主题切换、移动端菜单、攻略筛选、复制链接是客户端组件。

**Tech Stack:** Next 16.4.5、React 19.3.0、Tailwind CSS v4、TypeScript 5、`@next/mdx`、gray-matter、Shiki（`@shikijs/rehype`）、Vitest 5 + React Testing Library、GitHub Actions。

**Spec:** `docs/superpowers/specs/2026-12-04-homepage-redesign-design.md`（执行者必须同时阅读该文件与 `E:\MyProject\User_rules.md`）

## 执行前置条件（开始 Task 1 之前必须拿到）

- **Git 提交身份**：`user.name` 与 `user.email`（由用户提供）。
- 若用户提供 GitHub 远端：仓库地址、公开/私有、是否在 Task 1 后立即推送。未提供则只在本地提交，到部署阶段再推。

## Global Constraints

- 平台 Windows 11；npm 命令一律写 `npm.cmd`（PowerShell 执行策略拦截 `npm.ps1`）。
- 写任何 Next 相关代码前，先读 `node_modules/next/dist/docs/` 中对应文档（项目 `AGENTS.md` 要求）。
- 测试文件命名：`test_*.test.ts` 或 `test_*.test.tsx`（用户规则 + Vitest include）。
- 关键/难懂代码加中文注释，解释"为什么"；函数超过 20 行即拆分；文案、链接、颜色不得硬编码在组件里；提前返回，避免多层嵌套。
- 设计令牌色值以 spec §6.1 为准，组件只用语义类名（`bg-background`、`text-foreground`、`text-accent` 等）。
- 字体：标题 Archivo、正文 Inter（`next/font/google`，`display: "swap"`）；中文回退系统字体；等宽标签用系统等宽字体。
- 覆盖率：`lib/**` 与 `components/**` 行覆盖率 ≥ 80%（Task 24 起生效）。
- Lighthouse 四项 ≥ 95（手工验收，Task 24）。
- 分支 `redesign`；基线标签 `v0-legacy`；每个 Task 结束提交一次，提交信息用英文 Conventional Commits。
- 依赖版本以安装时 registry 为准，但 `@next/mdx` 必须与 `next` 同版本（16.4.5）。

## Review Focus

1. **MDX 正文里引用了不存在的图片**（`![x](/images/guides/missing.svg)`）→ 构建后的站内死链检查必须报错，而不是上线后出现裂图。→ Task 23 的 `findBrokenLinks` 测试包含 `<img src>` 指向缺失资产。
2. **frontmatter 的 `category` 带空格或大小写不符**（`"Tech "`）→ 校验器报错，而不是静默生成空分类页。→ Task 6 的 `test_category_with_whitespace_is_rejected`。
3. **URL 带非法筛选参数**（`/guides?type=weird&category=../../etc`）→ 回落为"全部"，页面正常渲染，不抛错。→ Task 9 的 `test_parseFilterCriteria_falls_back_on_invalid_values`。
4. **移动端菜单打开后按 Esc、或焦点在菜单内按 Tab**→ Esc 关闭并把焦点还给按钮；菜单内链接可达。→ Task 12 的 `test_mobile_menu_closes_on_escape_and_restores_focus`。
5. **纯中文、无空格的攻略正文**→ 阅读时长按字数估算（例如 900 个汉字 → 3 分钟），不能是 0 或 1。→ Task 7 的 `test_reading_time_counts_cjk_characters`。

---

## 文件结构总览

```
app/
  layout.tsx  page.tsx  globals.css  not-found.tsx  sitemap.ts  robots.ts
  guides/page.tsx  guides/[slug]/page.tsx  hobbies/page.tsx
content/
  types.ts  site.ts  profile.ts  skills.ts  experience.ts  education.ts  projects.ts  hobbies.ts
  guides/categories.ts  guides/*.mdx
lib/
  home-sections.ts  format-date.ts  links.ts  projects.ts  theme.ts  seo.ts  contrast.ts
  guides/labels.ts  guides/validate.ts  guides/loader.ts  guides/headings.ts  guides/reading-time.ts  guides/filter.ts
  internal-links.mjs
components/
  layout/  ui/  home/  guides/  mdx/
scripts/check-internal-links.mjs
test/setup.ts   vitest.config.mts   mdx-components.tsx
.github/workflows/ci.yml
docs/  USER_GUIDE.md  BEST_PRACTICES.md  reports/
```

---

## 阶段 1 · 基础

### Task 1: Git 基线与开发分支

**Files:**
- Modify: `.gitignore`
- Tag: `v0-legacy`；Branch: `redesign`

- [ ] **Step 1: 把 `.superpowers/` 与 `coverage/` 加入 `.gitignore`**（`.superpowers/` 内含本地会话 token，必须在首次提交前排除）
- [ ] **Step 2: 配置提交身份**（值来自用户）

Run: `git init -b main; git config user.name "<用户姓名>"; git config user.email "<用户邮箱>"`
- [ ] **Step 3: 基线提交并打标签**

Run: `git add -A; git commit -m "chore: baseline of legacy homepage before redesign"; git tag v0-legacy; git switch -c redesign`
Expected: `git log --oneline` 显示 1 条提交；`git tag` 列出 `v0-legacy`；`git status` 干净；`git check-ignore .superpowers` 有输出。
- [ ] **Step 4: 若用户提供了 GitHub 远端，推送并设置 upstream**（否则跳过）

### Task 2: 测试框架接入

**Files:**
- Modify: `package.json`（scripts、devDependencies）
- Create: `vitest.config.mts`, `test/setup.ts`, `test/test_smoke.test.ts`

**Interfaces:**
- Produces: 脚本 `"test": "vitest run"`、`"test:coverage": "vitest run --coverage"`；`vitest.config.mts` 的 `test.include = ["**/test_*.test.{ts,tsx}"]`，`coverage.include = ["lib/**", "components/**"]`（阈值在 Task 24 加）。

- [ ] **Step 1: 安装测试依赖**

Run: `npm.cmd install -D vitest @vitejs/plugin-react jsdom @testing-library/react @testing-library/dom @testing-library/jest-dom @vitest/coverage-v8`（同时把 `@types/node` 升到 `^22`：vitest 5 的 peer 要求，且与 Node 22 运行时一致；不使用 `vite-tsconfig-paths` 插件）
- [ ] **Step 2: 写 `test/test_smoke.test.ts`**

```ts
import { expect, test } from "vitest";
test("smoke", () => { expect(1 + 1).toBe(2); });
```
- [ ] **Step 3: 写 `vitest.config.mts`**（Next 16 `vitest.md` 的文件名；`plugins: [react()]`，`resolve: { tsconfigPaths: true }`——用 Vite 原生能力解析 `@/` 别名，不要引入插件；`environment: "jsdom"`，`setupFiles: ["./test/setup.ts"]`，`exclude` 含 `node_modules/** .next/** out/** .superpowers/** coverage/**`）；`test/setup.ts` 仅 `import "@testing-library/jest-dom/vitest";`
- [ ] **Step 4: 加 scripts 并运行**

Run: `npm.cmd test`
Expected: 1 个测试通过。
- [ ] **Step 5: Commit** — `chore: set up vitest with react testing library`

### Task 3: 设计令牌、深色模式与对比度守护

**Files:**
- Modify: `app/globals.css`（整体重写）, `app/page.tsx`（替换为最小占位页）, `eslint.config.mjs`
- Delete: `public/next.svg`、`public/vercel.svg`、`public/globe.svg`、`public/file.svg`、`public/window.svg`
- Test: `lib/test_contrast.test.ts`, `lib/contrast.ts`

**Interfaces:**
- Produces: `lib/contrast.ts` — `parseHex(value: string): Rgb`、`parseRgba(value: string): Rgba`、`blend(fg: Rgba, bg: Rgb): Rgb`、`luminance(rgb: Rgb): number`、`contrastRatio(a: Rgb, b: Rgb): number`、`parseTokens(css: string, selector: ":root" | ".dark"): Record<string, Rgb>`（解析 `--name: #hex | rgba(...)`，rgba 先与该主题的 `--background` 混合）。
- 令牌名（两套主题都要有）：`--background --surface --foreground --foreground-secondary --foreground-muted --border --accent --accent-soft --success --success-soft`；色值严格按 spec §6.1。
- Tailwind：`@custom-variant dark (&:where(.dark, .dark *));`，`@theme inline` 暴露 `--color-background … --color-success-soft`、`--font-sans`、`--font-heading`、`--font-mono`（字体变量在 Task 13 接入，此处先定义回退栈）。
- 全站类名约定（spec §6.1 的字号 / 间距 / 圆角，后续任务直接复用）：H1 `text-[2rem] md:text-5xl font-heading font-extrabold tracking-tight`；H2 `text-2xl md:text-[28px] font-heading font-extrabold`；正文 `text-base`；辅助 `text-sm`；等宽标签 `font-mono text-xs uppercase tracking-widest`；卡片与按钮 `rounded-lg`；分区内边距 `py-16 md:py-24`；容器 `max-w-[1120px] mx-auto px-6 md:px-8`。
- `@utility focus-ring`：统一键盘焦点样式（2px `accent` 轮廓 + 2px 偏移，仅 `:focus-visible`），所有可交互元素必须加；全局 `@media (prefers-reduced-motion: reduce)` 下关闭过渡与动画。

- [ ] **Step 1: 写失败测试 `lib/test_contrast.test.ts`**（`// @vitest-environment node`，用 `fs` 读 `app/globals.css`）

```ts
const PAIRS = [["--foreground","--background"],["--foreground","--surface"],["--foreground-secondary","--background"],["--foreground-muted","--surface"],["--accent","--background"],["--accent","--surface"],["--success","--success-soft"],["--accent","--accent-soft"]];
test.each([":root", ".dark"])("%s 文字对比度 ≥ 4.5", (selector) => { /* 每对 contrastRatio ≥ 4.5 */ });
test("blend 将半透明色合成到背景上", () => { /* rgba(96,165,250,0.12) over #09090b 的结果介于两者之间 */ });
```
- [ ] **Step 2: 运行确认失败** — `npm.cmd test lib/test_contrast` → FAIL（`lib/contrast` 不存在）
- [ ] **Step 3: 实现 `lib/contrast.ts` 与 `globals.css` 令牌**；`app/page.tsx` 改为只渲染 `<main id="main"><h1>重构中</h1></main>`；eslint 关闭 `@next/next/no-img-element`（静态导出不优化图片，用 `<img>`，加中文注释说明原因）
- [ ] **Step 4: 运行确认通过**；`npm.cmd run build` 仍成功
- [ ] **Step 5: Commit** — `feat: design tokens with dark mode and contrast guard`

### Task 4: 静态导出 + MDX 管线（含 Shiki 冒烟验证）

**Files:**
- Modify: `next.config.ts`
- Create: `mdx-components.tsx`（根级，必需）, `app/smoke/page.mdx`（临时，验证后删除）

**Interfaces:**
- `next.config.ts`：`output: "export"`、`images: { unoptimized: true }`、保留脚手架的 `turbopack.rules["*.css"]`、移除 `cacheComponents` 与 `partialPrefetching`、`export default withMDX(nextConfig)`。
- MDX 插件（Turbopack 下必须用字符串）：`remarkPlugins: ["remark-gfm", "remark-frontmatter"]`（后者只负责识别 frontmatter 并把它排除在渲染结果之外；frontmatter 数据由加载器用 gray-matter 解析），`rehypePlugins: ["rehype-slug", ["@shikijs/rehype", { themes: { light: "github-light", dark: "github-dark" }, defaultColor: false }]]`。

- [ ] **Step 1: 安装内容依赖**

Run: `npm.cmd install @next/mdx@16.4.5 @mdx-js/loader@3.1.1 @mdx-js/react@3.1.1 gray-matter@4.0.3 remark-gfm@4.0.1 remark-frontmatter rehype-slug@6.0.0 @shikijs/rehype@4.6.0 unified@11.0.5 remark-parse@11.0.0 remark-mdx@3.1.1 github-slugger@2.0.0`，再 `npm.cmd install -D @types/mdx@2.0.14`（类型包放 devDependencies）
- [ ] **Step 2: 改写 `next.config.ts`；创建 `mdx-components.tsx`**（暂时 `export function useMDXComponents() { return {}; }`）
- [ ] **Step 3: 冒烟验证**：把一个含 ```` ```ts ```` 代码块、表格、`## 标题` 的临时 MDX 放进 `app/smoke/page.mdx`（需临时把 `pageExtensions` 加上 `"mdx"`，验证后还原）

Run: `npm.cmd run build`
Expected: `out/smoke.html` 存在；其中代码块带 `class="shiki"` 与 `--shiki-light` / `--shiki-dark` 变量；标题带 `id`；表格正常；文件开头的 YAML frontmatter 的键与值不出现在 HTML 中。
- [ ] **Step 4: 删除临时文件并还原 `pageExtensions`**；再跑一次 `npm.cmd run build`，确认 `out/index.html` 存在
- [ ] **Step 5: 若 Step 3 中 Shiki 在 Turbopack 下失败**（模块解析 / wasm 报错）：从配置中移除 `@shikijs/rehype`，在 Task 20 改用 `next-mdx-remote/rsc` 的 `compileMDX`（插件以函数传入），并把该决定记入测试报告。
- [ ] **Step 6: Commit** — `build: static export with mdx pipeline`

---

## 阶段 2 · 内容模型

### Task 5: 类型与站点配置文件（示例数据）

**Files:**
- Create: `content/types.ts`, `content/site.ts`, `content/profile.ts`, `content/skills.ts`, `content/experience.ts`, `content/education.ts`, `content/projects.ts`, `content/hobbies.ts`, `lib/home-sections.ts`, `public/resume.pdf`, `public/images/avatar.svg`
- Test: `content/test_site_config.test.ts`

**Interfaces:**
- `content/types.ts` 导出：`NavLink { label; href }`、`SiteConfig { title; description; url; locale; nav: NavLink[]; guidesHeading; guidesIntro; hobbiesHeading; hobbiesIntro; contactHeading }`、`SocialLink { label; href }`、`Stat { value; label }`、`Profile { name; avatar?; title; headline; summary; about: string[]; stats: Stat[]; email; resumeUrl; socials: SocialLink[] }`、`SkillGroup { name; items: string[] }`、`Experience { company; role; period; bullets: string[]; link? }`、`Education { school; degree; period; details? }`、`ProjectLink { label; href }`、`Project { name; description; tech: string[]; links: ProjectLink[]; featured?; cover? }`、`Hobby { name; emoji?; cover?; description; guideTag? }`、`GuideCategory { slug; name }`、`GuideType = "tutorial" | "resource"`、`Download { label; href; size?; external? }`、`GuideFrontmatter`、`GuideHeading { depth: 2 | 3; text; id }`、`GuideMeta { slug; title; type; category; categoryName; tags; date; updated?; summary; cover?; readingMinutes: number; downloadSize?: string }`、`GuideRecord extends GuideMeta { fileName; body; headings: GuideHeading[]; resources?; downloads?; related?; license?; relatedGuides: GuideMeta[] }`（`GuideFrontmatter` 字段与 spec §6.4 完全一致）。
- 每个配置文件默认导出对应对象：`site`、`profile`、`skillGroups`、`experiences`、`educations`、`projects`、`hobbies`。
- `lib/home-sections.ts`：`export const HOME_SECTION_IDS = ["about","skills","experience","projects","guides","hobbies","contact"] as const; export type HomeSectionId = typeof HOME_SECTION_IDS[number];`
- 示例人物用"林川"，每个内容文件顶部注释：`⚠️ 示例数据，请替换为你的真实资料`。`site.url` 暂为 `https://example.com`（部署时替换）。

- [ ] **Step 1: 写失败测试 `content/test_site_config.test.ts`**（node 环境）：
  - `test_nav_anchors_reference_known_sections`：`site.nav` 中以 `#` 开头的 href 去掉 `#` 后必须 ∈ `HOME_SECTION_IDS`
  - `test_resume_file_exists`：`profile.resumeUrl` 以 `/` 开头且 `public/` 下文件存在、大小 > 0
  - `test_social_links_are_absolute_urls`：每个 `href` 匹配 `/^https?:\/\//`
- [ ] **Step 2: 确认失败** — `npm.cmd test content`
- [ ] **Step 3: 实现**；`public/resume.pdf` 用下列最小合法 PDF（占位，LF 换行，无 BOM）：

```
%PDF-1.4
1 0 obj
<</Type/Catalog/Pages 2 0 R>>
endobj
2 0 obj
<</Type/Pages/Kids[3 0 R]/Count 1>>
endobj
3 0 obj
<</Type/Page/Parent 2 0 R/MediaBox[0 0 595 842]/Contents 4 0 R/Resources<</Font<</F1 5 0 R>>>>>>
endobj
4 0 obj
<</Length 49>>stream
BT /F1 20 Tf 72 770 Td (Placeholder resume) Tj ET
endstream
endobj
5 0 obj
<</Type/Font/Subtype/Type1/BaseFont/Helvetica>>
endobj
xref
0 6
0000000000 65535 f 
0000000009 00000 n 
0000000054 00000 n 
0000000105 00000 n 
0000000217 00000 n 
0000000313 00000 n 
trailer
<</Root 1 0 R/Size 6>>
startxref
376
%%EOF
```
- [ ] **Step 4: 确认通过；`npm.cmd run build` 成功**
- [ ] **Step 5: Commit** — `feat: typed content model and site config`

### Task 6: 攻略 frontmatter 校验器

**Files:**
- Create: `lib/guides/validate.ts`
- Test: `lib/guides/test_validate.test.ts`（node 环境）

**Interfaces:**
- `export interface GuideValidationContext { fileName: string; categorySlugs: ReadonlySet<string>; publicFileExists: (publicPath: string) => boolean }`
- `export function validateGuideFrontmatter(input: unknown, ctx: GuideValidationContext): string[]` — 返回错误信息数组，合法则 `[]`；每条形如 `build-homepage.mdx: 缺少必填字段 "title"`（中文）。
- `export function validateGuideSet(guides: GuideFrontmatter[], fileNames: string[]): string[]` — 跨文件规则（slug 唯一；`related` 的 slug 必须存在；`related` 不能指向自己）。`fileNames` 与 `guides` 同下标对应，用于错误信息；不需要 `publicFileExists`，所以没有上下文参数。
- `export class ContentValidationError extends Error { readonly errors: readonly string[] }`
- 规则：必填 `title/type/category/tags/date/summary`；`type ∈ {tutorial, resource}`；日期匹配 `^\d{4}-\d{2}-\d{2}$` 且是真实日期；`category` 必须精确命中 `categorySlugs`；`cover` 与 `Download.href` 以 `/` 开头时文件必须存在于 `public/`；`type === "resource"` 必须至少有 1 个 `downloads`；`external` 与 `size` 为可选。

- [ ] **Step 1: 写失败测试**（用内联对象 + `fileName: "g.mdx"`、`categorySlugs: new Set(["tech"])`、`publicFileExists: (p) => p === "/downloads/ok.zip"`）：`test_valid_frontmatter_returns_no_errors`、`test_missing_title_is_rejected`、`test_invalid_type_is_rejected`、`test_invalid_date_is_rejected`（`2026-02-30`）、`test_category_with_whitespace_is_rejected`、`test_missing_local_download_file_is_rejected`、`test_resource_without_downloads_is_rejected`、`test_duplicate_slugs_are_rejected`、`test_related_to_unknown_or_self_slug_is_rejected`
- [ ] **Step 2: 确认失败** — `npm.cmd test lib/guides/test_validate`
- [ ] **Step 3: 实现**（每个规则一个小函数，`validateGuideFrontmatter` 只负责汇总）
- [ ] **Step 4: 确认通过**
- [ ] **Step 5: Commit** — `feat: guide frontmatter validator`

### Task 7: 阅读时长、标题提取与攻略加载器

**Files:**
- Create: `lib/guides/reading-time.ts`, `lib/guides/headings.ts`, `lib/guides/loader.ts`, `content/guides/categories.ts`
- Modify: `package.json`、`package-lock.json`（新增直接依赖 `js-yaml`，安装命令 `npm.cmd install js-yaml`）
- Test: `lib/guides/test_reading-time.test.ts`, `lib/guides/test_headings.test.ts`, `lib/guides/test_loader.test.ts`

**Interfaces:**
- `estimateReadingMinutes(markdown: string): number` — CJK 字符数 ÷ 300 + 英文单词数 ÷ 200，向上取整，最小 1。
- `extractHeadings(markdown: string): Promise<GuideHeading[]>` — 用 `unified().use(remarkParse).use(remarkMdx)` 解析 mdast，取深度 2/3；`id` 用 `github-slugger`（与 `rehype-slug` 一致，重名标题得到 `-1` 后缀）。
- `content/guides/categories.ts`：`export const guideCategories: GuideCategory[] = [{ slug: "tech", name: "技术" }, { slug: "study", name: "学习" }, { slug: "life", name: "生活" }]`。
- `export interface LoadGuidesOptions { includeDrafts?: boolean; guidesDir?: string; publicDir?: string }`（默认 `includeDrafts = process.env.NODE_ENV === "development"`，目录默认 `content/guides`、`public`）
- `export async function loadAllGuides(options?: LoadGuidesOptions): Promise<GuideRecord[]>` — 读取 `*.mdx` → `gray-matter` 解析（**必须**通过 `engines.yaml` 让它使用 js-yaml 的 `CORE_SCHEMA`，使 `date` / `updated` 保持为字符串——默认 schema 会把 `2026-02-30` 悄悄解析成 3 月 2 日，校验器就抓不到无效日期；校验器会拒绝 `Date` 对象）→ slug 派生（`frontmatter.slug ?? 文件名`）→ 单文件校验 → 集合校验 `validateGuideSet(guides, fileNames)` → 任一错误则 `throw new ContentValidationError(errors)` → 计算 headings / readingMinutes / relatedGuides → 过滤草稿 → 按 `date` 倒序（同日按 slug 升序）。
- `export async function getGuideBySlug(slug: string, options?: LoadGuidesOptions): Promise<GuideRecord | undefined>`
- `export function getAdjacentGuides(slug: string, all: GuideMeta[]): { prev: GuideMeta | null; next: GuideMeta | null }` — 在倒序列表中 `prev` = 紧邻其前（更新的一篇），`next` = 紧邻其后（更旧的一篇）。
- `export function toGuideMeta(record: GuideRecord): GuideMeta`
- `downloadSize`：资源类攻略由加载器根据 `downloads[].size` 去重后用 ` / ` 连接生成（没有任何 size 则不设）；教程不设。

- [ ] **Step 1: 写失败测试**：
  - reading-time：`test_reading_time_counts_cjk_characters`（900 个"中" → 3）、`test_english_words_count`（600 个单词 → 3）、`test_minimum_is_one`
  - headings：`test_extracts_h2_and_h3_with_slugs`、`test_duplicate_headings_get_suffix`、`test_ignores_h1_and_code_blocks`（代码块里的 `## x` 不算）
  - loader：`test_loads_all_guides_sorted_by_date_desc`、`test_drafts_excluded_by_default_and_included_on_demand`、`test_resource_meta_carries_download_size`、`test_invalid_content_throws_with_all_errors`（用临时目录 + `vi.mock("fs")` 或真实临时文件，在 `afterEach` 清理）、`test_adjacent_guides_edges`（首篇 `prev` 为 `null`，末篇 `next` 为 `null`）
- [ ] **Step 2: 确认失败**
- [ ] **Step 3: 实现**（加载器拆成 `readGuideFile`、`enrichGuide`、`sortGuides` 等小函数）
- [ ] **Step 4: 确认通过**（此时 `content/guides/` 只有 `categories.ts`，加载器测试需自备 fixture 目录）
- [ ] **Step 5: Commit** — `feat: guide loader with reading time and headings`

### Task 8: 示例攻略与资源文件

**Files:**
- Create: `content/guides/build-homepage-with-nextjs.mdx`（教程）、`content/guides/python-env-survival.mdx`（教程）、`content/guides/hand-drip-coffee-basics.mdx`（教程，生活类）、`content/guides/cmake-project-template.mdx`（资源）、`content/guides/draft-example.mdx`（草稿）、`public/downloads/cmake-template.zip`、`public/downloads/cmake-template/README.md`、`public/images/guides/cover-homepage.svg`、`public/images/guides/cover-python.svg`
- Test: `content/test_guides_integrity.test.ts`

**Interfaces:**
- 教程 `build-homepage-with-nextjs.mdx`：`type: tutorial`、`category: tech`、`tags: [Next.js, Tailwind]`、`date: 2026-11-20`、`cover: /images/guides/cover-homepage.svg`、`resources: [{ label: "项目模板.zip", href: "/downloads/cmake-template.zip", size: "2 KB" }]`、`related: [cmake-project-template]`；正文含二级/三级标题、表格、代码块、一张图片。
- 资源 `cmake-project-template.mdx`：`type: resource`、`category: tech`、`license: MIT`、`downloads` 含本地 zip 与 `external: true` 的 `https://github.com/` 链接、`related: [build-homepage-with-nextjs]`。
- 教程 `hand-drip-coffee-basics.mdx`：`type: tutorial`、`category: life`、`tags: [咖啡]`、`date: 2026-09-05`；正文可较短（三个二级标题 + 一个列表）。其标签与 `hobbies.ts` 中"手冲咖啡"的 `guideTag` 一致，用来验证爱好页 → 攻略列表的联动不是空状态。同时把 `hobbies.ts` 中"摄影"一项的 `guideTag` 去掉（保留 `emoji`），保证示例站点上每个 `guideTag` 都至少对应一篇已发布的攻略。
- `draft-example.mdx`：`draft: true`。

- [ ] **Step 1: 写失败测试 `content/test_guides_integrity.test.ts`**：`test_all_guides_pass_validation`（`loadAllGuides({ includeDrafts: true })` 不抛错且返回 5 篇）、`test_each_guide_has_body_and_headings`、`test_tutorial_has_resources_and_resource_has_downloads`、`test_local_download_files_exist_in_public`
- [ ] **Step 2: 确认失败** — `npm.cmd test content`
- [ ] **Step 3: 创建 MDX 与图片**；生成 zip：`Compress-Archive -Path public/downloads/cmake-template/README.md -DestinationPath public/downloads/cmake-template.zip`
- [ ] **Step 4: 确认通过；`npm.cmd run build` 成功**
- [ ] **Step 5: Commit** — `content: sample guides, categories and placeholder resources`

### Task 9: 筛选纯函数

**Files:**
- Create: `lib/guides/filter.ts`
- Test: `lib/guides/test_filter.test.ts`

**Interfaces:**
- `export type GuideTypeFilter = GuideType | "all"`
- `export interface FilterCriteria { type: GuideTypeFilter; category: string; tag: string }`（空串 = 不限）
- `export const EMPTY_FILTER: FilterCriteria`
- `export function parseFilterCriteria(search: string): FilterCriteria`（非法值回落；`type` 只接受 `tutorial`/`resource`；`category`/`tag` 去首尾空白）
- `export function buildFilterQuery(criteria: FilterCriteria): string`（空条件返回 `""`；否则 `?type=…&category=…&tag=…` 省略空值）
- `export function filterGuides<T extends Pick<GuideMeta, "type" | "category" | "tags">>(guides: T[], criteria: FilterCriteria): T[]`

- [ ] **Step 1: 写失败测试**：`test_empty_filter_returns_all`、`test_filters_by_type`、`test_filters_by_category_and_tag_combined`、`test_parseFilterCriteria_falls_back_on_invalid_values`（`?type=weird&category=../../etc` → `{ type: "all", category: "../../etc", tag: "" }`，再断言 `filterGuides` 对不存在的分类返回 `[]` 而不抛错）、`test_buildFilterQuery_round_trips`
- [ ] **Step 2: 确认失败**
- [ ] **Step 3: 实现**
- [ ] **Step 4: 确认通过**
- [ ] **Step 5: Commit** — `feat: guide filter pure functions`

---

## 阶段 3 · 设计系统

### Task 10: 基础 UI 组件

**Files:**
- Create: `components/ui/Container.tsx`, `components/ui/SectionHeader.tsx`, `components/ui/Button.tsx`, `components/ui/Tag.tsx`, `components/ui/Badge.tsx`, `components/ui/Card.tsx`, `lib/guides/labels.ts`, `lib/links.ts`
- Test: `components/ui/test_ui.test.tsx`

**Interfaces:**
- `Container({ className?: string; children: ReactNode })` — `max-w-[1120px] mx-auto px-6 md:px-8`。
- `SectionHeader({ label: string; title: string; titleId: string; action?: { href: string; label: string } })` — 等宽大写 `label` + `<h2 id={titleId}>` + 可选 `action` 链接。
- `Button({ variant?: "primary" | "secondary"; href: string; external?: boolean; children: ReactNode; className?: string })` — 内部路径用 `next/link`，外部/`external` 用 `<a target="_blank" rel="noopener noreferrer">`。
- `Tag({ children })`、`Card({ children; className? })`、`Badge({ type: GuideType })`（文字取 `GUIDE_TYPE_LABEL`）。
- `lib/guides/labels.ts`：`export const GUIDE_TYPE_LABEL: Record<GuideType, string> = { tutorial: "教程", resource: "资源" }`
- `lib/links.ts`：`export function isExternalHref(href: string): boolean`（`http(s)://`、`//`、`mailto:` 为真）

- [ ] **Step 1: 写失败测试**：`test_button_renders_internal_link`（`href="/guides"` → `role=link`，无 `target`）、`test_button_renders_external_link_with_rel`、`test_badge_labels_by_type`、`test_section_header_links_action`、`test_isExternalHref`
- [ ] **Step 2: 确认失败**
- [ ] **Step 3: 实现**
- [ ] **Step 4: 确认通过**
- [ ] **Step 5: Commit** — `feat: ui primitives`

---

## 阶段 4 · 首页

### Task 11: 主题切换与防闪烁脚本

**Files:**
- Create: `lib/theme.ts`, `components/layout/ThemeToggle.tsx`（client）
- Modify: `app/globals.css`（仅两处：`:root` 加 `color-scheme: light`，`.dark` 加 `color-scheme: dark`——让滚动条与表单控件在深色模式下跟着变暗；不要改动其它内容）
- Test: `lib/test_theme.test.ts`, `components/layout/test_theme-toggle.test.tsx`

**Interfaces:**
- `export type ThemePreference = "light" | "dark" | "system"`、`export type ResolvedTheme = "light" | "dark"`
- `export const THEME_STORAGE_KEY = "theme"`
- `export function resolveTheme(preference: ThemePreference | null, systemPrefersDark: boolean): ResolvedTheme`
- `export function readThemePreference(storage: Pick<Storage, "getItem"> | null): ThemePreference`（非法值回落 `system`）
- `export function saveThemePreference(storage: Pick<Storage, "setItem"> | null, preference: ThemePreference): void`
- `export function applyTheme(theme: ResolvedTheme): void`（切换 `<html>` 的 `dark` 类）
- `export const themeInitScript: string`（IIFE：读 localStorage → `matchMedia("(prefers-color-scheme: dark)")` → 加类；放在 `<body>` 第一个元素，首屏前执行）

- [ ] **Step 1: 写失败测试**：`test_resolveTheme_follows_system_only_for_system`、`test_readThemePreference_falls_back_to_system`、`test_toggle_renders_three_options_with_aria_pressed`、`test_toggle_click_updates_html_class_and_storage`
- [ ] **Step 2: 确认失败**
- [ ] **Step 3: 实现**（`ThemeToggle` 三个按钮，`aria-pressed` 标识当前项；`system` 时监听 `matchMedia` 变化并在卸载时移除监听）
- [ ] **Step 4: 确认通过**
- [ ] **Step 5: Commit** — `feat: theme toggle with no-flash init script`

### Task 12: 页头、移动端菜单、页脚

**Files:**
- Create: `components/layout/Header.tsx`（server）, `components/layout/MobileMenu.tsx`（client）, `components/layout/Footer.tsx`
- Test: `components/layout/test_header.test.tsx`

**Interfaces:**
- `Header({ site: SiteConfig; profile: Profile })` — 吸顶；`<nav aria-label="主导航">`；含 `MobileMenu` 与 `ThemeToggle`。导航中以 `#` 开头的链接必须渲染为 `/${href}`（如 `/#about`），保证从任何页面点击都能回到首页对应板块；路径链接原样输出（如 `/guides`）。
- `MobileMenu({ links: NavLink[]; resumeHref: string; resumeLabel: string })` — 按钮 `aria-expanded` / `aria-controls="mobile-nav"`；Esc 关闭并把焦点还给按钮；菜单内链接被点击后关闭。
- `Footer({ siteName: string })` — `© ${new Date().getFullYear()} {siteName}`（构建期生成）+ 返回顶部链接。

- [ ] **Step 1: 写失败测试**：`test_header_renders_nav_links_and_resume_button`（断言"关于"的 `href` 为 `/#about`、"攻略"为 `/guides`）、`test_mobile_menu_toggles_open`（`aria-expanded` false → true）、`test_mobile_menu_closes_on_escape_and_restores_focus`、`test_footer_shows_year_and_site_name`
- [ ] **Step 2: 确认失败**
- [ ] **Step 3: 实现**
- [ ] **Step 4: 确认通过**
- [ ] **Step 5: Commit** — `feat: header, mobile menu and footer`

### Task 13: 根布局、字体与元数据

**Files:**
- Modify: `app/layout.tsx`, `app/globals.css`（新增 `.skip-link` 样式；不要改动已有令牌）

**Interfaces:**
- 字体变量：`--font-inter`（Inter，`subsets: ["latin"]`，`display: "swap"`）、`--font-archivo`（Archivo，同上）；`globals.css` 的 `--font-sans: var(--font-inter), "PingFang SC", "Microsoft YaHei", "Noto Sans CJK SC", system-ui, sans-serif`、`--font-heading: var(--font-archivo), …同上`、`--font-mono: ui-monospace, "Cascadia Code", Consolas, monospace`。
- `<html lang="zh-CN" suppressHydrationWarning>`（内联脚本会改 class，避免水合告警）；`<body>` 子元素顺序：① `<script dangerouslySetInnerHTML={{ __html: themeInitScript }} />` ② 跳转链接 `<a href="#main" className="skip-link">跳到正文</a>` ③ `<Header site={site} profile={profile} />` ④ `<div className="flex-1">{children}</div>` ⑤ `<Footer siteName={profile.name} />`。页头页脚在根布局渲染，全站（含 404）共用；`<main id="main">` 由各页面提供。
- `export const metadata: Metadata`：`metadataBase: new URL(site.url)`、`title: { default: site.title, template: "%s · " + site.title }`、`description`、`openGraph`（type website）、`alternates.canonical: "/"`。
- 子页面标题只写页面名（如 `title: site.guidesHeading`），由根布局的 `title.template` 统一追加站点名；页面里不要手动拼接。
- `.skip-link`：默认移出视口（如 `position: absolute; left: -9999px`），获得键盘焦点（`.skip-link:focus`）时回到左上角可见；全局只此一处定义。

- [ ] **Step 1: 重写 `app/layout.tsx`；在 `app/globals.css` 追加 `.skip-link` 样式**
- [ ] **Step 2: 验证**：`npm.cmd test`、`npm.cmd run build` 成功；`out/index.html` 的 `<html>` 有 `lang="zh-CN"`，`<body>` 开头是内联脚本，其后依次是 `.skip-link` 与页头；`<head>` 里有含 `--font-inter` 的 `<style>`；`<title>` 等于 `site.title`
- [ ] **Step 3: Commit** — `feat: root layout with fonts, theme script and metadata`

### Task 14: 首页板块一 —— Hero、About、Skills

**Files:**
- Create: `components/home/Hero.tsx`, `components/home/About.tsx`, `components/home/Skills.tsx`
- Test: `components/home/test_hero-about-skills.test.tsx`

**Interfaces:**
- `Hero({ profile: Profile })` — 眉标 = `profile.title`（等宽、`text-accent`）；唯一 `<h1>` = `profile.headline`（它用 `\n` 分成 2–3 行，按换行拆分后用 `<br>` 渲染）；导语；`Button` 下载简历（primary）+ 看看我的攻略（secondary，`/guides`）；`profile.avatar` 为空串或 undefined 时不渲染 `<img>`。
- `About({ profile: Profile })` — `SectionHeader id 通过 titleId="about-title"`、`id="about"`；段落；`stats` 非空才渲染数据行。
- `Skills({ groups: SkillGroup[] })` — `id="skills"`；每组一个组名 + `Tag` 列表。

- [ ] **Step 1: 写失败测试**：`test_hero_renders_title_headline_and_buttons`、`test_hero_omits_avatar_when_empty`（分别传 `undefined` 与 `""`）、`test_about_renders_stats_only_when_present`、`test_skills_renders_groups_and_tags`
- [ ] **Step 2: 确认失败**
- [ ] **Step 3: 实现**
- [ ] **Step 4: 确认通过**
- [ ] **Step 5: Commit** — `feat: hero, about and skills sections`

### Task 15: 首页板块二 —— Experience、Projects

**Files:**
- Create: `components/home/Experience.tsx`, `components/home/Projects.tsx`, `lib/projects.ts`
- Test: `components/home/test_experience-projects.test.tsx`, `lib/test_projects.test.ts`

**Interfaces:**
- `Experience({ items: Experience[]; education: Education[] })` — `id="experience"`；竖向时间线（职位、公司、起止、要点）；其后"教育经历"子列表。
- `selectProjects(items: Project[], limit: number): Project[]` — `featured` 优先，其余保持原顺序，截断到 `limit`。
- `Projects({ items: Project[]; limit?: number })` — `id="projects"`；`Card` 网格（名称、说明、`Tag` 技术、链接）。

- [ ] **Step 1: 写失败测试**：`test_selectProjects_prioritizes_featured_and_limits`、`test_experience_renders_timeline_and_education`、`test_projects_render_cards_with_links`
- [ ] **Step 2: 确认失败**
- [ ] **Step 3: 实现**
- [ ] **Step 4: 确认通过**
- [ ] **Step 5: Commit** — `feat: experience and projects sections`

### Task 16: 首页板块三 —— LatestGuides、HobbyTeaser、Contact

**Files:**
- Create: `lib/format-date.ts`, `components/guides/GuideCard.tsx`, `components/home/LatestGuides.tsx`, `components/home/HobbyTeaser.tsx`, `components/home/Contact.tsx`
- Test: `lib/test_format-date.test.ts`, `components/guides/test_guide-card.test.tsx`, `components/home/test_latest-hobby-contact.test.tsx`

**Interfaces:**
- `formatDateZh(iso: string): string` — `2026-11-20` → `2026 年 11 月 20 日`。
- `GuideCard({ guide: GuideMeta })` — `Badge`、分类名、标题（链接到 `/guides/${slug}`）、摘要、元信息：日期；教程显示 `readingMinutes` 分钟，资源显示 `downloadSize`（有则显示）；有 `cover` 渲染 `<img>`（`alt` = 标题，显式宽高）。
- `LatestGuides({ guides: GuideMeta[] })` — `id="guides"`；`SectionHeader` 带 action"查看全部"→ `/guides`；最多 3 张 `GuideCard`。
- `HobbyTeaser({ hobbies: Hobby[] })` — `id="hobbies"`；最多 4 张卡片；action → `/hobbies`。
- `Contact({ site: SiteConfig; profile: Profile })` — `id="contact"`；邮箱 `Button`（`mailto:`）+ 社交链接。

- [ ] **Step 1: 写失败测试**：`test_formatDateZh`、`test_guide_card_shows_type_badge_and_reading_time`、`test_latest_guides_shows_at_most_three_and_link_to_all`、`test_hobby_teaser_limits_to_four`、`test_contact_renders_email_and_socials`
- [ ] **Step 2: 确认失败**
- [ ] **Step 3: 实现**
- [ ] **Step 4: 确认通过**
- [ ] **Step 5: Commit** — `feat: latest guides, hobby teaser and contact sections`

### Task 17: 首页组装

**Files:**
- Modify: `app/page.tsx`
- Create: `lib/seo.ts`, `lib/test_seo.test.ts`

**Interfaces:**
- `personJsonLd(site: SiteConfig, profile: Profile): Record<string, unknown>`（`@type: "Person"`，含 `name/url/email/sameAs`）。
- `app/page.tsx`（async server）：`const guides = await loadAllGuides()` → 依次渲染 `Hero / About / Skills / Experience / Projects / LatestGuides(guides.slice(0,3)) / HobbyTeaser / Contact`，外层 `<main id="main">`；页面底部 `<script type="application/ld+json">`。

- [ ] **Step 1: 写失败测试 `lib/test_seo.test.ts`** 新增 `test_personJsonLd_contains_identity_fields`
- [ ] **Step 2: 确认失败 → 实现 `personJsonLd` → 确认通过**
- [ ] **Step 3: 组装 `app/page.tsx`**
- [ ] **Step 4: 验证**：`npm.cmd test`、`npm.cmd run build`；`out/index.html` 含 `id="about"…"id="contact"` 七个锚点、唯一 `<h1>`、`application/ld+json`
- [ ] **Step 5: 手工检查**：`npm.cmd run dev` 后在 360 / 768 / 1280 三档宽度查看首页，切换深浅色
- [ ] **Step 6: Commit** — `feat: assemble home page with person json-ld`

---

## 阶段 5 · 攻略

### Task 18: MDX 正文排版组件

**Files:**
- Create: `components/mdx/index.tsx`, Modify: `mdx-components.tsx`, `app/globals.css`（只追加 Shiki 双主题 CSS；不要改动已有令牌与 `.skip-link`）
- Test: `components/mdx/test_mdx.test.tsx`

**Interfaces:**
- `components/mdx/index.tsx`：`export function createMdxComponents(): MDXComponents` — 映射 `h2/h3`（带锚点链接）、`p`、`a`（外链加 ↗ 与 `rel`）、`ul/ol`、`blockquote`、`table/th/td`、`hr`、`img`（`alt` 作为图注 `<figcaption>`）、`pre`、`code`（行内代码样式；代码块内由 Shiki 输出）。样式全部用语义类名与 Tailwind typography 类。
- 根级 `mdx-components.tsx`：`export function useMDXComponents() { return createMdxComponents(); }`。
- Shiki 双主题：根据 Task 4 冒烟时观察到的变量名（`--shiki-light` / `--shiki-dark` 及背景变量）写 CSS：默认取 light，`.dark` 下取 dark。

- [ ] **Step 1: 写失败测试**：`test_mdx_link_marks_external`（`<a href="https://x.dev">` 得到 `target=_blank` 与 `rel`）、`test_mdx_image_renders_caption`、`test_mdx_inline_code_has_class`
- [ ] **Step 2: 确认失败**
- [ ] **Step 3: 实现**
- [ ] **Step 4: 确认通过**
- [ ] **Step 5: Commit** — `feat: mdx typography components`

### Task 19: 攻略列表页与筛选

**Files:**
- Create: `components/guides/GuideFilters.tsx`, `components/guides/GuideExplorer.tsx`（client）, `components/guides/GuideEmptyState.tsx`, `app/guides/page.tsx`
- Test: `components/guides/test_guide-explorer.test.tsx`

**Interfaces:**
- `GuideFilters({ categories: GuideCategory[]; value: FilterCriteria; onChange: (next: FilterCriteria) => void })` — 类型 Tab（全部/教程/资源，`aria-pressed`）+ 分类胶囊；`value.tag` 非空时显示可移除的标签胶囊。
- `GuideExplorer({ guides: GuideMeta[]; categories: GuideCategory[] })` — 挂载后用 `parseFilterCriteria(window.location.search)` 初始化；`filterGuides` 过滤；变更时 `history.replaceState(null, "", buildFilterQuery(criteria) ? pathname + query : pathname)`；结果为空渲染 `GuideEmptyState({ onReset })`。
- `app/guides/page.tsx`：`export const metadata = { title: site.guidesHeading, alternates: { canonical: "/guides" } }`（站点名由根布局的 `title.template` 追加，不要手动拼接）；`<main id="main">` 内渲染页头 + `<GuideExplorer>`。

- [ ] **Step 1: 写失败测试**：`test_explorer_shows_all_guides_initially`、`test_explorer_filters_by_type_click`（点"资源"后只剩资源卡片）、`test_explorer_reads_initial_filter_from_url`（预置 `window.history.replaceState(null,"","/guides?type=resource")`）、`test_explorer_shows_empty_state_and_reset`、`test_explorer_syncs_url_on_change`
- [ ] **Step 2: 确认失败**
- [ ] **Step 3: 实现**
- [ ] **Step 4: 确认通过；`npm.cmd run build` 成功，`out/guides.html` 存在**
- [ ] **Step 5: Commit** — `feat: guides list page with client-side filters`

### Task 20: 攻略详情页

**Files:**
- Create: `components/guides/Breadcrumb.tsx`, `components/guides/GuideMetaLine.tsx`, `components/guides/DownloadBox.tsx`, `components/guides/RelatedGuides.tsx`, `components/guides/TableOfContents.tsx`, `components/guides/CopyLinkButton.tsx`（client）, `components/guides/PrevNext.tsx`, `app/guides/[slug]/page.tsx`
- Modify: `lib/seo.ts`
- Test: `components/guides/test_guide-detail-parts.test.tsx`, `lib/test_seo.test.ts`

**Interfaces:**
- `Breadcrumb({ items: { label: string; href?: string }[] })`、`GuideMetaLine({ guide: GuideMeta })`（日期、"更新于"、阅读时长、标签、协议）。
- `DownloadBox({ title: string; items: Download[] })` — `isExternalHref(href) || external` → `<a target="_blank" rel="noopener noreferrer">前往 ↗</a>`，否则 `download` 按钮。
- `RelatedGuides({ guides: GuideMeta[] })`、`TableOfContents({ headings: GuideHeading[] })`（桌面粘性侧栏；移动端 `<details>`）、`CopyLinkButton()`（`navigator.clipboard.writeText(location.href)`，成功后显示"已复制"）、`PrevNext({ prev; next })`。
- `articleJsonLd(site: SiteConfig, guide: GuideMeta, url: string): Record<string, unknown>`。
- 页面：外层 `<main id="main">`；`export const dynamicParams = false`；`export async function generateStaticParams()` 返回全部非草稿 slug；`generateMetadata({ params })`（`params: Promise<{ slug: string }>`）设置标题/描述/canonical；找不到 slug 时调用 `notFound()`；正文组件 `const { default: MDXContent } = await import(\`@/content/guides/${guide.fileName}\`)`，用 `createMdxComponents()` 渲染。页面顶部有"← 返回攻略列表"链接（指向 `/guides`），面包屑在其后；教程渲染 `<DownloadBox title="配套资源">`，资源渲染 `<DownloadBox title="下载">` + `<RelatedGuides>`；末尾 `<PrevNext>` 与 `<script type="application/ld+json">`。

- [ ] **Step 1: 写失败测试**：`test_download_box_marks_external_links`（href 是 `https://` 但未写 `external` 也按外链处理）、`test_download_box_local_file_has_download_attribute`、`test_meta_line_shows_updated_and_license`、`test_copy_button_copies_url_and_shows_feedback`（mock `navigator.clipboard`）、`test_prev_next_renders_both_directions`、`test_articleJsonLd_contains_headline_and_date`
- [ ] **Step 2: 确认失败**
- [ ] **Step 3: 实现**
- [ ] **Step 4: 验证**：`npm.cmd test`；`npm.cmd run build` 后 `out/guides/build-homepage-with-nextjs.html` 与 `out/guides/cmake-project-template.html` 存在，草稿页不存在；教程页含 `class="shiki"` 代码块与"配套资源"框；资源页含"下载"与"配套教程"框
- [ ] **Step 5: Commit** — `feat: guide detail page for tutorials and resources`

### Task 21: 爱好页与 404

**Files:**
- Create: `components/hobbies/HobbyCard.tsx`, `app/hobbies/page.tsx`, `app/not-found.tsx`
- Test: `components/hobbies/test_hobby-card.test.tsx`

**Interfaces:**
- `HobbyCard({ hobby: Hobby })` — emoji/封面、名称、描述；有 `guideTag` 时渲染链接 `/guides?tag=${encodeURIComponent(guideTag)}`，文字"相关攻略 →"。
- `app/hobbies/page.tsx`：`<main id="main">` 内页头取 `site.hobbiesHeading / hobbiesIntro`；网格渲染全部 `hobbies`；`export const metadata = { title: site.hobbiesHeading, alternates: { canonical: "/hobbies" } }`。
- `app/not-found.tsx`：`<main id="main">` 内 `<h1>页面不存在</h1>` + 返回首页链接（页头页脚由根布局提供）。

- [ ] **Step 1: 写失败测试**：`test_hobby_card_links_to_tagged_guides`、`test_hobby_card_without_tag_has_no_link`
- [ ] **Step 2: 确认失败**
- [ ] **Step 3: 实现**
- [ ] **Step 4: 验证**：`npm.cmd test`；`npm.cmd run build` 后 `out/hobbies.html`、`out/404.html` 存在
- [ ] **Step 5: Commit** — `feat: hobbies page and 404`

---

## 阶段 6 · 收尾

### Task 22: SEO —— sitemap、robots、各页元数据

**Files:**
- Create: `app/sitemap.ts`, `app/robots.ts`
- Modify: `app/guides/page.tsx`, `app/hobbies/page.tsx`（补 `alternates.canonical` 与 `openGraph`）
- Test: `lib/test_seo.test.ts` 新增用例

**Interfaces:**
- `lib/seo.ts` 新增：`export function buildSitemapEntries(site: SiteConfig, guides: GuideMeta[]): MetadataRoute.Sitemap`（静态路由 `/`、`/guides`、`/hobbies` + 每篇攻略；`lastModified` 取攻略日期）、`export function buildRobotsRules(site: SiteConfig): MetadataRoute.Robots`。
- `app/sitemap.ts` 默认导出 `async function sitemap()`：`buildSitemapEntries(site, (await loadAllGuides()).map(toGuideMeta))`；`app/robots.ts` 默认导出 `robots()`。

- [ ] **Step 1: 写失败测试**：`test_sitemap_contains_static_routes_and_guides`（含 `/`、`/guides`、`/hobbies` 与 `/guides/build-homepage-with-nextjs`）、`test_robots_points_to_sitemap`
- [ ] **Step 2: 确认失败**
- [ ] **Step 3: 实现**
- [ ] **Step 4: 验证**：`npm.cmd run build` 后 `out/sitemap.xml` 含全部 URL 且不含 `draft-example`，`out/robots.txt` 含 `Sitemap:` 行
- [ ] **Step 5: Commit** — `feat: sitemap, robots and page metadata`

### Task 23: 站内死链检查与 CI

**Files:**
- Create: `lib/internal-links.mjs`, `scripts/check-internal-links.mjs`, `.github/workflows/ci.yml`
- Modify: `package.json`（`"check:links": "node scripts/check-internal-links.mjs out"`）
- Test: `lib/test_internal_links.test.ts`（node 环境）

**Interfaces:**
- `isInternalUrl(url: string): boolean` — `/` 开头或相对路径；排除 `http(s)://`、`//`、`mailto:`、`tel:`、纯 `#…`。
- 解析前先剥离 `?query` 与 `#fragment`（如 `/guides?tag=%E6%91%84%E5%BD%B1` → `guides.html`）。
- `extractUrls(html: string): string[]` — 所有 `href` / `src` 属性值。
- `findBrokenLinks(pages: Array<{ file: string; html: string }>, io: { exists: (relPath: string) => boolean; readHtml: (relPath: string) => string | null }): BrokenLink[]`
  - `BrokenLink = { source: string; url: string; reason: "missing-file" | "missing-asset" | "missing-anchor" }`
  - 解析规则：以 `/` 开头 → 相对站点根；相对 → 相对当前页面目录；无扩展名依次尝试 `<path>.html`、`<path>/index.html`；`#fragment` 指向页面时检查目标 HTML 含 `id="fragment"`；非 HTML 目标（pdf/svg/zip）文件必须存在。
- CLI：遍历 `out/**/*.html`，输出 `✓ N 个页面，M 条站内链接全部有效` 或逐条列出后 `process.exit(1)`。
- CI（`.github/workflows/ci.yml`，on push / pull_request，`ubuntu-latest`，Node 22 + npm cache）：`npm ci` → `npm run lint` → `npm test` → `npm run build` → `npm run check:links`。

- [ ] **Step 1: 写失败测试**：`test_isInternalUrl`、`test_missing_image_src_is_reported`（`<img src="/images/guides/missing.svg">` → `missing-asset`）、`test_anchor_to_missing_id_is_reported`、`test_relative_and_directory_urls_resolve`（`../guides` 与 `/guides/` 都能解析到 `guides.html` 或 `guides/index.html`）、`test_query_string_is_stripped_before_resolving`、`test_external_and_mailto_are_ignored`、`test_clean_site_returns_empty`
- [ ] **Step 2: 确认失败**
- [ ] **Step 3: 实现**
- [ ] **Step 4: 验证**：`npm.cmd run build; npm.cmd run check:links` → 输出 ✓；临时把某篇 MDX 的图片改成不存在的路径，重新构建后检查以退出码 1 失败，然后还原
- [ ] **Step 5: Commit** — `feat: internal link checker and ci workflow`

### Task 24: 覆盖率阈值与全量验证

**Files:**
- Modify: `vitest.config.mts`（`coverage.thresholds = { lines: 80 }`）

- [ ] **Step 1: 加阈值，运行** `npm.cmd run test:coverage` — Expected: 全部通过且 `lines` ≥ 80%；不足则补测试（优先 `lib/` 与带分支的组件）
- [ ] **Step 2: 全量验证**：`npm.cmd run lint`、`npm.cmd test`、`npm.cmd run build`、`npm.cmd run check:links` 全绿
- [ ] **Step 3: 手工验收并记录到测试报告素材**：`npx.cmd serve out` 后用 Lighthouse（`CHROME_PATH` 可指向 Edge）跑首页与一篇攻略详情页，四项 ≥ 95；360 / 768 / 1280 三档；键盘 Tab 走查；深浅色
- [ ] **Step 4: Commit** — `test: enforce coverage threshold`

---

## 阶段 7 · 验收与交付

### Task 25: 测试报告

**Files:**
- Create: `docs/reports/2026-12-XX-test-report.md`

- [ ] **Step 1: 收集结果**：`npm.cmd run test:coverage` 的完整输出、`lint` / `build` / `check:links` 结果、Lighthouse 四项分数、三档响应式与键盘走查结论
- [ ] **Step 2: 撰写报告**，必含：对话上下文（目标、三次关键决策：方案三 / A+C 风格 / 评审后的决定）、测试环境、全部测试用例结果表（文件、用例名、结果）、覆盖率、手工验收结果、已知限制（示例数据待替换、`site.url` 待定、未部署）、Task 4 Step 5 的 Shiki 决定
- [ ] **Step 3: 向用户提交报告，询问是否需要补充测试用例**（用户规则要求）；**等待批准**
- [ ] **Step 4: Commit** — `docs: test report`

### Task 26: 使用说明书、最佳实践与 README

**Files:**
- Create: `docs/USER_GUIDE.md`, `docs/BEST_PRACTICES.md`; Modify: `README.md`

**前置：Task 25 的报告已获批准。**

- [ ] **Step 1: `docs/USER_GUIDE.md`**：本地运行（`npm.cmd install / dev / test / build`）；逐项替换示例资料的清单；如何新增一篇教程 / 一个资源（frontmatter 字段表、草稿、配套互链）；如何放下载文件（`public/downloads/` 与外链）；如何改配色与文案；如何部署（Vercel；GitHub Pages 仅 `用户名.github.io` 仓库）；`.superpowers/` 目录的用途与可删除性
- [ ] **Step 2: `docs/BEST_PRACTICES.md`**：内容与代码分离；校验先于上线（构建失败即修）；测试命名与覆盖率；小步提交；无障碍对比度守护；性能要点（静态导出、系统字体回退、少客户端 JS）
- [ ] **Step 3: 重写 `README.md`**（面向 HR / 面试官）：项目简介、技术栈、工程亮点、本地运行、目录结构、截图位
- [ ] **Step 4: Commit** — `docs: user guide, best practices and readme`

---

## 阶段 8 · 上线（需要用户账号，单独指导）

1. 用户替换全部示例资料与简历 PDF，设置 `site.url` 为最终域名。
2. `git switch main; git merge redesign`，打标签 `v1.0.0`。
3. 部署：Vercel 导入仓库（Framework Preset: Next.js，Build Command `npm run build`，Output Directory `out`）；或 GitHub Pages（仓库命名为 `用户名.github.io`）。
4. 上线后用公网地址重跑 Lighthouse 与 `check:links`。
