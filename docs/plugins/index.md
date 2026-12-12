# 插件总览

`packages/` 下的三个扩展包把 vitepress-react 生态里的 Markdown 扩展移植到了 **VitePress（Vue）**：

| 包 | 标记 | 作用 |
| --- | --- | --- |
| [`@vitepress-extension/demo`](/plugins/demo) | `:::demo 描述` | 渲染示例组件 + 可折叠源码 + 复制按钮 |
| [`@vitepress-extension/mermaid`](/plugins/mermaid) | `:::mermaid` | Mermaid 图表，支持缩放、平移、全屏、主题跟随 |
| [`@vitepress-extension/markmap`](/plugins/markmap) | `:::markmap` | Markdown 大纲转思维导图，支持缩放、折叠、工具栏 |

## 安装

在仓库根目录：

```bash
pnpm install
```

三个包通过 `workspace:*` 被文档站点依赖，构建文档前需要先构建包：

```bash
pnpm build:packages   # 编译 packages/* 到各自的 dist
```

`pnpm dev` / `pnpm build` 会自动先构建包，无需手动执行。

## 配置

### 1. 注册 Markdown 插件

```ts
// docs/.vitepress/config.mts
import { defineConfig } from 'vitepress'
import { demoPlugin } from '@vitepress-extension/demo'
import { markmapPlugin } from '@vitepress-extension/markmap'
import { mermaidPlugin } from '@vitepress-extension/mermaid'

export default defineConfig({
  markdown: {
    config(md) {
      md.use(demoPlugin, { examplesDir: 'examples', extension: '.vue' })
      md.use(mermaidPlugin)
      md.use(markmapPlugin)
    }
  }
})
```

### 2. 注册组件与样式

VitePress 的页面是 Vue 模板，`:::demo` / `:::mermaid` / `:::markmap` 生成的组件必须全局注册，
否则会报 `Failed to resolve component`：

```ts
// docs/.vitepress/theme/index.ts
import DefaultTheme from 'vitepress/theme'
import type { Theme } from 'vitepress'
import { createDemoPlugin } from '@vitepress-extension/demo/runtime'
import { createMermaidPlugin } from '@vitepress-extension/mermaid/runtime'
import { createMarkmapPlugin } from '@vitepress-extension/markmap/runtime'

import '@vitepress-extension/demo/style.css'
import '@vitepress-extension/mermaid/style.css'
import '@vitepress-extension/markmap/style.css'

export default {
  extends: DefaultTheme,
  enhanceApp({ app }) {
    app.use(createDemoPlugin())
    app.use(createMermaidPlugin())
    app.use(createMarkmapPlugin())
  }
} satisfies Theme
```

## 与 vitepress-react 版本的差异

| 方面 | vitepress-react (`@mdit-react/*`) | 本项目 (`@vitepress-extension/*`) |
| --- | --- | --- |
| 组件运行时 | React 19 | Vue 3.5（`defineComponent` + `h`，无需 SFC 编译） |
| 组件注入 | 插件通过 `env.imports` 自动注入 import | 主题 `enhanceApp` 全局注册（`create*Plugin()`） |
| 示例扩展名 | `.tsx` | `.vue`（可用 `extension` 选项修改） |
| 源码高亮 | `tsx` | `vue`（可用 `codeLang` 选项修改） |
| 构建 | tsc | tsc（同样只依赖 TypeScript，输出 ESM + d.ts） |

::: tip 组件名可配置
三个插件都支持 `componentName`。若改成 `VpDemo` 这类名字，注册组件时也要同步传参：
`createDemoPlugin({ componentName: 'VpDemo' })`。
:::
