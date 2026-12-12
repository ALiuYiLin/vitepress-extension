# vitepress-extension

VitePress 扩展项目：**根目录 = pnpm workspace + TypeScript**，**`docs/` = VitePress + TypeScript**，**`packages/*` = 可发布的扩展包**。

三个扩展包把 [vitepress-react](https://github.com/ALiuYiLin/vitepress-react) 生态里的 Markdown 扩展移植到了 VitePress（Vue）：

| 包 | Markdown 语法 | 能力 |
| --- | --- | --- |
| `@vitepress-extension/demo` | `:::demo 描述` + 示例路径 | 渲染示例组件、可折叠源码、复制按钮 |
| `@vitepress-extension/mermaid` | `:::mermaid` | Mermaid 图表：缩放、平移、全屏、主题跟随 |
| `@vitepress-extension/markmap` | `:::markmap` | Markdown 大纲转思维导图：缩放、折叠、工具栏 |

## 结构

```
vitepress-extension/
├─ package.json             # 根目录：workspace 脚本入口 + 共享 devDependencies
├─ pnpm-workspace.yaml      # workspace 成员：docs、packages/*
├─ tsconfig.json            # 共享基础 TypeScript 配置（各包 extends）
├─ .editorconfig
├─ .gitignore
├─ docs/                    # VitePress 站点（TS 配置 + TS 主题）
│  ├─ package.json          # @vitepress-extension/docs，以 workspace:* 依赖三个扩展包
│  ├─ tsconfig.json         # 继承根 tsconfig，覆盖 .vitepress/**
│  ├─ index.md              # 首页（home layout）
│  ├─ guide/                # 指南
│  ├─ plugins/              # 插件文档（demo / mermaid / markmap）
│  ├─ packages.md           # 包列表
│  ├─ examples/demo/        # :::demo 使用的示例组件（Vue SFC）
│  ├─ public/               # 静态资源（logo.svg）
│  └─ .vitepress/
│     ├─ config.mts         # 站点配置 + 注册 markdown-it 插件
│     └─ theme/
│        ├─ index.ts        # 主题入口：注册组件、示例注册表、样式
│        └─ custom.css      # 品牌色覆盖
└─ packages/
   ├─ demo/                 # :::demo 示例块
   ├─ mermaid/              # :::mermaid 图表
   └─ markmap/              # :::markmap 思维导图
```

## 环境要求

- Node.js `>= 20.19.0`
- pnpm `>= 10`（`packageManager` 锁定为 `pnpm@11.22.0`）

## 命令

| 命令                 | 说明                                                |
| -------------------- | --------------------------------------------------- |
| `pnpm install`       | 安装所有 workspace 依赖                             |
| `pnpm dev`           | 先构建扩展包，再启动文档开发服务器（`pnpm docs:dev`） |
| `pnpm build`         | 先构建扩展包，再构建静态站点到 `docs/.vitepress/dist` |
| `pnpm preview`       | 本地预览构建产物（`pnpm docs:preview`）              |
| `pnpm docs:dev`      | 只启动文档开发服务器（<http://localhost:5173>），不重新构建包 |
| `pnpm docs:build`    | 只构建文档站点（需先 `pnpm build:packages`）          |
| `pnpm docs:preview`  | 只预览文档构建产物                                   |
| `pnpm docs:typecheck`| 只对文档站点做类型检查                               |
| `pnpm build:packages`| 只构建 `packages/*`（tsc → `dist`）                 |
| `pnpm dev:packages`  | 监听 `packages/*` 源码，`tsc --watch` 输出到 `dist`  |
| `pnpm typecheck`     | 递归执行所有 workspace 包的类型检查                  |

端口被占用时直接追加参数即可：`pnpm docs:dev --port 5174`、`pnpm docs:preview --port 4826`
（注意 VitePress 的 `preview` 不会自动换端口，冲突时会直接报 `EADDRINUSE`）。

## 包的形态

每个包都是「构建期插件 + 运行时组件」两半，只依赖 TypeScript 编译（无额外打包器）：

```
packages/<name>/
├─ package.json          # exports: "."（markdown-it 插件）/ "./runtime"（Vue 组件）/ "./style.css"
├─ tsconfig.json         # 继承根 tsconfig，输出 ESM + d.ts 到 dist
└─ src/
   ├─ build/index.ts     # markdown-it 插件（Node 侧），输出占位组件标签
   ├─ runtime/index.ts   # Vue 组件（defineComponent + h），SSR 安全
   └─ runtime/style.css  # 样式（VitePress CSS 变量）
```

- **插件侧**只输出 `<Demo>` / `<Mermaid>` / `<Markmap>` 占位标签，源码用 `encodeURIComponent` 放进属性。
- **组件侧**在主题 `enhanceApp` 里全局注册（`create*Plugin()`），因此页面无需写 `<script>`。
- 图表类组件在 `onMounted` 后才动态 `import()` 库，SSR 输出源码占位，不产生 hydration 警告。
- 插件签名使用结构化的 `MarkdownItLike`，避免绑定 `@types/markdown-it` 的 CJS/ESM 双套声明。

## 技术选型

- **VitePress 1.6**：当前稳定版（`2.x` 仍为 alpha），配合 Vue 3.5。
- **TypeScript 5.9**：与 VitePress / Vue 工具链兼容。
- **pnpm workspace**：`docs` 与 `packages/*` 统一依赖管理，扩展包通过 `workspace:*` 被文档站点引用。
- **markdown-it-container**（demo）、**mermaid 11**、**markmap 1.1**。
- **主题**：`docs/.vitepress/theme/index.ts` 继承默认主题、注册组件，`custom.css` 覆盖 `--vp-c-brand-*` 品牌色。
- **搜索**：内置本地搜索（`search.provider: 'local'`），无需外部服务。

## 验证

构建后可用任意静态服务器预览；本仓库验证过：

- `pnpm typecheck`、`pnpm build` 全绿
- 浏览器实测：demo 示例可交互、复制源码、展开/收起；mermaid 渲染 + 全屏 + Esc 关闭 + 暗色重绘；markmap 渲染 + 工具栏 + 暗色重绘
