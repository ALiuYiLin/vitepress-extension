import { fileURLToPath } from 'node:url'
import { defineConfig } from 'vitepress'

import { demoPlugin } from '@vitepress-extension/demo'
import { markmapPlugin } from '@vitepress-extension/markmap'
import { mermaidPlugin } from '@vitepress-extension/mermaid'

// GitHub Pages 项目站点部署在 /<repo>/ 子路径下（deploy-docs.yml 传 DOCS_BASE）；
// 本地开发与普通静态托管保持根路径。
const base = process.env.DOCS_BASE || '/'
const withBase = (path: string) =>
  base === '/' ? path : `${base.replace(/\/+$/, '')}${path}`

export default defineConfig({
  lang: 'zh-CN',
  title: 'VitePress Extension',
  description: '一个 VitePress 扩展项目的文档站点，使用 TypeScript 配置。',
  base,
  cleanUrls: true,
  lastUpdated: true,
  head: [
    ['link', { rel: 'icon', type: 'image/svg+xml', href: withBase('/logo.svg') }]
  ],

  markdown: {
    lineNumbers: true,
    config(md) {
      // :::demo —— 读取 examples/ 下的示例组件，渲染示例 + 源码
      md.use(demoPlugin, {
        // 用绝对路径，避免 `vitepress build docs` 这类从仓库根目录执行的命令解析错目录
        examplesDir: fileURLToPath(new URL('../examples', import.meta.url)),
        extension: '.vue'
      })
      // :::mermaid —— Mermaid 图表
      md.use(mermaidPlugin)
      // :::markmap —— Markmap 思维导图
      md.use(markmapPlugin)
    }
  },

  // 与 docs/tsconfig.json 中的 paths 保持一致，便于在 Markdown / 主题代码里使用 @theme 别名。
  vite: {
    resolve: {
      alias: {
        '@theme': fileURLToPath(new URL('./theme', import.meta.url))
      }
    }
  },

  themeConfig: {
    logo: '/logo.svg',

    nav: [
      { text: '指南', link: '/guide/', activeMatch: '/guide/' },
      { text: '插件', link: '/plugins/', activeMatch: '/plugins/' },
      { text: '包列表', link: '/packages' }
    ],

    sidebar: {
      '/guide/': [
        {
          text: '指南',
          items: [
            { text: '介绍', link: '/guide/' },
            { text: '快速开始', link: '/guide/getting-started' },
            { text: '配置', link: '/guide/configuration' }
          ]
        }
      ],
      '/plugins/': [
        {
          text: '插件',
          items: [
            { text: '总览', link: '/plugins/' },
            { text: 'Demo 示例块', link: '/plugins/demo' },
            { text: 'Mermaid 图表', link: '/plugins/mermaid' },
            { text: 'Markmap 思维导图', link: '/plugins/markmap' }
          ]
        }
      ]
    },

    search: {
      provider: 'local',
      options: {
        translations: {
          button: { buttonText: '搜索文档', buttonAriaLabel: '搜索文档' },
          modal: {
            noResultsText: '没有找到结果',
            resetButtonTitle: '清除条件',
            footer: {
              selectText: '选择',
              navigateText: '切换',
              closeText: '关闭'
            }
          }
        }
      }
    },

    outline: { level: [2, 3], label: '本页目录' },
    docFooter: { prev: '上一篇', next: '下一篇' },
    lastUpdated: {
      text: '最后更新于',
      formatOptions: { dateStyle: 'short', timeStyle: 'short' }
    },
    darkModeSwitchLabel: '主题',
    sidebarMenuLabel: '菜单',
    returnToTopLabel: '回到顶部',

    socialLinks: [
      { icon: 'github', link: 'https://github.com/vuejs/vitepress' }
    ],

    footer: {
      message: '基于 MIT 许可证发布',
      copyright: 'Copyright © 2026'
    }
  }
})
