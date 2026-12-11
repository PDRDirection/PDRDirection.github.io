# 工程最佳实践

这个仓库沉淀的规矩——改代码前先读，新贡献者必看。

## 1. 内容与代码分离

- 文案、链接、颜色、人物资料**只存在于 `content/` 与设计令牌**，组件里零硬编码
- 改一个字不需要动组件；数据错了测试直接红

## 2. 校验先于上线

构建期三道防线，错误越早暴露成本越低：

1. **frontmatter 校验器**（`lib/guides/validate.ts`）：缺字段/坏日期/未知分类/下载文件不存在 → 构建失败
2. **聚合校验**：slug 重复、related 指向不存在或自己 → 构建失败
3. **死链检查**（`npm run check:links`）：正文裂图、锚点缺失 → 退出码 1，CI 拦截

## 3. TDD 与测试约定

- **先写失败测试，再实现**（红 → 绿 → 提交）
- 测试文件命名 `test_*.test.ts` / `test_*.test.tsx`（vitest include 同步）
- 纯逻辑进 `lib/`（node 环境测），渲染进 `components/`（jsdom + RTL）
- 覆盖率门槛：`lib/**` 与 `components/**` 行覆盖 ≥ 80%（`vitest.config.mts`），当前 96.96%
- 每个新组件/纯函数都要有对应测试文件，跟实现同目录

## 4. 小步提交

- 每个 Task 一个 Conventional Commit（`feat:` / `fix:` / `docs:` / `test:` / `chore:`，英文）
- 一个提交只做一件事；测试与实现可以在同一提交（TDD 的绿提交）

## 5. 无障碍与对比度

- 设计令牌改色后跑 `npm test`：对比度守护测试要求文字 ≥ 4.5（双主题）
- 所有可交互元素必须带 `focus-ring`；图标按钮必须有 `aria-label`
- 键盘路径：skip-link → Tab 全程可达 → Esc 关闭浮层并归还焦点

## 6. 性能要点

- **静态导出**（`output: "export"`）：零运行时，CDN 直发
- 字体：`next/font` 构建期自托管，`display: swap`；中文回退系统字体（不下载大字库）
- 图片：`<img>` 显式宽高（防 CLS）；静态导出关闭 next/image 优化
- 客户端 JS 只留四处：主题切换、移动菜单、攻略筛选、复制链接——其余全是服务端渲染

## 7. TypeScript 与样式

- `content/types.ts` 是数据契约：改字段先改类型，编译器带你走
- 组件只用语义类名（`text-foreground`、`bg-surface`），不写裸色值
- Tailwind v4：令牌在 `globals.css` 的 `@theme inline`，加新颜色 = 加令牌 + 加类名映射
