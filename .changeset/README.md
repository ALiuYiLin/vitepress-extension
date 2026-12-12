# Changesets

这个目录存放 `vitepress-extension` 待发布的 [changesets](https://github.com/changesets/changesets)。
`version` 字段与 `CHANGELOG.md` 由 changesets 维护，不要手改。

发布只通过 GitHub Actions 的 [Release](../.github/workflows/release.yml) 工作流，
本地不要执行 `changeset version` / `changeset publish`：push 带 changeset 的提交后，
CI 会开 / 更新 Version Packages PR，合并后自动用 npm Trusted Publishing（OIDC）发布。

## 日常命令

- `pnpm changeset` — 记录一次改动（选 bump 类型 + 写说明），说明会成为 changelog 条目。
- `pnpm changeset:status` — 只读检查：哪些包会被升级到哪个版本，不改任何文件。
- `pnpm changeset:version` — 消费待发布的 changeset：改 `version`、写 `CHANGELOG.md`、删除已消费的
  `.changeset/*.md`。由 release 工作流的 version job 执行。
- `pnpm changeset:publish` — 发布当前 `package.json` 里的版本并打 git tag（会先构建 `packages/*`）。
  由 release 工作流的 publish job 以打包产物方式执行。

## 版本策略

- 三个包（`demo` / `mermaid` / `markmap`）互相独立，各自按 semver 走。
- `docs` 与根包是 `private: true`，不会被版本化或发布（`privatePackages.version/tag = false`）。
- 依赖关系用 `workspace:*`，changesets 不会改它的范围，`pnpm-lock.yaml` 因此不需要跟着版本号变动。
