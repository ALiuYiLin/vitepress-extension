# vitepress-extension

一个 VitePress 扩展项目的初始化骨架：**根目录 = pnpm workspace + TypeScript**，**`docs/` = VitePress + TypeScript**。

## 结构

```
vitepress-extension/
├─ package.json            # 根目录：workspace 脚本入口 + 共享 devDependencies
├─ pnpm-workspace.yaml     # workspace 成员：docs、packages/*
├─ tsconfig.json           # 共享基础 TypeScript 配置（各包 extends）
├─ .editorconfig
├─ .gitignore
├─ docs/                   # VitePress 站点（TS 配置 + TS 主题）
│  ├─ package.json         # @vitepress-extension/docs
│  ├─ tsconfig.json        # 继承根 tsconfig，覆盖 .vitepress/**
│  ├─ index.md             # 首页（home layout）
│  ├─ guide/               # 指南页面
│  ├─ packages.md          # 包列表说明
│  ├─ public/              # 静态资源（logo.svg）
│  └─ .vitepress/
│     ├─ config.mts        # 站点配置（TypeScript）
│     └─ theme/
│        ├─ index.ts       # 主题入口，继承 DefaultTheme
│        └─ custom.css     # 品牌色覆盖
└─ packages/               # 可发布的扩展包（暂为空，按需新增）
```

## 环境要求

- Node.js `>= 20.19.0`
- pnpm `>= 10`（`packageManager` 锁定为 `pnpm@11.22.0`）

## 命令

| 命令              | 说明                                        |
| ----------------- | ------------------------------------------- |
| `pnpm install`    | 安装所有 workspace 依赖                     |
| `pnpm dev`        | 启动文档开发服务器（<http://localhost:5173>） |
| `pnpm build`      | 构建静态站点到 `docs/.vitepress/dist`       |
| `pnpm preview`    | 本地预览构建产物（<http://localhost:4173>）  |
| `pnpm typecheck`  | 递归执行各 workspace 包的类型检查            |

## 技术选型

- **VitePress 1.6**：当前稳定版（`2.x` 仍为 alpha），配合 Vue 3.5。
- **TypeScript 5.9**：与 VitePress / Vue 工具链兼容；配置与主题均为 TS。
- **pnpm workspace**：`docs` 与 `packages/*` 统一依赖管理，扩展包通过 `workspace:*` 被文档站点引用。
- **主题**：`docs/.vitepress/theme/index.ts` 继承默认主题，`custom.css` 覆盖 `--vp-c-brand-*` 品牌色。
- **搜索**：内置本地搜索（`search.provider: 'local'`），无需外部服务。

## 后续扩展

新增扩展包时，在 `packages/<name>/` 下创建自己的 `package.json` / `tsconfig.json`，`packages/*` 会自动被 workspace 收录；文档站点用 `workspace:*` 依赖它即可实时调试。
