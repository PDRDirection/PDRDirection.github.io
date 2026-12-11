import { defineConfig } from "vitest/config";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  // @/ 别名用 Vite 原生 resolve.tsconfigPaths 解析，不再需要 vite-tsconfig-paths 插件
  resolve: { tsconfigPaths: true },
  test: {
    environment: "jsdom",
    setupFiles: ["./test/setup.ts"],
    include: ["**/test_*.test.{ts,tsx}"],
    exclude: ["node_modules/**", ".next/**", "out/**", ".superpowers/**", "coverage/**"],
    coverage: {
      include: ["lib/**", "components/**"],
      // Task 24：lib 与 components 行覆盖率 ≥ 80%（质量门槛，CI 一起把守）
      thresholds: { lines: 80 },
    },
  },
});
