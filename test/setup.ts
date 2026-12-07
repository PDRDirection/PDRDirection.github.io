import "@testing-library/jest-dom/vitest";
import { cleanup } from "@testing-library/react";
import { afterEach } from "vitest";

// RTL v8 起不再自动清理 DOM；在全局 setup 统一清理，组件测试文件不必各自写 afterEach
afterEach(() => cleanup());
