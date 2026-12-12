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
| `pnpm changeset`     | 记录一次待发布改动（选 bump 类型 + 写 changelog 说明） |
| `pnpm changeset:status` | 只读预览：哪些包会被升到哪个版本                  |

端口被占用时直接追加参数即可：`pnpm docs:dev --port 5174`、`pnpm docs:preview --port 4826`
（注意 VitePress 的 `preview` 不会自动换端口，冲突时会直接报 `EADDRINUSE`）。

## 发布（GitHub Actions + npm Trusted Publishing）

发布链路：**changesets v3 + npm Trusted Publishing（OIDC）**，仓库里不存任何 npm token。

```
push/merge 到 main
   └─ Release workflow（.github/workflows/release.yml）
        ├─ 有 pending changeset → 开 / 更新 “Version Packages” PR
        │     （只改 version + CHANGELOG + 删除已消费的 changeset）
        └─ 没有 changeset 但版本未发布 → 类型检查 → 构建 → 打包 tarball
              → OIDC 发布到 npm + 推 git tag + 创建 GitHub Release
```

- `select-mode` / `version` / `pack` 三个 job 都没有 `id-token`，只有真正发布的 `publish` job 才有
  `id-token: write` 与 `contents: write`。
- 发布的是 `pnpm pack` 出来的 tarball（`dist/` 由 `pack` job 现场构建，不进仓库）。
- 依赖 `changesets/action@v2` 的 4 个子 action；本地只需 `pnpm changeset`。

### 一次性准备（仓库 / npm 端）

| 位置 | 设置 |
| --- | --- |
| npm 包设置 → Trusted Publisher | GitHub 仓库 `<owner>/<repo>` + Workflow 文件名 `release.yml`（必须与文件名一致；若指定了 Environment，需给 publish job 加 `environment`） |
| GitHub → Settings → Actions → General | 勾选 “Allow GitHub Actions to create and approve pull requests”（version job 要开 PR）。开不了的话，把带 `repo` 权限的 PAT 存成 `CHANGESETS_TOKEN`，工作流会自动优先使用它 |
| GitHub → Settings → Pages | Source 选 “GitHub Actions”（`deploy-docs.yml` 用，可选）。也可把 PAT 存成 `PAGES_TOKEN`，工作流会自动带 `enablement` 让 action 自建站点 |

三个包 `@vitepress-extension/{demo,mermaid,markmap}` 已在 npm 上以 `0.1.0` 发布并配置好 Trusted Publisher，
所以 CI 可以直接发新版本。

> **全新的包名要注意**：npm 的 OIDC **不能创建尚不存在的包名**。以后再新增包时，需要先手工
> `npm publish`（或用 token 发一次），再在包里配置 Trusted Publisher。

### 日常发布流程

```bash
git switch -c feat/xxx
# …改代码…
pnpm changeset          # 选包 + bump 类型 + 写说明
git add -A && git commit -m "feat: xxx"
# push → 开 PR → CI 通过 → 合并
```

合并后 Release 会自动开 Version Packages PR，**再合并它**才会发布到 npm。
本地不要执行 `changeset version` / `changeset publish`，除非你在排查发布问题。

### 工作流一览

| 文件 | 触发 | 作用 |
| --- | --- | --- |
| `.github/workflows/ci.yml` | PR / 手动 | `build:packages` → `typecheck` → `docs:build` → `npm pack --dry-run` 产物自检，job 名 `test` 可设为 required check |
| `.github/workflows/release.yml` | push main / 手动 | 版本 PR → 打包 → OIDC 发布 |
| `.github/workflows/deploy-docs.yml` | push main（`docs/**` 等）/ 手动 | 构建文档站并部署到 GitHub Pages（`DOCS_BASE=/<repo>/`） |

### 故障排查

| 现象 | 原因 | 处理 |
| --- | --- | --- |
| `test` 报 `Cannot find module '@vitepress-extension/*/runtime'` | 类型检查跑在构建之前；docs 解析的是 `packages/*/dist` 里的 d.ts，干净 runner 上还没有 dist | 工作流已固定为「先 `build:packages` 再 `typecheck`」。本地复现：删掉 `packages/*/dist` 后直接 `pnpm typecheck` 一定会挂 |
| Release 的 `Version packages` 没有产出 PR | 仓库关了 “Allow GitHub Actions to create and approve pull requests”（日志：`GitHub Actions is not permitted to create or approve pull requests`），或 token 被降权（`Resource not accessible by integration`） | 开仓库开关，或配置 `CHANGESETS_TOKEN`（PAT，`repo` 权限） |
| `Build docs` 报 `Get Pages site failed ... Not Found` | 仓库没有启用 Pages 站点 | Settings → Pages → Source 选 “GitHub Actions”，或配置 `PAGES_TOKEN`（PAT）让 `configure-pages` 用 `enablement` 自建 |
| `configure-pages` 报 enablement 需要非 GITHUB_TOKEN | `enablement` 官方要求 PAT / App token，默认 GITHUB_TOKEN 不满足 | 用 `PAGES_TOKEN`，或直接手动开 Pages |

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
- **changesets 3**：版本与 CHANGELOG 由 changesets 管理，CI 用 `changesets/action@v2` + npm OIDC 发布。
- **主题**：`docs/.vitepress/theme/index.ts` 继承默认主题、注册组件，`custom.css` 覆盖 `--vp-c-brand-*` 品牌色。
- **搜索**：内置本地搜索（`search.provider: 'local'`），无需外部服务。

## 验证

构建后可用任意静态服务器预览；本仓库验证过：

- `pnpm typecheck`、`pnpm build` 全绿
- 浏览器实测：demo 示例可交互、复制源码、展开/收起；mermaid 渲染 + 全屏 + Esc 关闭 + 暗色重绘；markmap 渲染 + 工具栏 + 暗色重绘
- 三个 workflow 的 YAML 结构与 action 版本已校验（`changesets/action@v2` 的 select-mode / version / pack / publish 子 action 真实存在）
