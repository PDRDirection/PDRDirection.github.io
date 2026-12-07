/** 是否外链：http(s)、协议相对、mailto 都算；站内路径与锚点不算 */
export function isExternalHref(href: string): boolean {
  return /^(https?:|\/\/|mailto:)/.test(href);
}
