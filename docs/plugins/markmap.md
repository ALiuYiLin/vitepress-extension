# Markmap 思维导图

`:::markmap` 把一段 Markdown 大纲渲染成思维导图：拖动平移、滚轮缩放、点击节点折叠。右上角可切换节点主题（`Classic` / `Cards` / `Minimal`）与排布形状（`Tree` / `Two-sided` / `Org chart`），右下角工具栏提供缩放、适配视图、展开全部、与 markmap 官网一致的 `Level` 级别下拉以及全屏预览。

:::markmap
# vitepress-extension
## 编译
- Markdown
  - markdown-it 插件
- 主题
  - Classic
  - Cards
## 渲染
- Vue 组件
  - 交互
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
  - markdown-it 插件
## 渲染
- SVG
  - 交互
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
| `toolbar` | `boolean` | `true` | 是否显示右上角主题 / 形状选择与右下角工具栏 |
| `foldLevel` | `number` | — | 初始折叠层级；不传则全部展开 |
| `theme` | `'classic' \| 'cards' \| 'minimal'` | `'classic'` | 节点样式主题：下划线节点 / 圆角卡片 / 纯文本细线 |
| `layout` | `'tree' \| 'two-sided' \| 'org-chart'` | `'tree'` | 节点排布形状：向右树形 / 双向居中 / 自顶向下组织图 |

在 Markdown 里可以直接覆盖，例如 `<Markmap code="..." :height="600" theme="cards" layout="two-sided" />`（组件已全局注册）。

## 交互

| 操作 | 效果 |
| --- | --- |
| 拖动 | 平移画布 |
| 滚轮 / 缩放按钮 | 缩放 |
| 点击节点圆点 | 折叠 / 展开该分支 |
| 工具栏 `Zoom in` / `Zoom out` | 放大 / 缩小 |
| 工具栏 `Fit to view` | 重新适配到容器大小 |
| 工具栏 `Expand all` | 展开所有被折叠的分支；没有折叠节点时禁用 |
| 工具栏 `Level` 下拉的 `1..N` | 一键折叠到第 N 级；根节点为第 0 级，N 越大展示越深，N 由大纲深度生成；选择后下拉恢复显示 `Level`，可用 `Expand all` 全部展开 |
| 工具栏全屏图标 | 进入 / 退出全屏预览，也可按 `Esc` 退出；退出后恢复页面滚动与焦点 |
| 右上角「主题」`Classic` / `Cards` / `Minimal` | 切换下划线、圆角卡片、纯文本细线节点样式 |
| 右上角「形状」`Tree` / `Two-sided` / `Org chart` | 切换向右树形、双向居中、自顶向下组织图布局 |
| 切换明暗主题 | 以新配色重建实例，保留当前主题、形状选择与全屏状态 |

## 实现要点

- 插件只输出 `<Markmap code="...">`，源码 `encodeURIComponent` 编码
- 组件 `onMounted` 后动态加载 `@markmap/parse`、`@markmap/view`、`@markmap/render`，需要工具栏时再加载 `@markmap/toolbar`
- 服务端渲染输出源码占位，客户端就绪后 `fit()` 并隐藏占位
- 右下角工具栏复用官方 `@markmap/toolbar` 的 `zoom-in` / `zoom-out` / `fit` / `expand-all` / `fold-level`，`Level` 下拉调用 `foldToLevel()`，并在末尾追加全屏图标按钮
- 右上角主题 / 形状选择由组件用 Vue 渲染，点击后把 `@markmap/render` 的内置主题与布局通过 `setOptions()` 原地切换并重新 `fit()`，不清空折叠状态
- 全屏预览把画布 `Teleport` 到 `body` 并固定铺满视口，锁定页面滚动、把焦点移入对话框；退出或卸载时恢复滚动与焦点
- `colorScheme` 跟随 `<html class="dark">` 切换，切换时重建实例并保留当前主题、形状选择
- 卸载时 `destroy()` 并清空 `svg` / 工具栏 DOM，避免内存泄漏

## 常见问题

| 现象 | 原因 / 解决 |
| --- | --- |
| 一直显示源码 `<pre>` | 组件没注册（`createMarkmapPlugin()`），或动态 import 失败 |
| `:::markmap 内容不能为空` | 容器里没有 Markdown 大纲 |
| `:::markmap 缺少结束标记 :::` | 容器没有用 `:::` 收尾 |
| 高度为 0 / 不显示 | 容器高度为 `0`，或外层用 `display:none` 隐藏过；`fit()` 会在拿到尺寸后补一次 |
| 工具栏错位 | 漏引入 `@vitepress-extension/markmap/style.css` |
