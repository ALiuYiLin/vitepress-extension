# Markmap 思维导图

`:::markmap` 把一段 Markdown 大纲渲染成思维导图：拖动平移、滚轮缩放、点击节点折叠，右上角工具栏提供缩放、适配视图、展开全部。

:::markmap
# vitepress-extension
## 编译
- Markdown
- markdown-it 插件
## 渲染
- Vue 组件
- SSR
## 交互
- 缩放
- 折叠
:::

## 用法

````md
:::markmap
# 项目
## 解析
- Markdown
## 渲染
- SVG
:::
````

标题层级和列表层级都会成为节点，内容不能为空。

## 配置

```ts
// docs/.vitepress/config.mts
import { markmapPlugin } from '@vitepress-extension/markmap'

export default defineConfig({
  markdown: {
    config(md) {
      md.use(markmapPlugin)
    }
  }
})
```

```ts
// docs/.vitepress/theme/index.ts
import { createMarkmapPlugin } from '@vitepress-extension/markmap/runtime'
import '@vitepress-extension/markmap/style.css'

export default {
  extends: DefaultTheme,
  enhanceApp({ app }) {
    app.use(createMarkmapPlugin())
  }
}
```

## 组件属性

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `code` | `string` | — | 插件写入的编码后 Markdown，自动解码 |
| `height` | `number \| string` | `420` | 画布高度，数字按 px 处理 |
| `toolbar` | `boolean` | `true` | 是否显示缩放 / 折叠工具栏 |
| `foldLevel` | `number` | — | 初始折叠层级；不传则全部展开 |

在 Markdown 里可以直接覆盖，例如 `<Markmap code="..." :height="600" />`（组件已全局注册）。

## 实现要点

- 插件只输出 `<Markmap code="...">`，源码 `encodeURIComponent` 编码
- 组件 `onMounted` 后动态加载 `@markmap/parse`、`@markmap/view`、`@markmap/toolbar`
- 服务端渲染输出源码占位，客户端就绪后 `fit()` 并隐藏占位
- `colorScheme` 跟随 `<html class="dark">` 切换，切换时重建实例
- 卸载时 `destroy()` 并清空 `svg` / 工具栏 DOM，避免内存泄漏

## 常见问题

| 现象 | 原因 / 解决 |
| --- | --- |
| 一直显示源码 `<pre>` | 组件没注册（`createMarkmapPlugin()`），或动态 import 失败 |
| `:::markmap 内容不能为空` | 容器里没有 Markdown 大纲 |
| `:::markmap 缺少结束标记 :::` | 容器没有用 `:::` 收尾 |
| 高度为 0 / 不显示 | 容器高度为 `0`，或外层用 `display:none` 隐藏过；`fit()` 会在拿到尺寸后补一次 |
| 工具栏错位 | 漏引入 `@vitepress-extension/markmap/style.css` |
