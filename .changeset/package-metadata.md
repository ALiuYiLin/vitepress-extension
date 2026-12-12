---
"@vitepress-extension/demo": patch
"@vitepress-extension/mermaid": patch
"@vitepress-extension/markmap": patch
---

补齐发布元数据，npm 页面现在能直接跳到源码 / issue：

- `repository`（含 `directory` 指向各自的 `packages/<name>`）、`bugs`、`homepage`、`author`
- 包内新增 `LICENSE` 文件（MIT），随 tarball 一起发布
- 显式声明 `publishConfig.access: "public"`（scoped 包默认 restricted）

只有元数据与构建产物变化，API 无改动。
