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
      text: 插件文档
      link: /plugins/

features:
  - icon: 📦
    title: pnpm workspace
    details: 根目录统一管理依赖与脚本，packages/* 承载可复用的扩展包。
  - icon: 🛠️
    title: TypeScript 全链路
    details: 根目录共享 tsconfig，VitePress 配置、主题与扩展包均使用 TS 并做类型检查。
  - icon: 🧩
    title: 三个 Markdown 插件
    details: :::demo 示例块、:::mermaid 图表、:::markmap 思维导图，全部适配 VitePress + Vue。
  - icon: 📝
    title: 文档即站点
    details: docs 目录即 VitePress 站点，Markdown 内容与自定义主题放在一起维护。
---
