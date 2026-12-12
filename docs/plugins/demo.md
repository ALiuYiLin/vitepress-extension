# Demo 示例块

`:::demo` 把 `examples/` 下的一个示例组件渲染到文档里，并附带可折叠的源码和复制按钮。

:::demo 一个计数器，点击按钮会增加计数，展开源码可以看到 `examples/demo/counter.vue`
demo/counter
:::

## 用法

```md
:::demo 一个计数器，点击按钮会增加计数
demo/counter
:::
```

- 第一行 `:::demo` 后面是描述（支持 Markdown，会渲染成 HTML）
- 第二行是 `examplesDir` 下的示例路径，**不带扩展名**
- `:::` 结束容器

## 示例组件

示例文件位于 `docs/examples/`，是普通的 Vue 单文件组件：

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

## 注册示例注册表

包本身无法 glob 你的示例目录，必须在主题入口用 `configureDemo` 注册一次：

```ts
// docs/.vitepress/theme/index.ts
import { configureDemo, type DemoModule } from '@vitepress-extension/demo/runtime'

configureDemo(
  import.meta.glob<DemoModule>('../../examples/**/*.vue', { eager: true }),
  { dir: 'examples' }
)
```

- `import.meta.glob` 的路径相对**当前文件**（主题入口在 `docs/.vitepress/theme/`）
- `dir` 是 `examplesDir` 的最后一段，用于把 glob 路径归一化成 `demo/counter`
- 没注册时示例区域会显示「未找到示例组件」

需要多个示例目录或独立注册表时，用 `createDemo(modules, options)` 得到自己的 `Demo` 组件，再按组件名覆盖注册即可；页面显式导入同名组件时以显式导入为准。

## 选项

| 选项 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `examplesDir` | `string` | `'examples'` | 示例目录，相对 `process.cwd()`（即 docs 根目录），也可传绝对路径 |
| `extension` | `string` | `'.vue'` | 示例文件扩展名 |
| `componentName` | `string` | `'Demo'` | 生成的组件标签名（PascalCase） |
| `codeLang` | `string` | `'vue'` | 源码代码块语言，决定 shiki 高亮语法 |

::: warning 路径安全
示例路径必须匹配 `^[\w./-]+$` 且解析后仍在 `examplesDir` 内，防止 `../` 越界读取。
:::

## 常见问题

| 现象 | 原因 / 解决 |
| --- | --- |
| 构建报 `:::demo 找不到示例文件：...` | 路径写错（不含扩展名），或 `examplesDir` 不是相对 docs 根目录的路径 |
| 示例区域显示「未找到示例组件」 | 主题入口没调用 `configureDemo`，glob 路径没覆盖到示例，或示例没有默认导出 |
| `Failed to resolve component: Demo` | 没注册组件：`app.use(createDemoPlugin())` 或 `app.component('Demo', Demo)` |
| `:::demo 示例路径不合法` | 路径里出现了空格、`@` 等字符；只允许字母、数字、`_`、`.`、`/`、`-` |
