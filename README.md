<div align="center">

# ArkCode · Ark-Theme

**基于 Sub2API 的现代化无侵入前端主题发行分支**

[![Upstream](https://img.shields.io/badge/Upstream-Sub2API%20v0.2.28-5D87FF.svg)](https://github.com/Wei-Shaw/sub2api)
[![Branch](https://img.shields.io/badge/Branch-Ark--Theme-B48DF3.svg)](https://github.com/lus7code/ArkCode/tree/Ark-Theme)
[![Vue](https://img.shields.io/badge/Vue-3.5-4FC08D.svg)](https://vuejs.org/)
[![ECharts](https://img.shields.io/badge/ECharts-6.1-AA314D.svg)](https://echarts.apache.org/)
[![Go](https://img.shields.io/badge/Go-1.27-00ADD8.svg)](https://go.dev/)

</div>

---

## 简介

`Ark-Theme` 是 [ArkCode](https://github.com/lus7code/ArkCode) 基于上游 [Wei-Shaw/sub2api](https://github.com/Wei-Shaw/sub2api) 打造的长期维护主题分支：

- **保留完整能力**：不改动上游后端逻辑、路由结构、权限体系与菜单层级，100% 兼容 `sub2api` 原有功能与 API。
- **全面重塑前端体验**：吸收 Art Design Pro 现代视觉体系，结合 ECharts 6 重制落地首页、控制台仪表盘、统计卡片、数据图表与分栏登录页。
- **无侵入架构 & 易升级**：通过 Vite 编译期组件覆写机制隔离全部定制代码，上游原始业务 `.vue` 文件零改动，配合双分支同步工作流可持续低冲突跟进上游新版本。

---

## 核心特性

### 1. 实时主题定制引擎
内置右下角悬浮主题设置抽屉（配置自动持久化至浏览器本地存储）：
- **7 套主题色预设**：极光蓝 `#5D87FF`、暮光紫 `#B48DF3`、晴空蓝 `#1D84FF`、森系绿 `#60C041`、冰川青 `#38C0FC`、落日橙 `#F9901F`、樱花粉 `#FF80C8`，并动态生成完整 Tailwind `50–950` RGB 色阶。
- **外观与布局调节**：浅色 / 深色 / 跟随系统模式、卡片风格（柔和阴影 / 清晰描边）、侧边栏风格（设计 / 深色 / 浅色）、圆角尺寸（`6px` / `8px` / `12px` / `16px`）、界面密度（默认 / 紧凑）以及色弱辅助模式。

### 2. 重制页面与 ECharts 6 可视化组件
在编译期透明接管 13 个高曝光组件，无需修改上游业务源码：

| 模块 | 覆写组件 | 主要增强 |
| --- | --- | --- |
| **品牌首页** | `HomeView.vue` | 现代 AI API 网关落地页，内置交互式 Claude / OpenAI / Gemini 接入演示、特性 Bento 网格与快速开始指引 |
| **认证页面** | `AuthLayout.vue` → `ArtAuthLayout.vue` | 现代分栏式品牌登录 / 注册视觉布局，完整兼容原插槽与表单校验 |
| **管理控制台** | `AdminDashboardView.vue` | 重制可视化统计卡片（环形进度、趋势折线、迷你柱图、进度条）与多维图表布局 |
| **用户控制台** | `UserDashboardStats.vue`、`UserDashboardCharts.vue`、`UserDashboardRecentUsage.vue`、`UserDashboardQuickActions.vue` | 统一卡片层级、数字滚动动效、ECharts 交互图表与快捷入口 |
| **数据图表** | `TokenUsageTrend.vue`、`ModelDistributionChart.vue`、`GroupDistributionChart.vue`、`EndpointDistributionChart.vue` | 基于 ECharts 6 按需打包与 `ResizeObserver` 自适应，深浅色切换无缝联动 |
| **统计卡片** | `UsageStatsCards.vue`、`OrderStatsCards.vue`、`StatCard.vue` | 统一 Art Design Pro 卡片规范与动态指标呈现 |

### 3. 无侵入隔离架构
全部自定义代码均收敛在独立目录与脚本中：

```text
.
├── frontend/
│   ├── vite.Ark-Theme-overlay.ts          # Vite 编译期透明组件覆写插件
│   └── src/theme/Ark-Theme/               # Ark-Theme 完整主题包
│       ├── index.ts                       # 主题入口初始化
│       ├── config.ts                      # 主题预设与 50-950 RGB 色阶引擎
│       ├── useArtTheme.ts                 # 响应式主题状态与暗色联动
│       ├── tokens.css / skin.css          # CSS 设计变量与全局组件换肤样式
│       ├── chartTheme.ts                  # ECharts 6 主题配色生成器
│       ├── ArtSettingsDrawer.vue          # 悬浮主题配置抽屉
│       ├── ArtAuthLayout.vue              # 分栏认证页布局
│       ├── components/                    # ArtEChart / ArtCountTo / 视觉统计卡片原语
│       ├── overrides/                     # 13 个编译期覆写组件
│       ├── __tests__/artTheme.spec.ts     # 主题引擎单元测试
│       └── UPGRADE_GUIDE.md               # 详细升级维护指南
└── tools/
    └── Ark-Theme-sync.mjs                 # 零依赖主题校验 / 注入 / 导出 / 还原工具
```

上游文件**仅保留 6 处极简挂载点**（均带 `[Ark-Theme:start]` / `[Ark-Theme:end]` 标记）与 1 个 `echarts` 依赖：
- `frontend/src/main.ts`
- `frontend/src/App.vue`
- `frontend/tailwind.config.js`
- `frontend/src/components/layout/AuthLayout.vue`
- `frontend/vite.config.ts`
- `frontend/tsconfig.node.json`

---

## 快速构建

### 环境要求
- **Node.js** `>= 20` 与 **pnpm**
- **Go** `>= 1.27`

### 1. 编译前端
构建产物会自动输出到 `backend/internal/web/dist/`：

```bash
cd frontend
pnpm install --no-frozen-lockfile --ignore-scripts
pnpm run build
```

> `pnpm run build` 会自动依次执行 i18n 完整性检查（`check:i18n`）、TypeScript 类型校验（`vue-tsc -b`）与 Vite 生产打包。

### 2. 编译后端（内嵌前端单文件）

#### 编译 Linux `amd64` 二进制（推荐服务器部署）
```bash
cd backend
VERSION="$(./scripts/resolve-version.sh)"
CGO_ENABLED=0 GOOS=linux GOARCH=amd64 go build -tags embed -trimpath \
  -ldflags="-s -w -X main.Version=${VERSION}" \
  -o sub2api ./cmd/server
```

#### 编译当前系统本机二进制
```bash
cd backend
VERSION="$(./scripts/resolve-version.sh)"
go build -tags embed -ldflags="-X main.Version=${VERSION}" -o sub2api ./cmd/server
```

### 3. 校验与测试
```bash
# 校验 Ark-Theme 所有主题文件与 6 处上游挂载点
node tools/Ark-Theme-sync.mjs check

# 运行主题引擎单元测试
pnpm --dir frontend exec vitest run src/theme/Ark-Theme/__tests__/artTheme.spec.ts
```

---

## 上游版本同步工作流

本仓库采用 **Git 双分支长期维护模型**：
- `main`：始终与上游 `Wei-Shaw/sub2api` 官方发布版本保持完全一致（不放定制代码）。
- `Ark-Theme`：主题定制分支，基于 `main` 演进。

### 同步上游新版本（示例：`v0.2.29`）

```bash
# 1. 拉取上游最新代码与版本标签，并查看最新版本号
git fetch upstream --tags
git tag -l --sort=-v:refname | head -n 5

# 2. 将本地 main 快进到目标上游版本
git checkout main
git merge --ff-only v0.2.29

# 3. 切回 Ark-Theme 并合并目标版本
git checkout Ark-Theme
git merge v0.2.29
```

**常见非代码冲突一键处理**（仅当合并提示对应文件冲突时执行）：
```bash
# 若 README.md 冲突，保留本分支自定义 README
git checkout --ours README.md

# 若 frontend/pnpm-lock.yaml 冲突，采用上游锁文件后重新生成
git checkout --theirs frontend/pnpm-lock.yaml
pnpm --dir frontend install --no-frozen-lockfile --ignore-scripts
rm -f frontend/pnpm-workspace.yaml

# 标记解决并完成合并提交
git add README.md frontend/pnpm-lock.yaml
git commit --no-edit
```

**合并完成后校验、构建并推送：**
```bash
# 4. 校验挂载点（若上游覆盖了某处挂载，自动补齐）
node tools/Ark-Theme-sync.mjs check || node tools/Ark-Theme-sync.mjs apply

# 5. 构建验证并同步到个人仓库
pnpm --dir frontend run build
git push origin main Ark-Theme
```

### 独立导出主题包（备选方案）
如果需要将 `Ark-Theme` 直接套用到一份全新下载的上游源码目录，可使用内置脚本导出并注入：

```bash
# 导出独立主题包
node tools/Ark-Theme-sync.mjs export ../Ark-Theme-pack

# 一键注入到新版源码并校验
node ../Ark-Theme-pack/Ark-Theme-sync.mjs apply /path/to/new-sub2api
node ../Ark-Theme-pack/Ark-Theme-sync.mjs check /path/to/new-sub2api
```

更多维护细节请参阅 [frontend/src/theme/Ark-Theme/UPGRADE_GUIDE.md](frontend/src/theme/Ark-Theme/UPGRADE_GUIDE.md)。

---

## 致谢与声明

- 核心功能基于开源项目 [Wei-Shaw/sub2api](https://github.com/Wei-Shaw/sub2api)。
- 前端视觉与组件设计风格参考自 [Art Design Pro](https://github.com/Daymychen/art-design-pro)。
- 请遵守上游项目许可证与相关服务条款，仅在合法合规范围内用于技术学习、研发测试与自用部署。
