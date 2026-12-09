import { resolve } from 'node:path'
import type { Plugin } from 'vite'

/**
 * Art Design Pro 无侵入组件覆写插件
 *
 * 将 sub2api 的高曝光图表、卡片与仪表盘组件在编译期透明映射到
 * `src/theme/art-design/overrides/` 下的 ECharts / Art Design Pro 重写版本，
 * 上游原始文件完全零改动，后续上游升级 git merge 零冲突。
 */
export function artDesignOverlayPlugin(srcDir: string): Plugin {
  const overridePairs: Array<[string, string]> = [
    ['views/HomeView.vue', 'theme/art-design/overrides/HomeView.vue'],
    ['views/admin/DashboardView.vue', 'theme/art-design/overrides/AdminDashboardView.vue'],
    [
      'components/user/dashboard/UserDashboardStats.vue',
      'theme/art-design/overrides/UserDashboardStats.vue'
    ],
    [
      'components/user/dashboard/UserDashboardCharts.vue',
      'theme/art-design/overrides/UserDashboardCharts.vue'
    ],
    [
      'components/user/dashboard/UserDashboardRecentUsage.vue',
      'theme/art-design/overrides/UserDashboardRecentUsage.vue'
    ],
    [
      'components/user/dashboard/UserDashboardQuickActions.vue',
      'theme/art-design/overrides/UserDashboardQuickActions.vue'
    ],
    ['components/charts/TokenUsageTrend.vue', 'theme/art-design/overrides/TokenUsageTrend.vue'],
    [
      'components/charts/ModelDistributionChart.vue',
      'theme/art-design/overrides/ModelDistributionChart.vue'
    ],
    [
      'components/charts/GroupDistributionChart.vue',
      'theme/art-design/overrides/GroupDistributionChart.vue'
    ],
    [
      'components/charts/EndpointDistributionChart.vue',
      'theme/art-design/overrides/EndpointDistributionChart.vue'
    ],
    [
      'components/admin/usage/UsageStatsCards.vue',
      'theme/art-design/overrides/UsageStatsCards.vue'
    ],
    [
      'components/admin/payment/OrderStatsCards.vue',
      'theme/art-design/overrides/OrderStatsCards.vue'
    ],
    ['components/common/StatCard.vue', 'theme/art-design/overrides/StatCard.vue']
  ]

  const overrideMap = new Map<string, string>(
    overridePairs.map(([upstreamRel, overrideRel]) => [
      resolve(srcDir, upstreamRel).replace(/\\/g, '/'),
      resolve(srcDir, overrideRel).replace(/\\/g, '/')
    ])
  )

  return {
    name: 'art-design-component-overlay',
    enforce: 'pre',
    async resolveId(source, importer, options) {
      if (options?.isEntry) return null
      // 防止 overrides 内部互相引用造成递归
      if (importer && importer.replace(/\\/g, '/').includes('/theme/art-design/')) {
        return null
      }
      const resolved = await this.resolve(source, importer, {
        ...options,
        skipSelf: true
      })
      if (!resolved?.id) return null
      const cleanId = resolved.id.split('?')[0].replace(/\\/g, '/')
      const target = overrideMap.get(cleanId)
      return target ?? null
    }
  }
}
