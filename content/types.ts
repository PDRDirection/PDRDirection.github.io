/**
 * 全站内容模型的类型定义。
 * content/ 下的每个配置文件都用这里的类型显式标注，字段写错或漏写时编译器会直接报错。
 */

/** 顶部导航里的一项：站内路径（如 `/guides`）或首页的页内锚点（如 `#about`） */
export interface NavLink {
  label: string;
  href: string;
}

/** 站点级配置：标题、描述、导航，以及各板块的标题与导语 */
export interface SiteConfig {
  title: string;
  description: string;
  /** 站点的正式地址，用于生成 canonical、sitemap 与 Open Graph */
  url: string;
  locale: string;
  nav: NavLink[];
  guidesHeading: string;
  guidesIntro: string;
  hobbiesHeading: string;
  hobbiesIntro: string;
  /** 首页经历板块标题；内容里也可能全是项目经历，所以不叫「工作经历」 */
  experienceHeading?: string;
  contactHeading: string;
}

/** 社交链接（GitHub、知乎等），地址必须是完整的 http(s) URL */
export interface SocialLink {
  label: string;
  href: string;
}

/** 关于板块里的一个数据项，如 { value: "6 年", label: "开发经验" } */
export interface Stat {
  value: string;
  label: string;
}

/** 个人资料 */
export interface Profile {
  name: string;
  /** 头像的站内路径（如 /images/avatar.svg）；留空则页面不渲染头像 */
  avatar?: string;
  /** 头图上方的等宽字体眉标，一般是职位 */
  title: string;
  /** 头图的 H1；行与行之间用 \n 分隔 */
  headline: string;
  /** 头图的导语 */
  summary: string;
  /** 关于板块的段落，每个元素是一段 */
  about: string[];
  stats: Stat[];
  email: string;
  /** 简历文件的站内路径；文件放在 public/ 下 */
  resumeUrl: string;
  /** 社交链接，数组顺序即页面上的显示顺序 */
  socials: SocialLink[];
}

/** 一组技能：组名 + 技能项 */
export interface SkillGroup {
  name: string;
  items: string[];
}

/** 一段工作经历 */
export interface Experience {
  company: string;
  role: string;
  period: string;
  /** 工作要点，每个元素是一条 */
  bullets: string[];
  /** 公司或项目的链接 */
  link?: string;
}

/** 一段教育经历 */
export interface Education {
  school: string;
  degree: string;
  period: string;
  details?: string;
}

/** 项目卡片上的一个链接（源码、演示等） */
export interface ProjectLink {
  label: string;
  href: string;
}

export interface Project {
  name: string;
  /** 一句话说明 */
  description: string;
  tech: string[];
  links: ProjectLink[];
  /** 为 true 的项目在首页排在最前 */
  featured?: boolean;
  /** 封面图的站内路径 */
  cover?: string;
}

export interface Hobby {
  name: string;
  emoji?: string;
  /** 封面图的站内路径 */
  cover?: string;
  description: string;
  /** 攻略标签；有值时爱好卡片显示"相关攻略 →"，指向 /guides?tag=… */
  guideTag?: string;
}

/** 攻略分类；攻略 frontmatter 里的 category 只能引用这里的 slug */
export interface GuideCategory {
  slug: string;
  name: string;
}

/** tutorial 是图文教程，resource 是可下载的资源 */
export type GuideType = "tutorial" | "resource";

/** 下载项：教程的配套资源，或资源类攻略的下载文件 */
export interface Download {
  label: string;
  /** 站内路径（/downloads/…）或完整 URL */
  href: string;
  /** 展示用的文件大小，如 "2.3 MB" */
  size?: string;
  /** true 表示外链，在新标签页打开 */
  external?: boolean;
}

/** 攻略 MDX 文件顶部 YAML frontmatter 的结构（字段与 spec §6.4 一致） */
export interface GuideFrontmatter {
  /** 省略时取文件名（不含扩展名） */
  slug?: string;
  title: string;
  type: GuideType;
  /** categories.ts 中的 slug */
  category: string;
  tags: string[];
  /** 发布日期，格式 YYYY-MM-DD */
  date: string;
  updated?: string;
  summary: string;
  /** 封面的站内路径，形如 /images/guides/xxx.jpg */
  cover?: string;
  /** 为 true 时不进入生产构建 */
  draft?: boolean;
  /** 教程的"配套资源" */
  resources?: Download[];
  /** 资源的下载项 */
  downloads?: Download[];
  /** 相关攻略的 slug */
  related?: string[];
  /** 资源的授权协议 */
  license?: string;
}

/** 正文里的二级 / 三级标题，用于生成目录 */
export interface GuideHeading {
  depth: 2 | 3;
  text: string;
  /** 标题的锚点 id */
  id: string;
}

/** 攻略列表与卡片所需的元信息（不含正文） */
export interface GuideMeta {
  slug: string;
  title: string;
  type: GuideType;
  /** 分类的 slug */
  category: string;
  /** 分类的中文名，由加载器根据 category 解析得到 */
  categoryName: string;
  tags: string[];
  date: string;
  updated?: string;
  summary: string;
  cover?: string;
  /** 阅读时长（分钟），由加载器根据正文估算 */
  readingMinutes: number;
  /** 资源类攻略的文件大小汇总；教程没有 */
  downloadSize?: string;
  /** 资源的授权协议（详情页元信息行展示） */
  license?: string;
}

/** 一篇完整的攻略：元信息 + 正文 + 目录 + 关联信息 */
export interface GuideRecord extends GuideMeta {
  /** MDX 文件名（含扩展名） */
  fileName: string;
  body: string;
  headings: GuideHeading[];
  resources?: Download[];
  downloads?: Download[];
  related?: string[];
  license?: string;
  /** 草稿标记：true 时生产构建排除（由 frontmatter 透传，列表页不展示） */
  draft?: boolean;
  /** related 指向的那些攻略的元信息 */
  relatedGuides: GuideMeta[];
}
