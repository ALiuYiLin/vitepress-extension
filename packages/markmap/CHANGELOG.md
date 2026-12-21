# @vitepress-extension/markmap

## 0.2.0

### Minor Changes

- 283931a: 新增全屏预览、与 markmap 官网一致的级别下拉，以及节点主题与布局（形状）选择。
  
  - 右下角工具栏复用 `@markmap/toolbar`，与官网一致提供 Zoom in / Zoom out / Fit to view / Expand all 与 `Level` 下拉；选择级别后调用 `foldToLevel()`，并保留全屏预览图标按钮（`Esc` 退出、焦点循环、恢复页面滚动与焦点）。
  - 右上角新增节点主题 `Classic` / `Cards` / `Minimal` 与形状 `Tree` / `Two-sided` / `Org chart` 切换，通过 `setOptions()` 原地应用 `@markmap/render` 内置主题与布局并重新适配；全屏和明暗切换下保持当前选择。
  - `Markmap` 组件新增 `theme`、`layout` 属性（默认 `classic`、`tree`），并导出 `MarkmapThemeName`、`MarkmapLayoutName` 类型。
  - 修复 `:::markmap` 容器内嵌套列表的相对缩进被提前去掉、导致多层列表被拍平成同级节点的问题。

## 0.1.1

### Patch Changes

- c013dc5: 补齐发布元数据，npm 页面现在能直接跳到源码 / issue：
  
  - `repository`（含 `directory` 指向各自的 `packages/<name>`）、`bugs`、`homepage`、`author`
  - 包内新增 `LICENSE` 文件（MIT），随 tarball 一起发布
  - 显式声明 `publishConfig.access: "public"`（scoped 包默认 restricted）
  
  只有元数据与构建产物变化，API 无改动。
