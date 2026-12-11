---
layout: home

hero:
  name: VitePress Extension
  text: 用 TypeScript 构建 VitePress 扩展
  tagline: pnpm workspace + TypeScript + VitePress，开箱即用的文档与扩展开发骨架
  image:
    src: /logo.svg
    alt: VitePress Extension
  actions:
    - theme: brand
      text: 快速开始
      link: /guide/getting-started
    - theme: alt
      text: 查看指南
      link: /guide/

features:
  - icon: 📦
    title: pnpm workspace
    details: 根目录统一管理依赖与脚本，packages/* 承载可复用的扩展包。
  - icon: 🛠️
    title: TypeScript 全链路
    details: 根目录共享 tsconfig，VitePress 配置与主题均使用 TS 编写并提供类型检查。
  - icon: 📝
    title: 文档即站点
    details: docs 目录即 VitePress 站点，Markdown 内容与自定义主题放在一起维护。
---
