# 使用说明书

从本地运行到上线部署，以及如何把自己的资料换成示例数据。

## 1. 本地运行

```bash
npm install        # 首次：安装依赖
npm run dev        # 开发模式：改代码即时预览（http://localhost:3000）
npm test           # 跑全部测试
npm run build      # 构建静态站点到 out/
npx serve out      # 本地预览构建产物
```

> Windows PowerShell 用户：请用 `npm.cmd` 代替 `npm`（执行策略会拦截 `npm.ps1`）。

## 2. 替换示例资料（上线前必做）

示例人物是"林川"，逐个文件把内容换成你自己的：

| 文件 | 内容 |
|---|---|
| `content/profile.ts` | 姓名、头衔、简介、邮箱、社交链接、统计数字 |
| `public/resume.pdf` | 你的真实简历（替换占位 PDF） |
| `public/images/avatar.svg` | 头像（也可用 jpg/png，改 `profile.ts` 里的路径） |
| `content/skills.ts` | 技术栈分组 |
| `content/experience.ts` | 工作经历（时间线） |
| `content/education.ts` | 教育经历 |
| `content/projects.ts` | 项目卡片（`featured: true` 的优先展示） |
| `content/hobbies.ts` | 爱好（`guideTag` 可关联攻略标签） |
| `content/site.ts` | 站点标题、描述、导航、正式域名（`url`） |

## 3. 新增一篇攻略

1. 在 `content/guides/` 新建 `my-new-guide.mdx`（文件名即 URL slug）
2. 写 frontmatter + 正文：

```mdx
---
title: 我的攻略标题
type: tutorial          # tutorial 或 resource
category: tech          # 必须是 categories.ts 里已定义的 slug
tags: [Next.js]
date: 2026-12-07
summary: 一句话摘要（列表页显示）
# 可选：cover、updated、draft、resources、downloads、related、license
---

## 第一个小节

正文支持 GFM 表格、代码块（Shiki 高亮）……
```

3. `npm run build`——**任何字段不合规都会构建失败并告诉你哪错了**，修到通过为止
4. 想暂时不上线：加 `draft: true`（开发模式可见，构建排除）

**资源类攻略**（`type: resource`）必须有 `downloads`；下载文件放 `public/downloads/`，frontmatter 里写站内路径（如 `/downloads/xxx.zip`），构建器会检查文件真实存在。外链加 `external: true`。

**互链**：`related: [别的攻略的slug]`，详情页会显示"相关攻略"。

## 4. 新增一个分类

`content/guides/categories.ts` 加一行 `{ slug: "xxx", name: "中文名" }` 即可，列表页筛选器自动出现新分类。

## 5. 改配色与文案

- 配色：`app/globals.css` 的 `:root`（浅色）与 `.dark`（深色）令牌；**对比度测试会自动守护**（文字 ≥ 4.5），改完跑 `npm test` 确认
- 文案：全部在 `content/` 里改，不要动组件

## 6. 部署

### 方式 A：Vercel（推荐）

1. 仓库推到 GitHub
2. [vercel.com](https://vercel.com) 导入仓库
3. Framework Preset 选 **Next.js**；**Output Directory 填 `out`**（重要！）
4. 部署后把 `content/site.ts` 的 `url` 改成正式域名，重新部署

### 方式 B：GitHub Pages

1. 仓库必须命名为 `<你的用户名>.github.io`
2. Actions 里把 `out/` 发布到 `gh-pages` 分支（或推 main 分支的 `docs/`）
3. `site.url` 改为 `https://<用户名>.github.io`

上线后：用公网地址重跑一次 Lighthouse 与 `npm run check:links`。

## 7. `.superpowers/` 目录是什么

AI 结对编程（superpowers）的本地会话文件，含 token，**已加入 .gitignore 不会提交**。与站点运行无关，删掉也不影响任何功能。

## 8. 常见问题

- **构建报错"category 不存在"** → frontmatter 的 `category` 必须精确等于 `categories.ts` 里的 slug
- **构建报错"指向的文件不存在"** → `cover` / `downloads[].href` 写的站内路径在 `public/` 下找不到，检查拼写
- **改了攻略没生效** → dev 模式重启一次；构建模式重新 `npm run build`
- **攻略详情 404** → 是否 `draft: true`？构建产物不含草稿
