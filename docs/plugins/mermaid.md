# Mermaid 图表

`:::mermaid` 把 Mermaid 源码渲染成可交互的图表：Ctrl/Cmd + 滚轮缩放、拖动平移、全屏查看，主题切换自动重绘。

:::mermaid
graph TD
  A[Markdown] --> B[:::mermaid 容器]
  B --> C[Mermaid 组件]
  C --> D[SVG]
:::

## 用法

````md
:::mermaid
graph TD
  A[开始] --> B{判断}
  B -->|是| C[结束]
  B -->|否| A
:::
````

容器内的内容就是 mermaid 源码，原样交给组件渲染。

## 配置

```ts
// docs/.vitepress/config.mts
import { mermaidPlugin } from '@vitepress-extension/mermaid'

export default defineConfig({
  markdown: {
    config(md) {
      md.use(mermaidPlugin)
    }
  }
})
```

```ts
// docs/.vitepress/theme/index.ts
import { createMermaidPlugin } from '@vitepress-extension/mermaid/runtime'
import '@vitepress-extension/mermaid/style.css'

export default {
  extends: DefaultTheme,
  enhanceApp({ app }) {
    app.use(createMermaidPlugin())
  }
}
```

## 实现要点

- 插件只输出 `<Mermaid code="...">` 占位标签，源码用 `encodeURIComponent` 编码后放在属性里
- 组件在 `onMounted` 后动态 `import('mermaid')`，所以 mermaid 不会进入文档的首次加载
- 服务端渲染时输出源码 `<pre>` 占位，客户端渲染完成后替换为 SVG，不会产生 hydration 警告
- 主题通过 `MutationObserver` 监听 `<html class="dark">`，切换明暗时重新渲染
- 全屏使用 Vue 的 `<Teleport to="body">`，Esc 关闭，打开时锁定 `body` 滚动

## 选项

| 选项 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `componentName` | `string` | `'Mermaid'` | 生成的组件标签名（PascalCase） |

## 常见问题

| 现象 | 原因 / 解决 |
| --- | --- |
| 一直显示源码 `<pre>` | 组件没注册（`createMermaidPlugin()`），或 `mermaid` 渲染失败（控制台有错误） |
| 样式错乱 | 漏引入 `@vitepress-extension/mermaid/style.css` |
| `:::mermaid 缺少结束标记 :::` | 容器没有用 `:::` 收尾 |
| 图表在暗色主题下颜色不对 | 主题监听基于 `<html class="dark">`；自定义暗色方案需同步这个 class |
