# 个人主页重制 · 测试报告

**日期**：2026-12-07 ｜ **分支**：`redesign` ｜ **执行**：老郭（郭锦华，AI 结对工程师）

## 1. 对话上下文

- **目标**：把占位主页重制为"混合式首页 + 攻略/资源 + 爱好"的静态个人主页，内容全部来自仓库配置与 MDX，带自动化测试、CI、SEO，可免费部署。
- **三次关键决策**：
  1. **方案三（静态导出）**：`output: "export"`，无服务器成本，构建期把内容错误全部暴露。
  2. **A+C 风格**：内容驱动 + 类型安全（`content/` 类型化配置 + frontmatter 校验器），架构上"校验先于上线"。
  3. **评审后的决定**：Shiki 在 Turbopack 下冒烟通过（Task 4 实测），保留 `@shikijs/rehype` 方案，无需退到 `next-mdx-remote`。

## 2. 测试环境

| 项 | 值 |
|---|---|
| OS | Windows 11 Pro |
| Node | v26.7.0（本机实际运行版本） |
| 框架 | Next.js 16.4.5（Turbopack）+ React 19.3.0 |
| 测试 | Vitest 5 + RTL 16 + jsdom 29 + user-event |
| 构建 | `npm run build` → `out/`（静态导出） |

## 3. 测试用例结果（自动化，140/140 通过）

| 测试文件 | 用例数 | 结果 |
|---|---|---|
| test/test_smoke.test.ts | 1 | ✅ |
| lib/test_contrast.test.ts（对比度守护，双主题 ≥ 4.5） | 3 | ✅ |
| lib/test_theme.test.ts + test_theme_script.test.ts | 8 | ✅ |
| lib/test_links.test.ts | 2 | ✅ |
| lib/test_seo.test.ts（Person/Article JSON-LD、sitemap、robots） | 5 | ✅ |
| lib/test_internal_links.test.ts（死链检查器，含裂图/锚点/相对路径/去 query） | 9 | ✅ |
| lib/test_projects.test.ts / test_format-date.test.ts | 2 | ✅ |
| lib/guides/test_validate.test.ts（frontmatter 校验，含无效日期/空格分类/资源缺下载） | 24 | ✅ |
| lib/guides/test_reading-time.test.ts（CJK 900 字→3 分钟、混合、向上取整） | 5 | ✅ |
| lib/guides/test_headings.test.ts（h2/h3 提取、重名后缀、代码块排除） | 3 | ✅ |
| lib/guides/test_loader.test.ts（排序/草稿/聚合错误/CORE_SCHEMA 日期） | 12 | ✅ |
| lib/guides/test_filter.test.ts（含 URL 非法值回落） | 8 | ✅ |
| content/test_site_config.test.ts（导航锚点/简历存在/外链绝对地址） | 3 | ✅ |
| content/test_guides_integrity.test.ts（5 篇攻略完整性、爱好标签联动） | 5 | ✅ |
| components/ui/test_ui.test.tsx | 5 | ✅ |
| components/layout/test_header.test.tsx（含移动菜单 Esc 关闭+焦点归还） | 12 | ✅ |
| components/layout/test_theme-toggle.test.tsx | 5 | ✅ |
| components/home/test_hero-about-skills.test.tsx（含头像空串两种省略） | 5 | ✅ |
| components/home/test_experience-projects.test.tsx | 3 | ✅ |
| components/home/test_latest-hobby-contact.test.tsx | 8 | ✅ |
| components/guides/test_guide-card.test.tsx | 2 | ✅ |
| components/guides/test_guide-explorer.test.tsx（URL 初始化/同步/空状态） | 5 | ✅ |
| components/guides/test_guide-detail-parts.test.tsx（外链识别/download 属性/复制链接/JSON-LD） | 8 | ✅ |
| components/hobbies/test_hobby-card.test.tsx（中文标签 encodeURIComponent） | 2 | ✅ |

## 4. 覆盖率（门槛：lines ≥ 80%）

| 指标 | 结果 |
|---|---|
| **行覆盖（Lines）** | **96.96%（416/429）** ✅ |
| 语句 | 96.31% |
| 分支 | 87.87% |
| 函数 | 93.72% |
| 最低的目录 | components/mdx 100% 行 / 66.67% 分支（未覆盖分支：img 无 alt、外链 target——渲染兜底路径） |

## 5. 全量流水线（模拟 CI）

| 步骤 | 结果 |
|---|---|
| `npm run lint` | ✅ 0 error（遗留 8 个 warning：多为未使用导入） |
| `npm test` | ✅ 140/140 |
| `npm run build` | ✅ 静态导出 9 页 + sitemap.xml + robots.txt |
| `npm run check:links` | ✅ 9 个页面站内链接全部有效 |

**死链检查器的破坏性验证**（Task 23 Step 4 要求）：
- 把攻略正文图片改为不存在的 `/images/guides/missing.svg` → 构建成功但 `check:links` 以**退出码 1** 报"资源文件不存在" ✅（CI 会拦截）
- 改 frontmatter `cover` 为不存在的文件 → **构建期直接失败**（校验器第一道防线）✅
- 已全部还原，复检全绿

## 6. 手工验收（需要用户在浏览器执行）

以下项需要在真实浏览器完成（我无法操作浏览器）：

- [ ] **Lighthouse 四项 ≥ 95**：`npx serve out` 后用 Chrome DevTools 跑首页与一篇攻略详情页
- [ ] **三档响应式**：360 / 768 / 1280 宽度查看
- [ ] **键盘走查**：Tab 从头走到尾（skip-link → 页头 → 正文 → 页脚），Esc 关移动菜单
- [ ] **深浅色切换**：三态（浅色/深色/跟随系统）+ 刷新无闪烁

## 7. 已知限制

1. 全站内容是**示例数据**（"林川"），上线前需逐项替换（含简历 PDF、`site.url`）
2. `site.url` 仍是 `https://example.com`，部署后必须改为正式域名
3. 尚未部署（Task 阶段 8：Vercel / GitHub Pages，需要你的账号）
4. CI workflow 已写好但尚未在有远端的仓库上真实跑过
5. components/mdx 的两个渲染兜底分支未覆盖（行覆盖已达标，不阻塞）

## 8. Task 4 Step 5 的 Shiki 决定

Turbopack + `@shikijs/rehype` 冒烟验证通过（代码块带 `class="shiki"` 与 `--shiki-light/dark` 变量），**未触发降级路径**，无需改用 `next-mdx-remote/rsc`。

---

**下一步（Task 26）**：使用说明书、最佳实践文档、README 重写。按计划需要你**批准本报告后**再开始。如需补充任何测试用例，也请一并提出。
