# CMake 项目模板

开箱即用的 C++ 工程骨架。

## 目录约定

- `CMakeLists.txt` —— 顶层配置
- `cmake/` —— 公共函数与依赖配置
- `tests/` —— GoogleTest 单测
- `src/` —— 源码

## 常用命令

```bash
cmake -B build -DCMAKE_BUILD_TYPE=Release
cmake --build build
ctest --test-dir build
```
