# 个人主页重制 · 设计文档

- 日期：2026-12-04
- 项目目录：`E:\MyProject\MyHomepage`
- 状态：待用户批准（已通过独立评审，见第 9 节）

## 1. 背景与意图（为什么做）

现有项目是 create-next-app 脚手架加一个未完成的"建设中"落地页（新粗野主义风格、全部占位文案、三个导航锚点指向不存在的区块）。用户决定**全部推翻重来**：先调研 GitHub 上 star 数名列前茅的个人主页模板，融合其优点，形成自己的作品。

这个主页要同时服务三个目标：

1. **一张能被各大企业 HR 搜到、点开就能看的"活简历"**，并且**主页项目本身要能写进简历作为工作经验**——所以技术选型与工程质量（类型、测试、CI、性能、SEO）必须经得起 HR 与面试官的审视。
2. **一个"攻略"栏目**：既有图文教程，也有可直接下载取用的资源，主题不限，两者可互相配套。
3. **一块个人空间**：记录爱好。

## 2. 调研结论（设计依据）

数据来源：GitHub Search API 按 star 排序（2026-12-04）。被采纳的优点：

| 来源 | 采纳的优点 |
|---|---|
| alshedivat/al-folio（16.4k★）、mldangelo/personal-site（1.7k★） | 内容全是仓库里的纯文件（Markdown + 类型化数据），无数据库 / CMS；明暗主题跟随系统；适配 320px / 200% 字号 / 高对比度；**站内**死链检查纳入 CI（外链因在 CI 上易被限流误报，不检查） |
| cobiwave/simplefolio（14.2k★）、RyanFitzgerald/devportfolio（5.0k★） | 单页作品集板块：关于 / 技能 / 经历时间线 / 项目 / 联系；一个强调色驱动全站 |
| saadpasta/developerFolio（6.7k★）、magicuidesign/portfolio（1.5k★）、Cveinnt/LiveTerm（5.4k★） | 只改一个配置文件即可完成个性化；全局配色变量 |
| RayeRen/acad-homepage（3.0k★）、HugoBlox/hugo-theme-academic-cv（5.1k★） | SEO；中文文档 |
| ibelick/nim（757★） | 验证了 Next.js + React 19 + Tailwind v4 这条技术路线 |

明确不采纳：3D（three.js）、终端风格、重动画——与"HR 一眼看懂"的目标冲突。

## 3. 目标 / 非目标 / 反目标

### 目标
- **G1 HR 可用性**：打开首页 10 秒内看懂"这人是谁、会什么、做过什么、怎么联系、简历在哪"。
- **G2 攻略可用性**：按类型（教程 / 资源）和分类筛选；长文易读（排版、代码高亮、目录）；教程可挂配套资源，资源可挂配套教程；支持仓库内文件与外部链接两种下载。
- **G3 内容即文件**：所有文案与数据都在 `content/` 下的配置文件和 MDX 中，组件里零硬编码；构建时校验，错误在构建期暴露。
- **G4 工程质量**：TypeScript 严格模式；自动化测试（`test_` 前缀）；CI；SEO；无障碍；Lighthouse 高分；静态导出。
- **G5 可部署**：免费托管到公网，HTTPS，可随时迁移。

### 非目标（v1 不做）
- 英文版（架构预留，见 6.12，不实现）
- 全文搜索（只做列表页的类型 / 分类 / 标签筛选）
- 评论、访问统计后台、CMS、数据库、登录、服务端接口、下载计数
- JSON Resume 导出、独立网页版简历（v1 用 PDF 下载）
- 滚动揭示动画、3D、终端特效
- Playwright 端到端测试（后续可选）
- 外链存活检查（CI 上易误报）
- `basePath` / 子路径部署支持（见 6.10）

### 反目标（做了就算失败）
- 为"炫技"牺牲简历页的可读性（重动画、花哨视觉）
- 文案、链接、颜色散落在组件里（违反用户规则"避免硬编码"）
- 单个函数超过 20 行仍不拆分；重复的字符串 / 数值不提取常量
- 更换技术栈（离开 Next.js 16 + Tailwind v4）
- 未备份就覆盖原有代码；代码不进版本控制

## 4. 约束

### 4.1 用户规则（`E:\MyProject\User_rules.md`，全文生效）
- 始终用中文回复；关键与难懂代码加中文注释（解释"为什么"）
- 避免硬编码 → 配置文件 / 常量文件；避免不必要的复制；避免多层嵌套，提前返回
- 单个函数超过 20 行需考虑拆分
- 命名有描述性；遵循项目命名规范
- 小步推进；**测试文件以 `test_` 开头**；测试后提交**测试报告**（含对话上下文与所有测试用例结果）；测试报告获批后再生成**使用说明书与最佳实践**
- 代码必须纳入版本控制
- 规则冲突时以项目规则为准

### 4.2 项目规则
- `AGENTS.md`：Next 16 有破坏性变更，写代码前必须阅读 `node_modules/next/dist/docs/` 中的相关文档。
- 现有依赖：Next 16.4.5、React 19.3.0、Tailwind CSS v4（`@tailwindcss/turbopack` 加载器）、TypeScript 5、ESLint 9（`eslint-config-next`）。
- 现有 `next.config.ts` 开启了 `cacheComponents: true` 与 `partialPrefetching: true`。
- 现有 `app/layout.tsx` 通过 `next/font/google` 加载 Archivo 与 Space Grotesk。

### 4.3 已核实的 Next 16 事实（来自 `node_modules/next/dist/docs/`，并经独立评审复核）
- 静态导出：`output: 'export'`，构建产物在 `out/`；Server Components 在构建期执行；动态路由必须提供 `generateStaticParams()`，并设 `dynamicParams = false`。
- 静态导出不支持：依赖 Request 的 Route Handler、Cookies、Rewrites / Redirects / Headers、ISR、默认图片加载器（需 `images.unoptimized: true` 或自定义 loader）、Server Actions。
- 因此：**不能在服务端读取 `searchParams`**，列表页筛选必须在客户端完成。
- MDX：使用 `@next/mdx`（另需 `@mdx-js/loader`、`@mdx-js/react`、`@types/mdx`）；App Router 下**必须**有根级 `mdx-components.tsx`；默认**不支持 frontmatter**（用 `gray-matter` 或 remark 插件自行解析）；remark / rehype 生态是 ESM-only，配置文件用 `next.config.ts` / `.mjs`；**Turbopack 下插件必须以字符串形式声明，选项必须可序列化**。
- 动态导入 MDX：`await import(\`@/content/guides/${slug}.mdx\`)`（前缀必须静态）。
- `sitemap.ts` / `robots.ts` 可随静态导出一起生成。
- 测试：官方文档 `01-app/02-guides/testing/vitest.md` 推荐 Vitest；**官方指南不支持测试异步 Server Components**（影响见 6.5、6.6）。官方依赖清单另含 `@vitejs/plugin-react`、`@testing-library/dom`、`vite-tsconfig-paths`（解析 `@/` 别名必需）。

### 4.4 环境
- Windows 11 Pro，Node.js 22.20（`D:\Program Files\nodejs`），npm。本机 PowerShell 执行策略会拦截 `npm.ps1`，命令统一使用 `npm.cmd`。
- 目录当前**不是 git 仓库**（已有 `.gitignore`）。**本机未配置 git 提交身份**（`user.name` / `user.email`），第一次提交会失败，需用户提供（见第 8 节）。本机无 `gh` CLI，已有 SSH 密钥与 Git Credential Manager，可正常推送。
- 字体：`next/font/google` 在构建期下载字体。`next dev` 拉取失败会回退到备用字体，但 **`next build` 拉取失败会重试 3 次后直接报错**。本机当前可直连 Google Fonts，不构成问题。备选方案：设置 `HTTPS_PROXY`，或改用 `next/font/local` 自托管字体文件。

## 5. 方案选择（已由用户决定）

### 5.1 信息架构：三选一 → 选"方案三 混合式首页"

| 方案 | 内容 | 取舍 |
|---|---|---|
| 一 · 作品集为主 | 首页只有简历板块，攻略藏在导航里 | HR 体验最干净，但攻略无人发现 |
| 二 · 内容为主 | 首页是博客流，简历另开一页 | 攻略是主角，但 HR 要多点一步，第一眼不像候选人 |
| **三 · 混合式（选定）** | 首页 = 简历板块 + 最新攻略 3 篇 + 爱好一览 + 联系 | 两个目标在首页同时成立；首页更长，板块需克制 |

### 5.2 视觉风格：三选一 → 选"A 的留白 + C 的标题字重"

| 方案 | 内容 | 取舍 |
|---|---|---|
| A · 极简留白 | 黑字灰线、一个强调色 | 稳妥耐看，个性偏弱 |
| B · 柔和卡片 | 圆角、阴影、渐变、光斑 | 亲和但大众化 |
| C · 个性排版 | 超粗标题、等宽标签、硬边框硬阴影 | 辨识度高但偏张扬 |
| **A 骨架 + C 标题字重（选定）** | A 的留白与细边框；标题用粗黑体（800）；小标签用等宽字体 | 专业耐看，标题不寡淡 |

## 6. 设计

### 6.1 设计令牌（Design Tokens）

全部定义在 `app/globals.css` 的 `@theme` 与 `:root` / `.dark` 中，组件只引用语义化类名，不得写死色值。

**颜色**

| 语义 | 浅色 | 深色 | 用途 |
|---|---|---|---|
| background | `#ffffff` | `#09090b` | 页面底色 |
| surface | `#f9fafb` | `#18181b` | 卡片底 / 分区底 |
| foreground | `#111827` | `#fafafa` | 正文主色、标题 |
| foreground-secondary | `#4b5563` | `#d4d4d8` | 导语、次级正文 |
| foreground-muted | `#6b7280` | `#a1a1aa` | 元信息：日期、阅读时长、说明文字 |
| border | `#e5e7eb` | `#27272a` | 边框、分隔线（非文字） |
| accent | `#1d4ed8` | `#60a5fa` | 强调色、链接 |
| accent-soft | `#eff6ff` | `rgba(96,165,250,0.12)` | "教程"徽标底 |
| success | 文字 `#047857` / 底 `#ecfdf5` | 文字 `#6ee7b7` / 底 `rgba(110,231,183,0.12)` | "资源"徽标 |

**对比度约束**：三档文字色（foreground / secondary / muted）在 background 与 surface 上，以及 accent 作为链接文字、两种徽标的文字 / 底色组合，对比度均须 ≥ 4.5:1（WCAG AA 正文标准）。由单元测试守护（见 6.6），改令牌导致不达标时测试失败。边框、分隔线等非文字用途不受此限。

**字体**
- 标题：Archivo（`next/font/google`，700 / 800）+ 中文系统字体回退 `"PingFang SC", "Microsoft YaHei", "Noto Sans CJK SC"`；H1 / H2 字重 800，字距收紧。
- 正文：Inter（`next/font/google`）+ 同上中文回退。替换现有的 Space Grotesk——更中性，长文更易读。
- 等宽小标签：系统等宽 `ui-monospace, "Cascadia Code", Consolas, monospace`，不加载网络字体。
- 字号：H1 桌面 48px / 手机 32px；H2 28px / 24px；正文 16px；辅助 14px；等宽标签 12px（大写、加字距）。

**形状与间距**
- 容器最大宽度 1120px；左右内边距手机 24px、桌面 32px。
- 卡片：1px 边框、8px 圆角、无阴影；悬停时边框变为强调色并加轻阴影，过渡 150ms。
- 按钮：8px 圆角；主按钮底色 = foreground（浅色模式黑底白字，深色模式白底黑字）；次按钮 1px 边框。
- 分区内边距：桌面 96px，手机 64px。
- 动效：仅悬停过渡与移动端菜单展开；尊重 `prefers-reduced-motion`。

**深色模式**
- 基于类名（`<html class="dark">`），Tailwind v4 用 `@custom-variant dark` 定义。
- 三态切换：浅色 / 深色 / 跟随系统，选择存 `localStorage`；`<head>` 内联脚本在首屏渲染前应用，避免闪烁。

### 6.2 路由与信息架构

```
/                 首页（单页，锚点：#about #skills #experience #projects #guides #hobbies #contact）
/guides           攻略列表
/guides/[slug]    攻略详情（教程或资源）
/hobbies          爱好
（404）            app/not-found.tsx
sitemap.xml       app/sitemap.ts
robots.txt        app/robots.ts
```

### 6.3 页面规格

#### 6.3.1 首页 `/`

板块顺序（从上到下）：

1. **页头**（吸顶）：左侧站名（= 姓名），中间导航（关于 / 经历 / 项目 / 攻略 / 爱好），右侧主题切换 + "下载简历"按钮（指向 `profile.resumeUrl`）。手机端折叠为汉堡菜单（客户端组件，`aria-expanded`，Esc 关闭）。
2. **头图**：等宽字体眉标（`profile.title`）；H1（`profile.headline`，2–3 行）；导语（`profile.summary`）；按钮"下载简历"（主）+"看看我的攻略"（次，指向 `/guides`）；头像（`profile.avatar` 为空则不渲染）。
3. **01 / 关于**（`#about`）：2–3 段（`profile.about[]`）+ 数据行（`profile.stats[]`：数值 + 标签，可空）。
4. **02 / 技能**（`#skills`）：按组分标签（`skills.ts`：组名 + 技能项）。
5. **03 / 经历**（`#experience`）：竖向时间线（`experience.ts`：职位、公司、起止、要点列表、可选链接），其后列出教育经历（`education.ts`）。
6. **04 / 项目**（`#projects`）：卡片网格（名称、一句话说明、技术标签、GitHub / 演示链接），首页最多 6 个，`featured` 优先。
7. **05 / 最新攻略**（`#guides`）：按日期取最新 3 篇（类型徽标、标题、摘要、分类、日期、阅读时长或文件大小），"查看全部 →"指向 `/guides`。
8. **06 / 爱好**（`#hobbies`）：最多 4 张爱好卡片（emoji / 封面、名称、一句话），"更多 →"指向 `/hobbies`。
9. **07 / 联系**（`#contact`）：邮箱按钮（`mailto:`）+ 社交链接（`profile.socials[]`，顺序即显示顺序）。
10. **页脚**：版权年份在构建期生成 + 返回顶部链接。

#### 6.3.2 攻略列表 `/guides`

- 页头：等宽标签 `GUIDES`、H1"攻略 & 资源"（文案来自 `site.ts`）、导语。
- 筛选：类型 Tab（全部 / 教程 / 资源）+ 分类胶囊（由 `categories.ts` 生成）；标签筛选通过 URL `?tag=xxx` 触发，激活时显示可移除的胶囊。
- 实现：服务端渲染全部卡片（每张带 `data-type` / `data-category` / `data-tags`）；客户端筛选组件挂载后读取 `location.search` 隐藏不匹配项，切换时用 `history.replaceState` 同步 URL。无 JS 时全部可见。
- 空状态："没有符合条件的攻略" + "清除筛选"按钮。
- 卡片：类型徽标、分类、标题、摘要、元信息（日期 · 阅读时长 | 文件大小）、可选封面。

#### 6.3.3 攻略详情 `/guides/[slug]`

- 面包屑：攻略 / {分类名}
- 类型徽标；H1；元信息（发布日期；有更新则显示"更新于"；教程显示阅读时长；标签；资源显示协议）
- 封面（可选）
- 正文：MDX 渲染，自定义组件样式覆盖 h2 / h3、段落、列表、引用、表格、行内代码、代码块（Shiki 高亮）、图片（alt 作为图注）、外链（带 ↗ 图标）。桌面端右侧粘性目录（由 h2 / h3 生成），手机端折叠为 `<details>`。
- 教程：文末"配套资源"框，列出 `resources[]`（名称、大小、下载按钮）。
- 资源：正文（说明）+ "下载"框，列出 `downloads[]`（仓库内文件直接下载；`external: true` 显示"前往"，新标签打开并带 `rel="noopener noreferrer"`）+ "配套教程"框（`related[]`）。
- 上一篇 / 下一篇（按全部攻略的日期顺序）。
- "复制链接"按钮（客户端组件，剪贴板 API）。
- 返回列表链接。

#### 6.3.4 爱好页 `/hobbies`

- 页头：等宽标签 `HOBBIES`、H1 与导语来自 `site.ts`。
- 卡片网格（`hobbies.ts`：emoji / 封面、名称、描述）；若配置了 `guideTag`，显示"相关攻略 →"指向 `/guides?tag={guideTag}`。

#### 6.3.5 404

简洁提示 + 返回首页链接，沿用全站页头页脚。

### 6.4 内容模型（`content/` 目录，全部类型化）

```
content/
  site.ts          站点配置：title, description, url, locale, nav[], guidesIntro, hobbiesHeading, hobbiesIntro
  profile.ts       姓名, 头像, 职位, 标题句, 导语, 关于段落[], 数据[], 邮箱, 简历链接, 社交链接[]
  skills.ts        技能分组[]：{ name, items[] }
  experience.ts    工作经历[]：{ company, role, period, bullets[], link? }
  education.ts     教育经历[]：{ school, degree, period, details? }
  projects.ts      项目[]：{ name, description, tech[], links[], featured?, cover? }
  hobbies.ts       爱好[]：{ name, emoji?, cover?, description, guideTag? }
  guides/
    categories.ts  分类[]：{ slug, name }——攻略只能引用这里定义的 slug
    *.mdx          攻略正文 + frontmatter
public/
  resume.pdf       简历文件
  downloads/       小体积资源文件（直接下载）
  images/…         头像、封面、文章配图
```

**攻略 frontmatter 结构**

```ts
type GuideType = "tutorial" | "resource";

interface GuideFrontmatter {
  slug?: string;          // 默认取文件名
  title: string;
  type: GuideType;
  category: string;       // categories.ts 中的 slug
  tags: string[];
  date: string;           // YYYY-MM-DD
  updated?: string;
  summary: string;
  cover?: string;         // 形如 /images/guides/xxx.jpg
  draft?: boolean;        // true 则不进入生产构建
  resources?: Download[]; // 教程的"配套资源"
  downloads?: Download[]; // 资源的下载项
  related?: string[];     // 相关攻略 slug
  license?: string;       // 资源的授权协议
}

interface Download {
  label: string;
  href: string;           // 站内路径（/downloads/…）或完整 URL
  size?: string;          // 展示用，如 "2.3 MB"
  external?: boolean;     // true 表示外链，新标签打开
}
```

**内容加载与校验**

- 服务端专用模块（`lib/guides.ts` 等）在构建期用 Node `fs` 读取 `content/guides/*.mdx`，用 `gray-matter` 解析 frontmatter；正文通过 `@next/mdx` 动态导入渲染。MDX 管线用 `remark-frontmatter` 识别 frontmatter 并把它排除在渲染结果之外（frontmatter 数据只来自 gray-matter）——没有它，frontmatter 会被当成正文渲染出来。
- 手写类型守卫 + 单元测试，不引入额外校验依赖；任何不合规内容**使构建失败**并给出明确错误信息（文件名 + 字段）。
- 校验项：必填字段、`type` 枚举、日期格式、`category` 必须存在于 `categories.ts`、`related` 的 slug 必须存在、slug 不重复、站内下载路径的文件必须真实存在于 `public/`、`resumeUrl` 指向的文件存在。

**筛选与排序规则**

- 列表按日期倒序；`draft` 的内容只在开发环境出现。
- 筛选是纯函数 `filterGuides(guides, { type, category, tag })`，与 UI 解耦、可单测。

**占位内容策略**

- 个人资料先用**明确标注的示例数据**填充（每个内容文件顶部有醒目注释"⚠️ 示例数据，请替换为你的真实资料"），保证页面完整可评估；使用说明书中提供逐项替换清单。

### 6.5 组件划分（建议，具体由实现者定）

```
components/
  layout/     Header, MobileMenu, ThemeToggle, Footer, Container, SectionHeader（等宽标签 + 标题）
  ui/         Button, Badge, Tag, Card, DownloadBox
  home/       Hero, About, Skills, Experience, Projects, LatestGuides, HobbyTeaser, Contact
  guides/     GuideCard, GuideFilters（客户端）, GuideArticle, TableOfContents, CopyLinkButton, PrevNext
  mdx/        正文各元素的自定义样式组件（供 mdx-components.tsx 使用）
lib/          内容加载、校验、筛选、阅读时长、日期格式化、对比度计算等纯函数
```

每个组件只做一件事；函数超过 20 行即拆分；重复的类名组合提取为常量或小组件。

**可测性约束**：需要单元测试的组件必须是**同步的展示组件**，数据一律通过 props 传入；`app/` 下的页面只做薄封装（构建期取数 + 组装组件），不纳入覆盖率统计。原因：Next 16 官方 Vitest 指南不支持测试异步 Server Components。

### 6.6 测试策略

- 框架：Vitest + React Testing Library + jsdom（依据 Next 16 官方 Vitest 指南；依赖另含 `@vitejs/plugin-react`、`@testing-library/dom`、`vite-tsconfig-paths`）。`vitest.config.ts` 的 `include` 设为 `**/test_*.test.{ts,tsx}`——同时满足用户规则"`test_` 开头"与 Vitest 默认约定。新增脚本 `"test": "vitest run"`、`"test:coverage": "vitest run --coverage"`。
- 覆盖对象：
  - 纯函数：frontmatter 校验（合法 / 各类非法）、筛选逻辑、阅读时长、上下篇计算、日期格式化、分类解析、**对比度计算**。
  - 组件：页头导航与简历链接；头图在无头像时不渲染头像；攻略卡片按类型显示徽标；筛选组件交互；下载框的外链属性；主题切换；移动端菜单开合；首页各板块按配置数据渲染。
  - 内容完整性：每篇攻略的分类、关联 slug、下载文件路径均有效；无重复 slug；简历文件存在。
  - 设计令牌：`test_contrast.test.ts` 计算每组"文字色 / 背景色"的 WCAG 对比度，断言 ≥ 4.5:1。
- 站内死链检查：在构建产物 `out/` 上运行——提取所有 HTML 中的站内 `href` / `src`，确认对应文件或页面锚点存在；失败即阻断。外链不检查。
- 覆盖率目标：`lib/` 与 `components/` 行覆盖率 ≥ 80%（`@vitest/coverage-v8`）；`app/` 页面薄封装排除在外。用户可调整此数值。
- 手工验收：Lighthouse（首页与攻略详情页）Performance / Accessibility / Best Practices / SEO 均 ≥ 95；手机 360px、平板 768px、桌面 1280px 三档检查；键盘走查；深色模式走查。

### 6.7 SEO 与无障碍

- Metadata API：`metadataBase` 来自 `site.url`；标题模板；描述；Open Graph；canonical。
- `app/sitemap.ts`、`app/robots.ts`；首页输出 JSON-LD `Person`，攻略详情输出 JSON-LD `Article`。
- 语义结构：每页唯一 H1；`header / nav / main / footer` 地标；`lang="zh-CN"`；跳转到正文链接；可见焦点样式；色彩对比达到 AA（由 6.1 的令牌与 6.6 的测试保证）；尊重 `prefers-reduced-motion`。

### 6.8 性能

- 静态导出，零服务端；图片预先压缩为 WebP 并限定尺寸（`images.unoptimized: true`）。
- 字体经 `next/font` 自托管并 `display: swap`。
- 客户端 JS 限定于：移动端菜单、主题切换、攻略筛选、复制链接、目录高亮（可选）。
- 阅读时长与目录在构建期生成，不在运行时计算。

### 6.9 配置变更

- `next.config.ts`：改为 `output: 'export'`、`images.unoptimized: true`、接入 `@next/mdx`（Turbopack 字符串插件配置）、`remark-gfm` 与标题锚点插件；**移除 `cacheComponents` 与 `partialPrefetching`**（纯静态站点不需要，且会限制渲染期读取时间等）。
- 新增 `mdx-components.tsx`（根级，必需）。
- 新增依赖：
  - 内容：`@next/mdx`、`@mdx-js/loader`、`@mdx-js/react`、`@types/mdx`、`gray-matter`、`remark-gfm`、`remark-frontmatter`、`rehype-slug`、代码高亮方案（Shiki 系，已验证 `@shikijs/rehype` 在 Turbopack 下可用）
  - 测试：`vitest`、`@testing-library/react`、`@testing-library/dom`、`@testing-library/jest-dom`、`@vitejs/plugin-react`、`jsdom`、`vite-tsconfig-paths`、`@vitest/coverage-v8`
- `.gitignore` 追加 `.superpowers/`、`coverage/`。**`.superpowers/` 必须在基线提交之前加入**（内含本地会话 token）。

### 6.10 版本控制、备份与交付流程（对应用户规则）

1. `git init`；配置提交身份（待用户提供，见第 8 节）；把**当前旧代码原样提交**为基线并打标签 `v0-legacy`——这就是"先备份原代码"。
2. 在分支 `redesign` 上开发；`main` 保留旧版直到验收。
3. 每个小步：改动 → 运行 lint / 测试 / 构建 → 提交。
4. 测试报告获批后合并到 `main` 并部署。
5. CI：`.github/workflows/ci.yml`（`npm ci` → lint → test → build → 站内死链检查）。推送到 GitHub 后自动生效；未推送前在本地以同一组命令验证。
6. 部署：静态导出 `out/`。首选 Vercel（零配置、免费、HTTPS、预览部署）。备选 GitHub Pages，**仅支持根域部署**：仓库名必须是 `用户名.github.io`，或绑定自定义域名；不支持 `用户名.github.io/仓库名/` 这类子路径（v1 不引入 `basePath` 抽象）。`site.url` 必须与最终地址一致。

### 6.11 分阶段交付

| 阶段 | 内容 | 结束时可验证 |
|---|---|---|
| 1 基础 | git 初始化与基线、依赖安装、配置（静态导出 / MDX / Vitest / 字体 / 令牌 / 深色模式）、CI 文件 | `npm.cmd run lint / test / build` 通过 |
| 2 内容模型 | 类型、配置文件与示例内容、校验器与加载器、单元测试 | 故意写错内容时构建报错 |
| 3 设计系统 | Button / Badge / Tag / Card / SectionHeader / Container | 组件测试通过 |
| 4 首页 | 页头、移动端菜单、主题切换、七个板块、页脚 | 首页完整可用，三档响应式正常 |
| 5 攻略 | 列表与筛选、详情（教程 / 资源）、MDX 排版、目录、下载框、上下篇 | 教程与资源各一篇示例跑通 |
| 6 收尾 | 爱好页、404、SEO、无障碍走查、Lighthouse、站内死链检查 | 四项 Lighthouse ≥ 95，死链检查通过 |
| 7 验收 | 补全测试与覆盖率、**测试报告** → 用户批准 → **使用说明书 + 最佳实践** | 文档交付 |
| 8 上线 | 指导部署（需要用户的 Vercel / GitHub 账号） | 公网可访问 |

### 6.12 英文版预留（不实现）

- 内容文件支持未来以 `.zh` / `.en` 后缀区分；路由预留 `/en` 前缀；`lang` 与 `hreflang` 已有落点。v1 只做中文。

## 7. 留给实现者决定的

- 具体的 Tailwind 类名组合、组件文件归置、断点细节（在 6.1 的布局规则内）。
- 代码高亮的具体 Shiki 系插件与主题（须兼容 Turbopack 字符串配置）。
- 目录是纯静态还是带滚动高亮。
- 筛选组件的 URL 参数处理细节。
- 阅读时长用小依赖还是手写。
- Markdown 元素样式是写在 `mdx-components.tsx` 还是使用 Tailwind typography 插件。
- 站内死链检查用现成工具还是自写脚本（须能在 `out/` 上运行并阻断）。

## 8. 待用户提供

### 阻塞阶段 1 第一步
- **Git 提交身份**：`user.name` 与 `user.email`（会永久出现在提交历史里，而这份历史将来会给 HR 看；不想公开真实邮箱可用 GitHub 的 noreply 地址）。
- **GitHub 仓库**：是否有 GitHub 账号；仓库公开还是私有；第一阶段就推送，还是到部署阶段再推。

### 不阻塞开发
- 真实个人资料：姓名、职位、经历、项目、邮箱、社交账号、简历 PDF、头像。
- 最终域名与托管平台账号（部署阶段）。
- 是否调整覆盖率阈值（默认 80%）。

## 9. 评审记录（独立 builder check）

评审者通读了本文档、项目现状、用户规则，并对照 Next 16.4.5 随包文档与源码核实。结论与处理：

| 评审问题 | 处理 |
|---|---|
| Git 提交身份与 GitHub 远端（阻塞） | **需用户回答**（第 8 节） |
| GitHub Pages 是根域还是子路径 | **我的决定**：只按根域设计，不做 `basePath`；GitHub Pages 须用 `用户名.github.io` 仓库或自定义域名（6.10） |
| "CI 查死链"是否纳入 v1 | **我的决定**：站内链接检查纳入并阻断构建；外链不查（2、6.6、6.10） |
| 字体：`next build` 拉取失败会直接报错而非回退 | 已更正 4.4，补充备选方案 |
| Vitest 不支持异步 Server Components；缺三个依赖 | 已写入 4.3、6.5、6.6、6.9 |
| `foreground-muted` 对比度不达 AA | 已调整令牌（6.1）并增加对比度单元测试（6.6） |
| PowerShell 拦截 `npm.ps1` | 已写入 4.4 |
| 其余技术假设（静态导出限制、`generateStaticParams`、`searchParams`、`mdx-components.tsx`、Turbopack 插件、sitemap / robots） | 已核实成立 |
