# 包列表

`packages/` 目录用于存放可复用、可发布的扩展包，由 `pnpm-workspace.yaml` 中的 `packages/*` 纳入 workspace。

## 新增一个包

```bash
# 以 packages/example 为例
mkdir packages/example
```

```json
{
  "name": "@vitepress-extension/example",
  "version": "0.0.0",
  "private": true,
  "type": "module",
  "exports": {
    ".": {
      "types": "./dist/index.d.ts",
      "import": "./dist/index.js"
    }
  },
  "scripts": {
    "build": "tsc -p tsconfig.build.json",
    "typecheck": "tsc --noEmit"
  }
}
```

在 `docs/` 中引用时使用 workspace 协议，pnpm 会自动软链到本地源码：

```bash
pnpm --filter @vitepress-extension/docs add -D @vitepress-extension/example@workspace:*
```

::: info 当前状态
尚未创建任何扩展包，`packages/` 为空目录。新增后此处可以列出各包的名称与用途。
:::
