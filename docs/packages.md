# 包列表

| 包 | 版本 | 说明 |
| --- | --- | --- |
| [`@vitepress-extension/demo`](https://github.com/) | 0.1.0 | `:::demo` 示例块：渲染示例组件 + 可折叠源码 + 复制按钮 |
| [`@vitepress-extension/mermaid`](https://github.com/) | 0.1.0 | `:::mermaid` 图表：缩放、平移、全屏、主题跟随 |
| [`@vitepress-extension/markmap`](https://github.com/) | 0.1.0 | `:::markmap` 思维导图：缩放、折叠、工具栏、主题跟随 |

用法见 [插件总览](/plugins/)。

## 包结构

三个包结构一致，都是「构建期插件 + 运行时组件」两半：

```
packages/<name>/
├─ package.json          # exports: "."（插件）/ "./runtime"（组件）/ "./style.css"
├─ tsconfig.json         # 继承根 tsconfig，输出 ESM + d.ts 到 dist
└─ src/
   ├─ build/index.ts     # markdown-it 插件（Node 侧）
   └─ runtime/index.ts   # Vue 组件（浏览器 / SSR）
   └─ runtime/style.css  # 样式（VitePress CSS 变量）
```

| 导出 | 环境 | 内容 |
| --- | --- | --- |
| `@vitepress-extension/<name>` | Node（构建期） | `*Plugin` markdown-it 插件与选项类型 |
| `@vitepress-extension/<name>/runtime` | 浏览器 / SSR | 组件、`create*Plugin()`、辅助 API |
| `@vitepress-extension/<name>/style.css` | 浏览器 | 默认样式 |

## 新增一个包

```bash
mkdir packages/example
```

```json
{
  "name": "@vitepress-extension/example",
  "version": "0.0.0",
  "private": true,
  "type": "module",
  "exports": {
    ".": {
      "types": "./dist/build/index.d.ts",
      "default": "./dist/build/index.js"
    },
    "./runtime": {
      "types": "./dist/runtime/index.d.ts",
      "default": "./dist/runtime/index.js"
    }
  },
  "scripts": {
    "build": "tsc -p tsconfig.json",
    "typecheck": "tsc -p tsconfig.json --noEmit"
  }
}
```

`tsconfig.json` 直接继承根配置并覆盖 `noEmit` / `outDir` / `declaration`；在 `docs/` 里用 `workspace:*` 依赖它即可。
