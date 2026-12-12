import DefaultTheme from 'vitepress/theme'
import type { Theme } from 'vitepress'

import {
  configureDemo,
  createDemoPlugin,
  type DemoModule
} from '@vitepress-extension/demo/runtime'
import { createMarkmapPlugin } from '@vitepress-extension/markmap/runtime'
import { createMermaidPlugin } from '@vitepress-extension/mermaid/runtime'

import '@vitepress-extension/demo/style.css'
import '@vitepress-extension/mermaid/style.css'
import '@vitepress-extension/markmap/style.css'

import './custom.css'

// 注册全站示例组件表；`dir` 需与 demoPlugin 的 examplesDir 最后一段一致。
configureDemo(
  import.meta.glob<DemoModule>('../../examples/**/*.vue', { eager: true }),
  { dir: 'examples' }
)

const theme: Theme = {
  extends: DefaultTheme,
  enhanceApp({ app }) {
    // 注册 `:::demo` / `:::mermaid` / `:::markmap` 生成的组件
    app.use(createDemoPlugin())
    app.use(createMermaidPlugin())
    app.use(createMarkmapPlugin())
  }
}

export default theme
