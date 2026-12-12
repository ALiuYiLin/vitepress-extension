# 快速开始

## 环境要求

- Node.js >= 20.19.0
- pnpm >= 10

## 安装依赖

```bash
pnpm install
```

## 启动开发服务器

```bash
pnpm dev
```

它会先执行 `pnpm build:packages` 编译 `packages/*`，再启动文档站点，默认地址为 `http://localhost:5173`，修改 Markdown、主题或扩展包源码都需要重新构建包（或直接用 `pnpm -r --filter "./packages/*" dev` 开 watch）。

## 编写内容

在 `docs/` 下新建 `.md` 文件即可成为页面，例如 `docs/guide/configuration.md` 对应 `/guide/configuration`。
需要在侧边栏显示时，同步更新 `docs/.vitepress/config.mts` 中的 `themeConfig.sidebar`。

## 构建与预览

```bash
pnpm build
pnpm preview
```

产物输出到 `docs/.vitepress/dist`，可直接部署到任意静态托管服务。

::: tip 提示
`cleanUrls: true` 已开启，构建产物中的链接不会带 `.html` 后缀。部署到静态服务器时请确认其支持无后缀路由。
:::
