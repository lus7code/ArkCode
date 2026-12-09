# Art Design Pro 主题改造架构与上游升级维护指南

本文档说明本次前端视觉改造的隔离架构，以及当上游 `Wei-Shaw/sub2api` 发布新版本时，如何**零重复造轮子**地将 Art Design Pro 皮肤无损迁移到新版代码中。

---

## 一、隔离架构总览（为什么更新几乎零冲突？）

全部视觉代码与升级工具均位于受 Git 追踪、不与上游冲突的独立路径：
- `frontend/src/theme/Ark-Theme/`：完整 Art Design Pro 主题引擎、样式、图表插件、主题抽屉、分栏登录页与本指南
- `tools/Ark-Theme-sync.mjs`：零依赖一键校验 / 注入 / 导出 / 还原脚本

上游文件**仅保留 6 处极简挂载点**与 1 个 `echarts` 依赖（均带 `[Ark-Theme:start]` / `[Ark-Theme:end]` 标记）：

| 文件 | 改动说明 | 行数 |
| --- | --- | --- |
| `frontend/src/main.ts` | 引入并调用 `setupArtTheme()` | +4 行 |
| `frontend/src/App.vue` | 挂载 `<ArtSettingsDrawer />` | +4 行 |
| `frontend/tailwind.config.js` | 将 `primary` 与 `dark` 色板映射到 CSS 变量 | 仅色板段 |
| `frontend/src/components/layout/AuthLayout.vue` | 委托给 `ArtAuthLayout.vue`（保持原有插槽不变） | 极简代理 |
| `frontend/vite.config.ts` | 注册 `artDesignOverlayPlugin`（编译期透明接管 13 个重写首页/卡片/图表/仪表盘组件） | +8 行 |
| `frontend/tsconfig.node.json` | 将 `vite-overlay.ts` 加入 Node TS 项目列表 | +1 行 |
| `frontend/package.json` / `pnpm-lock.yaml` | 新增依赖 `echarts` | +1 依赖 |

---

## 二、版本更新方案 A：Git 上游合并工作流（推荐长期维护）

> 关键点：直接 `git init` 后提交会产生孤立历史，合并上游时会报 `unrelated histories`。正确做法是先把 `HEAD` 对齐到当前目录对应的官方基线版本（例如 `v0.2.27`），再把你的 `Ark-Theme` 作为干净提交落在 `main` 上，之后每次升级直接 `git merge <新标签>` 即可！

### 1. 首次初始化（对齐官方基线共享祖先）
```bash
cd /Users/h17net/Develop/Project/sub2api

git init
git remote add upstream https://github.com/Wei-Shaw/sub2api.git
git fetch upstream --tags

# 对齐官方基线提交（不修改工作区任何文件），直接以 main 作为 Ark-Theme 主分支
git reset --mixed v0.2.27
git branch -M main

git add frontend/src/theme/Ark-Theme frontend/vite.Ark-Theme-overlay.ts \
  tools/Ark-Theme-sync.mjs \
  frontend/src/main.ts frontend/src/App.vue \
  frontend/tailwind.config.js frontend/src/components/layout/AuthLayout.vue \
  frontend/vite.config.ts frontend/tsconfig.node.json \
  frontend/package.json frontend/pnpm-lock.yaml
git commit -m "feat(theme): add non-invasive Ark-Theme overlay"
```
> 绑定私人仓库备份：`git remote add origin <你的仓库地址>` 并 `git push -u origin main`。

### 2. 日后官方发布新版本（例如 `v0.2.29` 或 `upstream/main`）时
```bash
# 1) 同步官方最新代码与标签，查看最新版本号
git fetch upstream --tags
git tag -l --sort=-v:refname | head -n 5

# 2) 直接在 main 合并目标版本（推荐合并正式 Tag，最稳）
git checkout main
git merge v0.2.29                   # 或 git merge upstream/main

# 3) 校验 6 处挂载点是否完好（若合并时某处被覆盖，apply 自动补齐）
node tools/Ark-Theme-sync.mjs check || node tools/Ark-Theme-sync.mjs apply

# 4) 重新编译前端 + 嵌入后端（Linux amd64 交叉编译）
cd frontend && pnpm install --no-frozen-lockfile --ignore-scripts && pnpm run build
cd ../backend
VERSION="$(./scripts/resolve-version.sh)"
CGO_ENABLED=0 GOOS=linux GOARCH=amd64 go build -tags embed -trimpath -ldflags="-s -w -X main.Version=${VERSION}" -o sub2api ./cmd/server

# 5) 推送到个人仓库
cd .. && git push origin main
```

---

## 三、版本更新方案 B：下载官方源码压缩包（一键重套皮肤）

### 1. 导出独立主题包到项目外
```bash
node tools/Ark-Theme-sync.mjs export ../sub2api-Ark-Theme-pack
```

### 2. 下载并解压新版 `sub2api` 后一键套皮
```bash
node ../sub2api-Ark-Theme-pack/Ark-Theme-sync.mjs apply /path/to/new-sub2api
node ../sub2api-Ark-Theme-pack/Ark-Theme-sync.mjs check /path/to/new-sub2api
```
随后按官方编译命令构建前端与后端即可。
