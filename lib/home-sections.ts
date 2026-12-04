/**
 * 首页从上到下的七个板块 id，也就是 spec §6.2 列出的页内锚点。
 * 导航配置（content/site.ts）里的页内锚点必须出自这份列表：
 * content/test_site_config.test.ts 据此守护，锚点写错时测试失败。
 */
export const HOME_SECTION_IDS = [
  "about",
  "skills",
  "experience",
  "projects",
  "guides",
  "hobbies",
  "contact",
] as const;

export type HomeSectionId = typeof HOME_SECTION_IDS[number];
