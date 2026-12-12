# @vitepress-extension/markmap

在 VitePress 文档里用 `:::markmap` 把一段 **Markdown 大纲渲染成思维导图**：拖动平移、滚轮缩放、点击节点折叠，右上角工具栏提供缩放 / 适配视图 / 展开全部，颜色跟随明暗主题。

- 包分两半：**Node 侧**的 markdown-it 插件（只输出占位标签）+ **浏览器侧**的 Vue 组件（动态加载 markmap 渲染 SVG）
- `@markmap/parse`、`@markmap/view`、`@markmap/toolbar` 都是懒加载，不进入文档首屏包
- 服务端渲染输出源码 `<pre>` 占位，客户端就绪后 `fit()` 并隐藏占位

## 安装

```bash
pnpm add -D @vitepress-extension/markmap
```

本仓库内部通过 workspace 协议引用：

```json
{
  "dependencies": {
    "@vitepress-extension/markmap": "workspace:*"
  }
}
```

工作区内使用时需要先构建包：`pnpm build:packages`。

## 快速开始

### 1. 注册 markdown-it 插件

```ts
// docs/.vitepress/config.mts
import { defineConfig } from 'vitepress'
import { markmapPlugin } from '@vitepress-extension/markmap'

export default defineConfig({
  markdown: {
    config(md) {
      md.use(markmapPlugin)
    }
  }
})
```

### 2. 注册组件与样式

```ts
// docs/.vitepress/theme/index.ts
import DefaultTheme from 'vitepress/theme'
import type { Theme } from 'vitepress'
import { createMarkmapPlugin } from '@vitepress-extension/markmap/runtime'
import '@vitepress-extension/markmap/style.css'

export default {
  extends: DefaultTheme,
  enhanceApp({ app }) {
    app.use(createMarkmapPlugin())
  }
} satisfies Theme
```

### 3. 在 Markdown 里使用

````md
:::markmap
# 项目
## 解析
- Markdown
## 渲染
- SVG
:::
````

标题层级与列表层级都会成为节点；容器内容不能为空。

## 组件属性（`Markmap`）

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `code` | `string` | — | 编码后的 Markdown 大纲，组件内部自动 `decodeURIComponent` |
| `height` | `number \| string` | `420` | 画布高度，数字按 px 处理 |
| `toolbar` | `boolean` | `true` | 是否显示缩放 / 折叠工具栏 |
| `foldLevel` | `number` | — | 初始折叠层级；不传则全部展开 |

组件已全局注册，可在 Markdown 里直接覆盖属性：

```md
<Markmap code="..." :height="600" :toolbar="false" />
```

## 选项（`markmapPlugin`）

| 选项 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `componentName` | `string` | `'Markmap'` | 生成的组件标签名（必须是 PascalCase） |

> 改了 `componentName` 就要同步注册：`createMarkmapPlugin({ componentName: 'VpMarkmap' })`。

## 交互

| 操作 | 效果 |
| --- | --- |
| 拖动 | 平移画布 |
| 滚轮 / 缩放按钮 | 缩放 |
| 点击节点圆点 | 折叠 / 展开该分支 |
| 工具栏「适配视图」 | 重新 `fit()` 到容器 |
| 工具栏「展开全部」 | 展开所有被折叠的节点 |
| 切换明暗主题 | 以新配色重建实例 |

## 导出

| 导入 | 环境 | 内容 |
| --- | --- | --- |
| `@vitepress-extension/markmap` | Node（构建期） | `markmapPlugin`、`MarkmapPluginOptions`、`MarkdownItLike` |
| `@vitepress-extension/markmap/runtime` | 浏览器 / SSR | `Markmap`、`createMarkmapPlugin`、`MarkmapRegistrationOptions` |
| `@vitepress-extension/markmap/style.css` | 浏览器 | 默认样式 |

## 工作原理

1. 插件注册 `markmap_block` 块规则，捕获 `:::markmap ... :::`，输出 `<Markmap code="...">`（源码经 `encodeURIComponent` 编码进属性）。
2. 组件在 `onMounted` 后并行加载 `@markmap/parse`、`@markmap/view`、`@markmap/toolbar`，`parse()` 得到树后 `Markmap.create()` 渲染。
3. 下一帧 `fit()` 并标记就绪，隐藏源码占位；工具栏 DOM 挂到右上角容器。
4. 主题、源码、`toolbar`、`foldLevel` 变化时销毁旧实例重建；卸载时 `destroy()` 并清空 SVG / 工具栏。

## 与 vitepress-react 版的差异

| 方面 | `@mdit-react/markmap` | 本包 |
| --- | --- | --- |
| 组件运行时 | React 19（`useEffect` + ref） | Vue 3.5（`onMounted` + `watch` + ref） |
| 组件注入 | 插件经 `env.imports` 自动注入 import | 主题 `enhanceApp` 全局注册 |
| 实例生命周期 | effect 清理函数 | `buildToken` 防竞态 + 卸载清理 |

## 常见问题

| 现象 | 原因 / 解决 |
| --- | --- |
| 一直显示源码 `<pre>` | 组件没注册（`createMarkmapPlugin()`），或动态 import 失败（看控制台） |
| `Failed to resolve component: Markmap` | 主题入口漏了 `app.use(createMarkmapPlugin())` |
| `:::markmap 内容不能为空` | 容器里没有 Markdown 大纲，至少写一个标题或列表 |
| `:::markmap 缺少结束标记 :::` | 容器没有用 `:::` 收尾 |
| 高度为 0 / 不显示 | 容器高度为 0，或曾被 `display:none` 隐藏；`fit()` 会在拿到尺寸后补一次 |
| 工具栏错位 | 漏引入 `@vitepress-extension/markmap/style.css` |

## 许可证

MIT
