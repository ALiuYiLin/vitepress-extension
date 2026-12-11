# 配置

## 站点配置

站点配置位于 `docs/.vitepress/config.mts`，通过 `defineConfig` 获得完整的类型提示：

```ts
import { defineConfig } from 'vitepress'

export default defineConfig({
  lang: 'zh-CN',
  title: 'VitePress Extension',
  cleanUrls: true,
  themeConfig: {
    nav: [{ text: '指南', link: '/guide/' }],
    search: { provider: 'local' }
  }
})
```

## 自定义主题

主题入口是 `docs/.vitepress/theme/index.ts`，它继承默认主题并加载额外样式：

```ts
import DefaultTheme from 'vitepress/theme'
import type { Theme } from 'vitepress'
import './custom.css'

const theme: Theme = {
  extends: DefaultTheme
}

export default theme
```

品牌色等 CSS 变量在 `docs/.vitepress/theme/custom.css` 中覆盖。

## 类型检查

`docs/tsconfig.json` 继承根目录的 `tsconfig.json`，并通过 `include` 覆盖 `.vitepress` 下的 `*.ts`、`*.mts` 与 `*.vue`：

```bash
pnpm typecheck
```

当前资源包依赖 `tsc` 完成检查；如果后续引入 `.vue` 单文件组件，可再加装 `vue-tsc` 并将脚本改为
`vue-tsc --noEmit`。
