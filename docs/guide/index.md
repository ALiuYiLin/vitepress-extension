# 介绍

这是 `vitepress-extension` 的文档目录，由 VitePress 驱动，配置与主题均使用 TypeScript 编写。

## 目录约定

| 路径                        | 说明                                     |
| --------------------------- | ---------------------------------------- |
| `package.json`              | 根目录，pnpm workspace 与共享 TypeScript 配置 |
| `pnpm-workspace.yaml`       | workspace 成员：`docs`、`packages/*`      |
| `tsconfig.json`             | 共享的基础 TypeScript 配置                |
| `docs/`                     | VitePress 站点（Markdown + 主题）        |
| `docs/.vitepress/config.mts` | 站点与主题配置                          |
| `docs/.vitepress/theme/`    | 自定义主题入口与样式                     |
| `packages/`                 | 可发布的扩展包（按需新增）               |

## 常用命令

在仓库根目录执行：

```bash
pnpm install       # 安装所有 workspace 依赖
pnpm dev           # 启动文档开发服务器（http://localhost:5173）
pnpm build         # 构建静态站点到 docs/.vitepress/dist
pnpm preview       # 预览构建产物（http://localhost:4173）
pnpm typecheck     # 对所有 workspace 包做类型检查
```
