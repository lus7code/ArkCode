#!/usr/bin/env node
/**
 * Sub2API - Art Design Pro 主题一键同步 / 校验 / 导出工具
 *
 * 用法：
 *   node tools/art-theme-sync.mjs check [targetProjectRoot]
 *   node tools/art-theme-sync.mjs apply [targetProjectRoot]
 *   node tools/art-theme-sync.mjs export <outputPackDir>
 *   node tools/art-theme-sync.mjs restore [targetProjectRoot]
 *
 * 零第三方依赖，纯 Node.js ESM，既可用于 Git 双分支合并后检查，
 * 也可在下载官方新版源码压缩包解压后一条命令无损重套皮肤。
 */

import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

const REQUIRED_THEME_FILES = [
  'index.ts',
  'config.ts',
  'useArtTheme.ts',
  'tokens.css',
  'skin.css',
  'chartTheme.ts',
  'ArtSettingsDrawer.vue',
  'ArtAuthLayout.vue',
  'components/ArtEChart.vue',
  'components/ArtCountTo.vue',
  'components/ArtKpiCard.vue',
  'components/ArtMiniDonutCard.vue',
  'components/ArtMiniLineCard.vue',
  'components/ArtMiniBarCard.vue',
  'components/ArtProgressStatCard.vue',
  'overrides/HomeView.vue',
  'overrides/AdminDashboardView.vue',
  'overrides/UserDashboardStats.vue',
  'overrides/UserDashboardCharts.vue',
  'overrides/UserDashboardRecentUsage.vue',
  'overrides/UserDashboardQuickActions.vue',
  'overrides/TokenUsageTrend.vue',
  'overrides/ModelDistributionChart.vue',
  'overrides/GroupDistributionChart.vue',
  'overrides/EndpointDistributionChart.vue',
  'overrides/UsageStatsCards.vue',
  'overrides/OrderStatsCards.vue',
  'overrides/StatCard.vue'
]

const AUTH_LAYOUT_WRAPPER = `<!-- [art-theme:managed] Delegated to Art Design Pro split-screen AuthLayout -->
<template>
  <ArtAuthLayout>
    <slot />
    <template #footer>
      <slot name="footer" />
    </template>
  </ArtAuthLayout>
</template>

<script setup lang="ts">
import ArtAuthLayout from '@/theme/art-design/ArtAuthLayout.vue'
</script>
`

const PRIMARY_SCALE_SNIPPET = `        primary: {
          50: 'rgb(var(--art-primary-50, 242 245 255) / <alpha-value>)',
          100: 'rgb(var(--art-primary-100, 229 236 255) / <alpha-value>)',
          200: 'rgb(var(--art-primary-200, 203 217 255) / <alpha-value>)',
          300: 'rgb(var(--art-primary-300, 168 190 255) / <alpha-value>)',
          400: 'rgb(var(--art-primary-400, 129 161 255) / <alpha-value>)',
          500: 'rgb(var(--art-primary-500, 93 135 255) / <alpha-value>)',
          600: 'rgb(var(--art-primary-600, 81 118 223) / <alpha-value>)',
          700: 'rgb(var(--art-primary-700, 70 101 191) / <alpha-value>)',
          800: 'rgb(var(--art-primary-800, 58 84 160) / <alpha-value>)',
          900: 'rgb(var(--art-primary-900, 47 67 128) / <alpha-value>)',
          950: 'rgb(var(--art-primary-950, 32 45 87) / <alpha-value>)'
        }`

const DARK_SCALE_SNIPPET = `        dark: {
          50: 'rgb(var(--art-dark-50, 249 250 251) / <alpha-value>)',
          100: 'rgb(var(--art-dark-100, 242 244 245) / <alpha-value>)',
          200: 'rgb(var(--art-dark-200, 227 227 232) / <alpha-value>)',
          300: 'rgb(var(--art-dark-300, 199 199 209) / <alpha-value>)',
          400: 'rgb(var(--art-dark-400, 143 143 163) / <alpha-value>)',
          500: 'rgb(var(--art-dark-500, 115 115 140) / <alpha-value>)',
          600: 'rgb(var(--art-dark-600, 66 66 80) / <alpha-value>)',
          700: 'rgb(var(--art-dark-700, 42 42 52) / <alpha-value>)',
          800: 'rgb(var(--art-dark-800, 22 22 24) / <alpha-value>)',
          900: 'rgb(var(--art-dark-900, 17 17 20) / <alpha-value>)',
          950: 'rgb(var(--art-dark-950, 7 7 7) / <alpha-value>)'
        }`

function resolveSourceThemeDir() {
  // 模式 1：作为导出后的独立主题包运行（同级存在 theme/art-design）
  const packCandidate = path.resolve(__dirname, 'theme/art-design')
  if (fs.existsSync(packCandidate)) return packCandidate

  // 模式 2：在 sub2api 仓库内的 tools/ 下运行
  const repoCandidate = path.resolve(__dirname, '../frontend/src/theme/art-design')
  if (fs.existsSync(repoCandidate)) return repoCandidate

  throw new Error('找不到源主题目录 (theme/art-design 或 frontend/src/theme/art-design)')
}

function resolveDefaultTargetRoot() {
  const parentRepo = path.resolve(__dirname, '..')
  if (fs.existsSync(path.join(parentRepo, 'frontend/package.json'))) {
    return parentRepo
  }
  return process.cwd()
}

function copyDirRecursive(src, dest) {
  fs.mkdirSync(dest, { recursive: true })
  for (const entry of fs.readdirSync(src, { withFileTypes: true })) {
    const srcPath = path.join(src, entry.name)
    const destPath = path.join(dest, entry.name)
    if (entry.isDirectory()) {
      copyDirRecursive(srcPath, destPath)
    } else {
      fs.copyFileSync(srcPath, destPath)
    }
  }
}

function patchMainTs(filePath) {
  let content = fs.readFileSync(filePath, 'utf8')
  let changed = false

  if (!content.includes("from '@/theme/art-design'")) {
    const importAnchor = /import\s+['"]\.\/style\.css['"]/
    if (!importAnchor.test(content)) {
      throw new Error(`main.ts 中未找到 import './style.css' 锚点，请手动检查: ${filePath}`)
    }
    content = content.replace(
      importAnchor,
      (match) => `${match}\n// [art-theme:start]\nimport { setupArtTheme } from '@/theme/art-design'\n// [art-theme:end]`
    )
    changed = true
  }

  if (!content.includes('setupArtTheme()')) {
    const initAnchor = /initThemeClass\(\)/
    if (initAnchor.test(content)) {
      content = content.replace(
        initAnchor,
        (match) => `${match}\n  // [art-theme:start]\n  setupArtTheme()\n  // [art-theme:end]`
      )
    } else {
      const bootstrapAnchor = /async function bootstrap\(\)\s*\{/
      if (!bootstrapAnchor.test(content)) {
        throw new Error(`main.ts 中未找到 initThemeClass() 或 bootstrap() 锚点: ${filePath}`)
      }
      content = content.replace(
        bootstrapAnchor,
        (match) => `${match}\n  // [art-theme:start]\n  setupArtTheme()\n  // [art-theme:end]`
      )
    }
    changed = true
  }

  if (changed) {
    fs.writeFileSync(filePath, content, 'utf8')
  }
  return changed
}

function patchAppVue(filePath) {
  let content = fs.readFileSync(filePath, 'utf8')
  let changed = false

  if (!content.includes('ArtSettingsDrawer')) {
    const scriptCloseIdx = content.indexOf('</script>')
    if (scriptCloseIdx === -1) {
      throw new Error(`App.vue 中未找到 </script> 锚点: ${filePath}`)
    }
    const importMatches = [...content.slice(0, scriptCloseIdx).matchAll(/^import\s.+$/gm)]
    if (importMatches.length > 0) {
      const lastImport = importMatches[importMatches.length - 1]
      const insertPos = (lastImport.index ?? 0) + lastImport[0].length
      content =
        content.slice(0, insertPos) +
        `\n// [art-theme:start]\nimport ArtSettingsDrawer from '@/theme/art-design/ArtSettingsDrawer.vue'\n// [art-theme:end]` +
        content.slice(insertPos)
    } else {
      content =
        content.slice(0, scriptCloseIdx) +
        `// [art-theme:start]\nimport ArtSettingsDrawer from '@/theme/art-design/ArtSettingsDrawer.vue'\n// [art-theme:end]\n` +
        content.slice(scriptCloseIdx)
    }
    changed = true
  }

  if (!content.includes('<ArtSettingsDrawer')) {
    const templateCloseIdx = content.lastIndexOf('</template>')
    if (templateCloseIdx === -1) {
      throw new Error(`App.vue 中未找到 </template> 锚点: ${filePath}`)
    }
    content =
      content.slice(0, templateCloseIdx) +
      `  <!-- [art-theme:start] -->\n  <ArtSettingsDrawer />\n  <!-- [art-theme:end] -->\n` +
      content.slice(templateCloseIdx)
    changed = true
  }

  if (changed) {
    fs.writeFileSync(filePath, content, 'utf8')
  }
  return changed
}

function patchTailwindConfig(filePath) {
  let content = fs.readFileSync(filePath, 'utf8')
  if (content.includes('--art-primary-500') && content.includes('--art-dark-950')) {
    return false
  }

  let changed = false
  const primaryRegex = /primary:\s*\{[\s\S]*?950:\s*['"][^'"]+['"]\s*\}/
  const darkRegex = /dark:\s*\{[\s\S]*?950:\s*['"][^'"]+['"]\s*\}/

  if (primaryRegex.test(content)) {
    content = content.replace(
      primaryRegex,
      `// [art-theme:start]\n${PRIMARY_SCALE_SNIPPET.trimStart()}\n        // [art-theme:end]`
    )
    changed = true
  } else {
    throw new Error(`tailwind.config.js 中未匹配到 primary 色板定义，请手动检查: ${filePath}`)
  }

  if (darkRegex.test(content)) {
    content = content.replace(
      darkRegex,
      `// [art-theme:start]\n${DARK_SCALE_SNIPPET.trimStart()}\n        // [art-theme:end]`
    )
    changed = true
  } else {
    throw new Error(`tailwind.config.js 中未匹配到 dark 色板定义，请手动检查: ${filePath}`)
  }

  if (changed) {
    fs.writeFileSync(filePath, content, 'utf8')
  }
  return changed
}

function patchAuthLayout(filePath) {
  const current = fs.readFileSync(filePath, 'utf8')
  if (current.includes('[art-theme:managed]')) {
    return false
  }
  const backupPath = filePath.replace(/\.vue$/, '.upstream.vue.bak')
  if (!fs.existsSync(backupPath)) {
    fs.writeFileSync(backupPath, current, 'utf8')
  }
  fs.writeFileSync(filePath, AUTH_LAYOUT_WRAPPER, 'utf8')
  return true
}

function patchAppLayout(filePath) {
  let content = fs.readFileSync(filePath, 'utf8')
  let changed = false

  if (!content.includes('<ArtWorkTabBar')) {
    const headerAnchor = /<AppHeader\s*\/>/
    if (!headerAnchor.test(content)) {
      throw new Error(`AppLayout.vue 中未找到 <AppHeader /> 锚点: ${filePath}`)
    }
    content = content.replace(
      headerAnchor,
      (match) => `${match}\n      <!-- [art-theme:start] -->\n      <ArtWorkTabBar />\n      <!-- [art-theme:end] -->`
    )
    changed = true
  }

  if (!content.includes('ArtWorkTabBar')) {
    throw new Error(`AppLayout.vue 模板注入失败: ${filePath}`)
  }

  if (!content.includes("from '@/theme/art-design/ArtWorkTabBar.vue'")) {
    const importAnchor = /import AppHeader from '\.\/AppHeader\.vue'/
    if (!importAnchor.test(content)) {
      throw new Error(`AppLayout.vue 中未找到 AppHeader import 锚点: ${filePath}`)
    }
    content = content.replace(
      importAnchor,
      (match) => `${match}\n// [art-theme:start]\nimport ArtWorkTabBar from '@/theme/art-design/ArtWorkTabBar.vue'\n// [art-theme:end]`
    )
    changed = true
  }

  if (changed) {
    fs.writeFileSync(filePath, content, 'utf8')
  }
  return changed
}

function patchViteConfig(filePath) {
  let content = fs.readFileSync(filePath, 'utf8')
  let changed = false

  if (!content.includes('artDesignOverlayPlugin')) {
    const importAnchor = /import\s+\{\s*resolve\s*\}\s+from\s+['"]path['"]/
    if (!importAnchor.test(content)) {
      throw new Error(`vite.config.ts 中未找到 resolve import 锚点: ${filePath}`)
    }
    content = content.replace(
      importAnchor,
      (match) =>
        `${match}\n// [art-theme:start]\nimport { artDesignOverlayPlugin } from './vite.art-theme-overlay'\n// [art-theme:end]`
    )
    changed = true
  }

  if (!content.includes('artDesignOverlayPlugin(')) {
    const pluginsAnchor = /plugins:\s*\[\s*\n\s*vue\(\),/
    if (!pluginsAnchor.test(content)) {
      throw new Error(`vite.config.ts 中未找到 plugins: [ vue() ] 锚点: ${filePath}`)
    }
    content = content.replace(
      pluginsAnchor,
      `plugins: [\n      // [art-theme:start]\n      artDesignOverlayPlugin(resolve(__dirname, 'src')),\n      // [art-theme:end]\n      vue(),`
    )
    changed = true
  }

  if (changed) {
    fs.writeFileSync(filePath, content, 'utf8')
  }
  return changed
}

function patchTsconfigNode(filePath) {
  let content = fs.readFileSync(filePath, 'utf8')
  if (content.includes('vite.art-theme-overlay.ts')) return false
  if (!content.includes('"vite.config.ts"')) {
    throw new Error(`tsconfig.node.json 中未找到 "vite.config.ts": ${filePath}`)
  }
  content = content.replace(
    '"vite.config.ts"',
    '"vite.config.ts", "vite.art-theme-overlay.ts"'
  )
  fs.writeFileSync(filePath, content, 'utf8')
  return true
}

function cmdCheck(targetRoot) {
  const frontendDir = path.join(targetRoot, 'frontend')
  const themeDir = path.join(frontendDir, 'src/theme/art-design')

  console.log(`\n🔍 检查目标项目: ${targetRoot}\n`)
  let ok = true

  for (const rel of REQUIRED_THEME_FILES) {
    const full = path.join(themeDir, rel)
    if (fs.existsSync(full)) {
      console.log(`  [OK] 主题文件存在: src/theme/art-design/${rel}`)
    } else {
      console.error(`  [MISSING] 缺少主题文件: src/theme/art-design/${rel}`)
      ok = false
    }
  }

  const hooks = [
    {
      label: 'frontend/src/main.ts',
      file: path.join(frontendDir, 'src/main.ts'),
      check: (s) => s.includes("from '@/theme/art-design'") && s.includes('setupArtTheme()')
    },
    {
      label: 'frontend/src/App.vue',
      file: path.join(frontendDir, 'src/App.vue'),
      check: (s) => s.includes('ArtSettingsDrawer')
    },
    {
      label: 'frontend/tailwind.config.js',
      file: path.join(frontendDir, 'tailwind.config.js'),
      check: (s) => s.includes('--art-primary-500') && s.includes('--art-dark-950')
    },
    {
      label: 'frontend/src/components/layout/AuthLayout.vue',
      file: path.join(frontendDir, 'src/components/layout/AuthLayout.vue'),
      check: (s) => s.includes('ArtAuthLayout')
    },
    {
      label: 'frontend/vite.art-theme-overlay.ts',
      file: path.join(frontendDir, 'vite.art-theme-overlay.ts'),
      check: (s) => s.includes('artDesignOverlayPlugin')
    },
    {
      label: 'frontend/vite.config.ts',
      file: path.join(frontendDir, 'vite.config.ts'),
      check: (s) => s.includes('artDesignOverlayPlugin')
    },
    {
      label: 'frontend/tsconfig.node.json',
      file: path.join(frontendDir, 'tsconfig.node.json'),
      check: (s) => s.includes('vite.art-theme-overlay.ts')
    }
  ]

  for (const h of hooks) {
    if (!fs.existsSync(h.file)) {
      console.error(`  [MISSING] 未找到挂载点文件: ${h.label}`)
      ok = false
      continue
    }
    const content = fs.readFileSync(h.file, 'utf8')
    if (h.check(content)) {
      console.log(`  [OK] 挂载点已就绪: ${h.label}`)
    } else {
      console.error(`  [UNPATCHED] 挂载点未注入: ${h.label}`)
      ok = false
    }
  }

  if (ok) {
    console.log('\n✅ Art Design Pro 主题完整性校验全部通过！\n')
    process.exit(0)
  } else {
    console.error('\n❌ 检测到缺失项，可运行 `node tools/art-theme-sync.mjs apply` 自动修复。\n')
    process.exit(1)
  }
}

function cmdApply(targetRoot) {
  const sourceThemeDir = resolveSourceThemeDir()
  const frontendDir = path.join(targetRoot, 'frontend')
  const destThemeDir = path.join(frontendDir, 'src/theme/art-design')

  if (!fs.existsSync(path.join(frontendDir, 'package.json'))) {
    throw new Error(`目标路径不是有效的 sub2api 项目根目录（缺少 frontend/package.json）: ${targetRoot}`)
  }

  console.log(`\n🎨 正在向目标项目应用 Art Design Pro 主题: ${targetRoot}\n`)

  if (path.resolve(sourceThemeDir) !== path.resolve(destThemeDir)) {
    copyDirRecursive(sourceThemeDir, destThemeDir)
    console.log(`  [SYNC] 已同步主题目录 -> frontend/src/theme/art-design/`)
  } else {
    console.log(`  [SKIP] 主题目录已在原位，跳过复制`)
  }

  const overlayPackSrc = path.resolve(__dirname, 'vite.art-theme-overlay.ts')
  const overlayRepoSrc = path.resolve(__dirname, '../frontend/vite.art-theme-overlay.ts')
  const overlaySrc = fs.existsSync(overlayPackSrc) ? overlayPackSrc : overlayRepoSrc
  const overlayDest = path.join(frontendDir, 'vite.art-theme-overlay.ts')
  if (fs.existsSync(overlaySrc) && path.resolve(overlaySrc) !== path.resolve(overlayDest)) {
    fs.copyFileSync(overlaySrc, overlayDest)
    console.log(`  [SYNC] 已同步 Vite 覆写插件 -> frontend/vite.art-theme-overlay.ts`)
  }

  const results = [
    ['frontend/src/main.ts', patchMainTs(path.join(frontendDir, 'src/main.ts'))],
    ['frontend/src/App.vue', patchAppVue(path.join(frontendDir, 'src/App.vue'))],
    ['frontend/tailwind.config.js', patchTailwindConfig(path.join(frontendDir, 'tailwind.config.js'))],
    [
      'frontend/src/components/layout/AuthLayout.vue',
      patchAuthLayout(path.join(frontendDir, 'src/components/layout/AuthLayout.vue'))
    ],
    [
      'frontend/vite.config.ts',
      patchViteConfig(path.join(frontendDir, 'vite.config.ts'))
    ],
    [
      'frontend/tsconfig.node.json',
      patchTsconfigNode(path.join(frontendDir, 'tsconfig.node.json'))
    ]
  ]

  for (const [label, changed] of results) {
    console.log(`  [${changed ? 'PATCHED' : 'OK'}] ${label}`)
  }

  console.log('\n✅ 应用完成！建议随后执行：')
  console.log(`   pnpm --dir "${frontendDir}" run typecheck && pnpm --dir "${frontendDir}" run build\n`)
}

function cmdExport(outputDir) {
  if (!outputDir) {
    throw new Error('请指定导出目录，例如: node tools/art-theme-sync.mjs export ../sub2api-art-theme-pack')
  }
  const resolvedOut = path.resolve(outputDir)
  const sourceThemeDir = resolveSourceThemeDir()

  fs.mkdirSync(resolvedOut, { recursive: true })
  copyDirRecursive(sourceThemeDir, path.join(resolvedOut, 'theme/art-design'))
  fs.copyFileSync(__filename, path.join(resolvedOut, 'art-theme-sync.mjs'))

  const overlaySrc = path.resolve(__dirname, '../frontend/vite.art-theme-overlay.ts')
  if (fs.existsSync(overlaySrc)) {
    fs.copyFileSync(overlaySrc, path.join(resolvedOut, 'vite.art-theme-overlay.ts'))
  }

  const guideSrc = path.join(sourceThemeDir, 'UPGRADE_GUIDE.md')
  if (fs.existsSync(guideSrc)) {
    fs.copyFileSync(guideSrc, path.join(resolvedOut, 'UPGRADE_GUIDE.md'))
  }

  console.log(`\n📦 已导出独立可移植主题包到: ${resolvedOut}`)
  console.log('   日后下载官方新版 sub2api 解压后，只需执行：')
  console.log(`   node "${path.join(resolvedOut, 'art-theme-sync.mjs')}" apply /path/to/new-sub2api\n`)
}

function stripMarkers(content) {
  return content
    .replace(/\n?\/\/ \[art-theme:start\][\s\S]*?\/\/ \[art-theme:end\]/g, '')
    .replace(/\n?\s*<!-- \[art-theme:start\] -->[\s\S]*?<!-- \[art-theme:end\] -->/g, '')
}

function cmdRestore(targetRoot) {
  const frontendDir = path.join(targetRoot, 'frontend')
  console.log(`\n🧹 正在移除挂载点标记: ${targetRoot}\n`)

  for (const rel of ['src/main.ts', 'src/App.vue', 'src/components/layout/AppLayout.vue', 'vite.config.ts']) {
    const file = path.join(frontendDir, rel)
    if (!fs.existsSync(file)) continue
    const orig = fs.readFileSync(file, 'utf8')
    const cleaned = stripMarkers(orig)
    if (cleaned !== orig) {
      fs.writeFileSync(file, cleaned, 'utf8')
      console.log(`  [RESTORED] frontend/${rel}`)
    }
  }

  const authFile = path.join(frontendDir, 'src/components/layout/AuthLayout.vue')
  const authBak = path.join(frontendDir, 'src/components/layout/AuthLayout.upstream.vue.bak')
  if (fs.existsSync(authBak)) {
    fs.copyFileSync(authBak, authFile)
    fs.unlinkSync(authBak)
    console.log(`  [RESTORED] frontend/src/components/layout/AuthLayout.vue (from backup)`)
  }

  console.log('\nℹ️  提示：frontend/tailwind.config.js 如需还原请使用 git checkout 或上游原文件。')
  console.log('ℹ️  独立主题源码目录 frontend/src/theme/art-design/ 已保留。\n')
}

const [command = 'check', arg] = process.argv.slice(2)

try {
  if (command === 'check') {
    cmdCheck(path.resolve(arg || resolveDefaultTargetRoot()))
  } else if (command === 'apply') {
    cmdApply(path.resolve(arg || resolveDefaultTargetRoot()))
  } else if (command === 'export') {
    cmdExport(arg)
  } else if (command === 'restore') {
    cmdRestore(path.resolve(arg || resolveDefaultTargetRoot()))
  } else {
    console.log(`用法:
  node tools/art-theme-sync.mjs check [targetRoot]
  node tools/art-theme-sync.mjs apply [targetRoot]
  node tools/art-theme-sync.mjs export <outputPackDir>
  node tools/art-theme-sync.mjs restore [targetRoot]`)
    process.exit(1)
  }
} catch (error) {
  console.error(`\n❌ 执行失败: ${error instanceof Error ? error.message : String(error)}\n`)
  process.exit(1)
}
