# 个人主页

混合式静态个人主页：**首页 + 攻略/资源库 + 爱好**。内容全部由仓库内的类型化配置与 MDX 驱动，构建期校验，零服务器成本，可免费部署。

## 技术栈

- **Next.js 16**（App Router + Turbopack，静态导出 `output: "export"`）
- **React 19** + **TypeScript 5**（严格模式）
- **Tailwind CSS v4**（设计令牌 + 双主题）
- **MDX**（`@next/mdx` + gray-matter + Shiki 双主题代码高亮）
- **Vitest 5** + React Testing Library（覆盖率 96.96%，门槛 80%）
- **GitHub Actions** CI（lint → test → build → 死链检查）

## 工程亮点

- **内容即数据**：文案、经历、项目、攻略全部在 `content/`，类型化契约（`types.ts`），组件零硬编码
- **校验先于上线**：frontmatter 校验器 + 聚合校验（slug 去重、related 引用检查）+ 站内死链检查器，任何内容错误直接构建失败，不会带伤上线
- **无障碍与质量守护**：对比度自动测试（双主题 ≥ 4.5）、skip-link、键盘焦点管理、`focus-ring` 全站统一
- **性能**：纯静态产物 + 构建期自托管字体 + 显式图片尺寸；客户端 JS 仅四处交互点

## 本地运行

```bash
npm install
npm run dev      # http://localhost:3000
npm test         # 140 个测试
npm run build    # 产物在 out/，任何静态托管可直接部署
```

Windows PowerShell 用 `npm.cmd`。

## 目录结构

```
app/           路由与页面（薄封装，数据经 props 传入）
components/    展示组件（layout / home / guides / mdx / ui / hobbies）
content/       站点配置 + 攻略 MDX（改内容只动这里）
lib/           领域逻辑：校验器、加载器、SEO、死链检查（测试重点）
docs/          使用说明书（USER_GUIDE.md）与最佳实践（BEST_PRACTICES.md）
scripts/       check-internal-links.mjs（CI 死链检查 CLI）
```

## 使用文档

- 怎么换成自己的资料、新增攻略、部署上线 → [docs/USER_GUIDE.md](docs/USER_GUIDE.md)
- 工程约定与质量门槛 → [docs/BEST_PRACTICES.md](docs/BEST_PRACTICES.md)

## 截图

<!-- TODO：上线后补首页截图 -->
