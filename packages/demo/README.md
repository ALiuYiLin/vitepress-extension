# @vitepress-extension/demo

在 VitePress 文档里渲染**实时示例**：示例组件、可折叠的源码、一键复制。

`:::demo` 容器读取 `examples/` 下的一个组件文件，把组件渲染出来，同时把它的源码交给 Markdown 的高亮 / 复制流程处理。

- 包分两半：**Node 侧**的 markdown-it 插件（读文件、生成占位标签）+ **浏览器侧**的 Vue 组件（渲染示例、源码工具栏）
- 服务端渲染安全：示例组件正常 SSR，源码工具栏纯客户端交互
- 示例默认是 `.vue`，源码默认按 `vue` 语法高亮

## 安装

```bash
pnpm add -D @vitepress-extension/demo
```

本仓库内部通过 workspace 协议引用：

```json
{
  "dependencies": {
    "@vitepress-extension/demo": "workspace:*"
  }
}
```

工作区内使用时需要先构建包：`pnpm build:packages`。

## 快速开始

### 1. 注册 markdown-it 插件

```ts
// docs/.vitepress/config.mts
import { defineConfig } from 'vitepress'
import { demoPlugin } from '@vitepress-extension/demo'

export default defineConfig({
  markdown: {
    config(md) {
      // 相对 process.cwd()，即 docs 根目录
      md.use(demoPlugin, { examplesDir: 'examples', extension: '.vue' })
    }
  }
})
```

### 2. 注册组件与样式

```ts
// docs/.vitepress/theme/index.ts
import DefaultTheme from 'vitepress/theme'
import type { Theme } from 'vitepress'
import { createDemoPlugin, configureDemo, type DemoModule } from '@vitepress-extension/demo/runtime'
import '@vitepress-extension/demo/style.css'

// 注册全站示例组件表
configureDemo(
  import.meta.glob<DemoModule>('../../examples/**/*.vue', { eager: true }),
  { dir: 'examples' }
)

export default {
  extends: DefaultTheme,
  enhanceApp({ app }) {
    app.use(createDemoPlugin())
  }
} satisfies Theme
```

### 3. 写示例组件

```vue
<!-- docs/examples/demo/counter.vue -->
<script setup lang="ts">
import { ref } from 'vue'

const count = ref(0)
</script>

<template>
  <div>
    <button type="button" @click="count++">count: {{ count }}</button>
    <button type="button" @click="count = 0">重置</button>
  </div>
</template>
```

### 4. 在 Markdown 里使用

```md
:::demo 一个计数器，点击按钮会增加计数
demo/counter
:::
```

第一行 `:::demo` 后面是描述（支持 Markdown），第二行是 `examplesDir` 下的示例路径（**不带扩展名**），`:::` 结束容器。

## 选项（`demoPlugin`）

| 选项 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `examplesDir` | `string` | `'examples'` | 示例目录，相对 `process.cwd()`（docs 根目录），也可传绝对路径 |
| `extension` | `string` | `'.vue'` | 示例文件扩展名 |
| `componentName` | `string` | `'Demo'` | 生成的组件标签名（必须是 PascalCase） |
| `codeLang` | `string` | `'vue'` | 源码代码块语言，决定 shiki 高亮语法 |

> 改了 `componentName` 就要同步注册：`createDemoPlugin({ componentName: 'VpDemo' })`。

## 组件属性（`Demo`）

| 属性 | 类型 | 说明 |
| --- | --- | --- |
| `path` | `string` | 示例路径（插件写入） |
| `rawSource` | `string` | 编码后的源码，用于复制（插件写入） |
| `description` | `string` | 编码后的描述 HTML（插件写入） |
| `components` | `Record<string, Component>` | 覆盖默认注册表（`createDemo` 使用） |

## 导出

| 导入 | 环境 | 内容 |
| --- | --- | --- |
| `@vitepress-extension/demo` | Node（构建期） | `demoPlugin`、`DemoPluginOptions`、`MarkdownItLike` |
| `@vitepress-extension/demo/runtime` | 浏览器 / SSR | `Demo`、`createDemoPlugin`、`configureDemo`、`createDemo`、`getDemoRegistry`、`DemoProps`、`DemoModule`、`DemoRegistrationOptions` |
| `@vitepress-extension/demo/style.css` | 浏览器 | 默认样式 |

## 工作原理

1. 插件用 `markdown-it-container` 捕获 `:::demo`，把第一段内联内容当作示例路径，读取文件。
2. 把路径段落替换成 `vue` fence（源码进入正常高亮 / 复制流程），并在容器 token 上记录 `sourceFile` / `rawSource`。
3. 渲染出 `<Demo path raw-source description>`，示例源码作为默认插槽。
4. 组件从 `configureDemo` 注册表里按 `path` 取组件渲染；工具栏提供复制与源码展开 / 收起。

## 与 vitepress-react 版的差异

| 方面 | `@mdit-react/demo` | 本包 |
| --- | --- | --- |
| 组件运行时 | React 19 | Vue 3.5（`defineComponent` + `h`） |
| 组件注入 | 插件经 `env.imports` 自动注入 import | 主题 `enhanceApp` 全局注册 |
| 示例扩展名 / 高亮 | `.tsx` / `tsx` | `.vue` / `vue`（均可配置） |

## 常见问题

| 现象 | 原因 / 解决 |
| --- | --- |
| 构建报 `:::demo 找不到示例文件：...` | 路径写错（不含扩展名），或 `examplesDir` 不是相对 docs 根目录的路径 |
| 示例区域显示「未找到示例组件」 | 主题入口没调用 `configureDemo`、glob 路径没覆盖到示例，或示例没有默认导出 |
| `Failed to resolve component: Demo` | 没有注册组件：`app.use(createDemoPlugin())` 或 `app.component('Demo', Demo)` |
| `:::demo 示例路径不合法` | 路径含空格、`@` 等字符；只允许字母、数字、`_`、`.`、`/`、`-` |
| 展开源码时「收起代码」按钮不消失 | 样式没引入，或自定义样式覆盖了 `[hidden]` 规则 |

## 许可证

MIT
