# @vitepress-extension/mermaid

在 VitePress 文档里用 `:::mermaid` 渲染 Mermaid 图表：**Ctrl/Cmd + 滚轮缩放、拖动平移、全屏查看、跟随明暗主题**。

- 包分两半：**Node 侧**的 markdown-it 插件（只输出占位标签）+ **浏览器侧**的 Vue 组件（动态加载 mermaid 渲染 SVG）
- `mermaid` 只在组件挂载后动态 `import()`，不进入文档首屏包
- 服务端渲染输出源码 `<pre>` 占位，客户端渲染完成后替换，无 hydration 警告

## 安装

```bash
pnpm add -D @vitepress-extension/mermaid
```

本仓库内部通过 workspace 协议引用：

```json
{
  "dependencies": {
    "@vitepress-extension/mermaid": "workspace:*"
  }
}
```

工作区内使用时需要先构建包：`pnpm build:packages`。

## 快速开始

### 1. 注册 markdown-it 插件

```ts
// docs/.vitepress/config.mts
import { defineConfig } from 'vitepress'
import { mermaidPlugin } from '@vitepress-extension/mermaid'

export default defineConfig({
  markdown: {
    config(md) {
      md.use(mermaidPlugin)
    }
  }
})
```

### 2. 注册组件与样式

```ts
// docs/.vitepress/theme/index.ts
import DefaultTheme from 'vitepress/theme'
import type { Theme } from 'vitepress'
import { createMermaidPlugin } from '@vitepress-extension/mermaid/runtime'
import '@vitepress-extension/mermaid/style.css'

export default {
  extends: DefaultTheme,
  enhanceApp({ app }) {
    app.use(createMermaidPlugin())
  }
} satisfies Theme
```

### 3. 在 Markdown 里使用

````md
:::mermaid
graph TD
  A[开始] --> B{判断}
  B -->|是| C[结束]
  B -->|否| A
:::
````

容器内就是 mermaid 源码，原样交给组件渲染。

## 选项（`mermaidPlugin`）

| 选项 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `componentName` | `string` | `'Mermaid'` | 生成的组件标签名（必须是 PascalCase） |

> 改了 `componentName` 就要同步注册：`createMermaidPlugin({ componentName: 'VpMermaid' })`。

## 组件属性（`Mermaid`）

| 属性 | 类型 | 说明 |
| --- | --- | --- |
| `code` | `string` | 校验后的 mermaid 源码，组件内部自动 `decodeURIComponent` |

## 交互

| 操作 | 效果 |
| --- | --- |
| `Ctrl` / `Cmd` + 滚轮 | 以指针为中心缩放（0.4× ~ 5×） |
| 拖动 | 平移画布 |
| 「重置」 | 缩放与位移归位 |
| 「全屏」 | 全屏预览（`Esc` 或点遮罩关闭，打开时锁定页面滚动） |
| 切换明暗主题 | 自动重新渲染，颜色跟随主题 |

## 导出

| 导入 | 环境 | 内容 |
| --- | --- | --- |
| `@vitepress-extension/mermaid` | Node（构建期） | `mermaidPlugin`、`MermaidPluginOptions`、`MarkdownItLike` |
| `@vitepress-extension/mermaid/runtime` | 浏览器 / SSR | `Mermaid`、`createMermaidPlugin`、`MermaidRegistrationOptions` |
| `@vitepress-extension/mermaid/style.css` | 浏览器 | 默认样式 |

## 工作原理

1. 插件注册 `mermaid_block` 块规则，捕获 `:::mermaid ... :::`，输出 `<Mermaid code="...">`（源码经 `encodeURIComponent` 编码进属性）。
2. 组件在 `onMounted` 后 `import('mermaid')`，调用 `mermaid.render()` 得到 SVG，用 `innerHTML` 注入。
3. `MutationObserver` 监听 `<html class="dark">`，主题变化时以新主题重新渲染。
4. 全屏用 Vue 内置 `<Teleport to="body">`；卸载时清理监听与 body 样式。

## 与 vitepress-react 版的差异

| 方面 | `@mdit-react/mermaid` | 本包 |
| --- | --- | --- |
| 组件运行时 | React 19（`createPortal`） | Vue 3.5（`Teleport`） |
| 组件注入 | 插件经 `env.imports` 自动注入 import | 主题 `enhanceApp` 全局注册 |
| 事件处理 | React 合成事件 | 原生 DOM 事件（`onPointer*` / `onWheel`） |

## 常见问题

| 现象 | 原因 / 解决 |
| --- | --- |
| 一直显示源码 `<pre>` | 组件没注册（`createMermaidPlugin()`），或 mermaid 渲染失败（看浏览器控制台） |
| `Failed to resolve component: Mermaid` | 主题入口漏了 `app.use(createMermaidPlugin())` |
| 样式错乱 | 漏引入 `@vitepress-extension/mermaid/style.css` |
| `:::mermaid 缺少结束标记 :::` | 容器没有用 `:::` 收尾 |
| 图表在暗色下颜色不对 | 主题跟随基于 `<html class="dark">`，自定义暗色方案需同步该 class |
| 构建提示 mermaid chunk 超过 500kB | 正常现象：mermaid 是懒加载 chunk，不进入首屏 |

## 许可证

MIT
