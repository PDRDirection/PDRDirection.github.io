/** ISO 日期 → 中文日期："2026-11-20" → "2026 年 11 月 20 日"（不补零，符合中文习惯） */
export function formatDateZh(iso: string): string {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso);
  if (!match) return iso; // 非法格式原样返回，不抛错（展示层兜底）
  const [, year, month, day] = match;
  return `${year} 年 ${Number(month)} 月 ${Number(day)} 日`;
}
