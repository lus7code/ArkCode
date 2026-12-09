<template>
  <AppLayout>
    <div class="art-dash-root space-y-5">
      <!-- Loading State -->
      <div v-if="loading" class="flex items-center justify-center py-20">
        <LoadingSpinner size="lg" />
      </div>

      <template v-else-if="stats">
        <!-- Executive Top Banner + Live Telemetry & Filter Strip -->
        <section class="art-hero-bar">
          <div class="art-hero-left">
            <div class="art-hero-badge">
              <span class="art-live-dot"></span>
              <span>{{ appStore.siteName || 'Sub2API' }}</span>
            </div>
            <div class="art-hero-metrics">
              <div class="art-hero-pill">
                <span class="pill-k">RPM</span>
                <strong class="pill-v tabular-nums">{{ formatTokens(stats.rpm) }}</strong>
              </div>
              <div class="art-hero-pill">
                <span class="pill-k">TPM</span>
                <strong class="pill-v tabular-nums">{{ formatTokens(stats.tpm) }}</strong>
              </div>
              <div class="art-hero-pill">
                <span class="pill-k">{{ t('admin.dashboard.avgResponse') }}</span>
                <strong class="pill-v tabular-nums">{{ formatDuration(stats.average_duration_ms) }}</strong>
              </div>
              <div class="art-hero-pill">
                <span class="pill-k">{{ t('admin.dashboard.activeUsers') }}</span>
                <strong class="pill-v tabular-nums">{{ formatNumber(stats.active_users) }}</strong>
              </div>
            </div>
          </div>

          <div class="art-hero-controls">
            <DateRangePicker
              v-model:start-date="startDate"
              v-model:end-date="endDate"
              @change="onDateRangeChange"
            />
            <div class="w-28">
              <Select
                v-model="granularity"
                :options="granularityOptions"
                @change="loadChartData"
              />
            </div>
            <button
              type="button"
              :disabled="chartsLoading"
              class="btn btn-primary btn-sm"
              @click="loadDashboardStats"
            >
              <Icon name="refresh" size="xs" :class="chartsLoading && 'animate-spin'" />
              <span>{{ t('common.refresh') }}</span>
            </button>
          </div>
        </section>

        <!-- Row 1: Art Design Pro Visual Stat Cards (Donut / Bar / Progress) -->
        <section class="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <ArtMiniDonutCard
            :title="t('admin.dashboard.apiKeys')"
            :numeric-value="stats.total_api_keys"
            :active-value="stats.active_api_keys"
            :total-value="stats.total_api_keys"
            :primary-label="`${stats.active_api_keys} ${t('common.active')}`"
            :secondary-label="`${Math.max(0, stats.total_api_keys - stats.active_api_keys)} idle`"
          />

          <ArtMiniDonutCard
            :title="t('admin.dashboard.accounts')"
            :numeric-value="stats.total_accounts"
            :active-value="stats.normal_accounts"
            :total-value="stats.total_accounts"
            :primary-label="`${stats.normal_accounts} ${t('common.active')}`"
            :secondary-label="stats.error_accounts > 0 ? `${stats.error_accounts} ${t('common.error')}` : undefined"
            color="#8B5CF6"
            :secondary-color="stats.error_accounts > 0 ? '#FF4D4F' : '#e2e8f0'"
            clickable
            @click="router.push('/admin/accounts')"
          />

          <ArtMiniBarCard
            :label="t('admin.dashboard.todayRequests')"
            :numeric-value="stats.today_requests"
            :badge-text="`${t('common.total')} ${formatTokens(stats.total_requests)}`"
            color="#13DEB9"
            :series-data="trendRequestSeries"
            clickable
            @click="router.push('/admin/usage')"
          />

          <ArtProgressStatCard
            :label="t('admin.dashboard.users')"
            :numeric-value="stats.today_new_users"
            prefix="+"
            :percent="stats.total_users > 0 ? Math.round((stats.active_users / stats.total_users) * 100) : 0"
            color="#38C0FC"
            clickable
            @click="router.push('/admin/users')"
          >
            <template #icon>
              <Icon name="userPlus" size="lg" :stroke-width="2" />
            </template>
            <template #footer>
              <span>{{ t('common.total') }}: <b>{{ formatNumber(stats.total_users) }}</b></span>
              <span>{{ stats.active_users }} {{ t('admin.dashboard.activeUsers') }}</span>
            </template>
          </ArtProgressStatCard>
        </section>

        <!-- Row 2: Sparkline Area / Bar / Progress Telemetry Cards -->
        <section class="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <ArtMiniLineCard
            :label="t('admin.dashboard.todayTokens')"
            :numeric-value="stats.today_tokens"
            :value-formatter="formatTokens"
            :badge-text="`$${formatCost(stats.today_actual_cost)}`"
            color="#FFAE1F"
            :series-data="trendTokenSeries"
          >
            <template #footer>
              <span class="font-semibold text-emerald-600 dark:text-emerald-400" :title="t('admin.dashboard.actual')">
                ${{ formatCost(stats.today_actual_cost) }}
              </span>
              <span class="opacity-40">/</span>
              <span class="text-amber-500" :title="t('admin.dashboard.accountCost')">
                ${{ formatCost(stats.today_account_cost) }}
              </span>
              <span class="opacity-40">/</span>
              <span class="opacity-65" :title="t('admin.dashboard.standard')">
                ${{ formatCost(stats.today_cost) }}
              </span>
            </template>
          </ArtMiniLineCard>

          <ArtMiniLineCard
            :label="t('admin.dashboard.totalTokens')"
            :numeric-value="stats.total_tokens"
            :value-formatter="formatTokens"
            :badge-text="`$${formatCost(stats.total_actual_cost)}`"
            color="#5D87FF"
            :series-data="trendCostSeries"
          >
            <template #footer>
              <span class="font-semibold text-emerald-600 dark:text-emerald-400" :title="t('admin.dashboard.actual')">
                ${{ formatCost(stats.total_actual_cost) }}
              </span>
              <span class="opacity-40">/</span>
              <span class="text-amber-500" :title="t('admin.dashboard.accountCost')">
                ${{ formatCost(stats.total_account_cost) }}
              </span>
              <span class="opacity-40">/</span>
              <span class="opacity-65" :title="t('admin.dashboard.standard')">
                ${{ formatCost(stats.total_cost) }}
              </span>
            </template>
          </ArtMiniLineCard>

          <ArtMiniBarCard
            :label="t('admin.dashboard.performance')"
            :display-value="`${formatTokens(stats.rpm)} RPM`"
            :badge-text="`${formatTokens(stats.tpm)} TPM`"
            color="#B48DF3"
            :series-data="trendTokenSeries"
          />

          <ArtProgressStatCard
            :label="t('admin.dashboard.avgResponse')"
            :display-value="formatDuration(stats.average_duration_ms)"
            :percent="Math.max(15, Math.min(100, Math.round(100 - Math.min(85, stats.average_duration_ms / 80))))"
            color="#F43F5E"
          >
            <template #icon>
              <Icon name="clock" size="lg" :stroke-width="2" />
            </template>
            <template #footer>
              <span>{{ stats.active_users }} {{ t('admin.dashboard.activeUsers') }}</span>
              <span>{{ formatTokens(stats.rpm) }} RPM</span>
            </template>
          </ArtProgressStatCard>
        </section>

        <!-- Row 3: Real ECharts Analytics Grid -->
        <section class="grid grid-cols-1 gap-5 xl:grid-cols-12">
          <div class="xl:col-span-6">
            <ModelDistributionChart
              :model-stats="modelStats"
              :enable-ranking-view="true"
              :ranking-items="rankingItems"
              :ranking-total-actual-cost="rankingTotalActualCost"
              :ranking-total-requests="rankingTotalRequests"
              :ranking-total-tokens="rankingTotalTokens"
              :loading="chartsLoading"
              :ranking-loading="rankingLoading"
              :ranking-error="rankingError"
              :start-date="startDate"
              :end-date="endDate"
              @ranking-click="goToUserUsage"
            />
          </div>
          <div class="xl:col-span-6">
            <TokenUsageTrend :trend-data="trendData" :loading="chartsLoading" />
          </div>
        </section>

        <!-- Row 4: Full-Width Real ECharts Top 12 Users Usage Trend -->
        <section class="art-panel-card">
          <div class="art-panel-header">
            <div class="art-panel-title-wrap">
              <span class="art-panel-bar"></span>
              <h3 class="art-panel-title">{{ t('admin.dashboard.recentUsage') }} (Top 12)</h3>
            </div>
            <div class="art-pill-group" role="group" :aria-label="t('admin.dashboard.recentUsage')">
              <button
                v-for="metric in (['tokens', 'actual_cost'] as const)"
                :key="metric"
                type="button"
                class="art-pill-btn"
                :class="{ 'is-active': userTrendMetric === metric }"
                :aria-pressed="userTrendMetric === metric"
                @click="setUserTrendMetric(metric)"
              >
                {{ t(metric === 'tokens' ? 'admin.dashboard.tokens' : 'admin.dashboard.actualSpending') }}
              </button>
            </div>
          </div>

          <div v-if="userTrendLoading" class="flex h-[300px] items-center justify-center">
            <LoadingSpinner size="md" />
          </div>
          <ArtEChart v-else-if="userTrendOption" :option="userTrendOption" height="300px" />
          <div
            v-else
            class="flex h-[300px] items-center justify-center text-sm text-gray-500 dark:text-dark-400"
          >
            {{ t('admin.dashboard.noDataAvailable') }}
          </div>
        </section>

        <!-- Row 5: Art Design Pro Fast-Enter Quick Actions -->
        <section class="art-panel-card">
          <div class="art-panel-header mb-3">
            <div class="art-panel-title-wrap">
              <span class="art-panel-bar"></span>
              <h2 class="art-panel-title">{{ t('admin.dashboard.quickActions') }}</h2>
            </div>
          </div>
          <div class="grid grid-cols-1 gap-3.5 md:grid-cols-2 xl:grid-cols-4">
            <button
              v-if="canUseBatchImage"
              type="button"
              class="art-action-tile"
              @click="router.push('/batch-image')"
            >
              <span class="art-tile-icon bg-sky-500/12 text-sky-500">
                <Icon name="sparkles" size="md" :stroke-width="2" />
              </span>
              <span class="min-w-0 flex-1 text-left">
                <span class="block text-sm font-semibold text-gray-900 dark:text-white">
                  {{ t('admin.dashboard.batchImage') }}
                </span>
                <span class="mt-0.5 block truncate text-xs text-gray-500 dark:text-dark-400">
                  {{ t('admin.dashboard.batchImageDesc') }}
                </span>
              </span>
              <Icon name="chevronRight" size="sm" class="text-gray-400" />
            </button>

            <button
              type="button"
              class="art-action-tile"
              @click="router.push('/admin/groups')"
            >
              <span class="art-tile-icon bg-emerald-500/12 text-emerald-500">
                <Icon name="grid" size="md" :stroke-width="2" />
              </span>
              <span class="min-w-0 flex-1 text-left">
                <span class="block text-sm font-semibold text-gray-900 dark:text-white">
                  {{ t('admin.dashboard.groupPricing') }}
                </span>
                <span class="mt-0.5 block truncate text-xs text-gray-500 dark:text-dark-400">
                  {{ t('admin.dashboard.groupPricingDesc') }}
                </span>
              </span>
              <Icon name="chevronRight" size="sm" class="text-gray-400" />
            </button>

            <button
              type="button"
              class="art-action-tile"
              @click="router.push('/admin/accounts')"
            >
              <span class="art-tile-icon bg-violet-500/12 text-violet-500">
                <Icon name="server" size="md" :stroke-width="2" />
              </span>
              <span class="min-w-0 flex-1 text-left">
                <span class="block text-sm font-semibold text-gray-900 dark:text-white">
                  {{ t('admin.dashboard.accounts') }}
                </span>
                <span class="mt-0.5 block truncate text-xs text-gray-500 dark:text-dark-400">
                  {{ stats.normal_accounts }} / {{ stats.total_accounts }} {{ t('common.active') }}
                </span>
              </span>
              <Icon name="chevronRight" size="sm" class="text-gray-400" />
            </button>

            <button
              type="button"
              class="art-action-tile"
              @click="router.push('/admin/usage')"
            >
              <span class="art-tile-icon bg-primary-500/12 text-primary-500">
                <Icon name="chart" size="md" :stroke-width="2" />
              </span>
              <span class="min-w-0 flex-1 text-left">
                <span class="block text-sm font-semibold text-gray-900 dark:text-white">
                  {{ t('admin.dashboard.todayRequests') }}
                </span>
                <span class="mt-0.5 block truncate text-xs text-gray-500 dark:text-dark-400">
                  {{ formatNumber(stats.today_requests) }} / {{ formatNumber(stats.total_requests) }}
                </span>
              </span>
              <Icon name="chevronRight" size="sm" class="text-gray-400" />
            </button>
          </div>
        </section>
      </template>
    </div>
  </AppLayout>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useI18n } from 'vue-i18n'
import { useRouter } from 'vue-router'
import * as echarts from 'echarts/core'
import type { EChartsCoreOption } from 'echarts/core'
import { useAppStore } from '@/stores/app'
import { adminAPI } from '@/api/admin'
import type {
  DashboardStats,
  TrendDataPoint,
  ModelStat,
  UserUsageTrendPoint,
  UserSpendingRankingItem
} from '@/types'
import AppLayout from '@/components/layout/AppLayout.vue'
import LoadingSpinner from '@/components/common/LoadingSpinner.vue'
import Icon from '@/components/icons/Icon.vue'
import DateRangePicker from '@/components/common/DateRangePicker.vue'
import Select from '@/components/common/Select.vue'
import { useBatchImageAccess } from '@/composables/useBatchImageAccess'
import ArtMiniDonutCard from '../components/ArtMiniDonutCard.vue'
import ArtMiniLineCard from '../components/ArtMiniLineCard.vue'
import ArtMiniBarCard from '../components/ArtMiniBarCard.vue'
import ArtProgressStatCard from '../components/ArtProgressStatCard.vue'
import ArtEChart from '../components/ArtEChart.vue'
import ModelDistributionChart from './ModelDistributionChart.vue'
import TokenUsageTrend from './TokenUsageTrend.vue'
import { getArtChartPalette, hexToRgb } from '../config'
import { useArtTheme } from '../useArtTheme'

const { t } = useI18n()
const appStore = useAppStore()
const router = useRouter()
const { isDark, state } = useArtTheme()
const { canUseBatchImage, refreshBatchImageAccess } = useBatchImageAccess()

const stats = ref<DashboardStats | null>(null)
const loading = ref(false)
const chartsLoading = ref(false)
const userTrendLoading = ref(false)
const rankingLoading = ref(false)
const rankingError = ref(false)

const trendData = ref<TrendDataPoint[]>([])
const trendTokenSeries = computed(() =>
  trendData.value.map((d) => (d.input_tokens || 0) + (d.output_tokens || 0) + (d.cache_read_tokens || 0))
)
const trendRequestSeries = computed(() => trendData.value.map((d) => d.requests || 0))
const trendCostSeries = computed(() => trendData.value.map((d) => Number(((d.actual_cost || 0) * 1000).toFixed(2))))
const modelStats = ref<ModelStat[]>([])
const userTrend = ref<UserUsageTrendPoint[]>([])
const userTrendMetric = ref<'tokens' | 'actual_cost'>('tokens')
const rankingItems = ref<UserSpendingRankingItem[]>([])
const rankingTotalActualCost = ref(0)
const rankingTotalRequests = ref(0)
const rankingTotalTokens = ref(0)
let chartLoadSeq = 0
let usersTrendLoadSeq = 0
let rankingLoadSeq = 0
const rankingLimit = 12

const formatLocalDate = (date: Date): string =>
  `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`

const getLast24HoursRangeDates = (): { start: string; end: string } => {
  const end = new Date()
  const start = new Date(end.getTime() - 24 * 60 * 60 * 1000)
  return { start: formatLocalDate(start), end: formatLocalDate(end) }
}

const granularity = ref<'day' | 'hour'>('hour')
const defaultRange = getLast24HoursRangeDates()
const startDate = ref(defaultRange.start)
const endDate = ref(defaultRange.end)

const granularityOptions = computed(() => [
  { value: 'day', label: t('admin.dashboard.day') },
  { value: 'hour', label: t('admin.dashboard.hour') }
])

const toFiniteNumber = (value: unknown): number => {
  const n = Number(value)
  return Number.isFinite(n) ? n : 0
}

const formatNumber = (value: number | null | undefined): string =>
  toFiniteNumber(value).toLocaleString()

const formatTokens = (value: number | undefined): string => {
  if (value === undefined || value === null || !Number.isFinite(value)) return '0'
  if (value >= 1_000_000_000) return `${(value / 1_000_000_000).toFixed(2)}B`
  if (value >= 1_000_000) return `${(value / 1_000_000).toFixed(2)}M`
  if (value >= 1_000) return `${(value / 1_000).toFixed(2)}K`
  return Math.round(value).toLocaleString()
}

const formatCost = (value: number | null | undefined): string => {
  const n = toFiniteNumber(value)
  if (n >= 1000) return `${(n / 1000).toFixed(2)}K`
  if (n >= 1) return n.toFixed(2)
  if (n >= 0.01) return n.toFixed(3)
  return n.toFixed(4)
}

const formatDuration = (ms: number): string =>
  ms >= 1000 ? `${(ms / 1000).toFixed(2)}s` : `${Math.round(ms)}ms`

const formatUserTrendValue = (value: number): string =>
  userTrendMetric.value === 'tokens' ? formatTokens(value) : `$${formatCost(value)}`

function rgba(hex: string, alpha: number): string {
  const { r, g, b } = hexToRgb(hex)
  return `rgba(${r}, ${g}, ${b}, ${alpha})`
}

const userTrendOption = computed<EChartsCoreOption | null>(() => {
  if (!userTrend.value?.length) return null

  const getDisplayName = (point: UserUsageTrendPoint): string => {
    const username = point.username?.trim()
    if (username) return username
    const email = point.email?.trim()
    if (email) return email
    return t('admin.redeem.userPrefix', { id: point.user_id })
  }

  const userGroups = new Map<number, { name: string; data: Map<string, number> }>()
  const allDates = new Set<string>()
  userTrend.value.forEach((point) => {
    allDates.add(point.date)
    if (!userGroups.has(point.user_id)) {
      userGroups.set(point.user_id, { name: getDisplayName(point), data: new Map() })
    }
    userGroups
      .get(point.user_id)!
      .data.set(point.date, userTrendMetric.value === 'tokens' ? point.tokens : point.actual_cost)
  })

  const sortedDates = Array.from(allDates).sort()
  const dark = isDark.value
  const primary = state.primaryColor || '#5D87FF'
  const palette = [
    ...getArtChartPalette(primary),
    '#6366f1',
    '#14b8a6',
    '#f97316',
    '#84cc16'
  ]
  const textColor = dark ? '#9099b2' : '#6d7b97'
  const splitLineColor = dark ? 'rgba(255,255,255,0.06)' : 'rgba(15,23,42,0.06)'
  const tooltipBg = dark ? 'rgba(21,24,33,0.96)' : 'rgba(255,255,255,0.98)'
  const tooltipText = dark ? '#eef1f7' : '#1f263b'

  const series = Array.from(userGroups.values()).map((group, idx) => {
    const color = palette[idx % palette.length]
    return {
      name: group.name,
      type: 'line',
      smooth: 0.4,
      showSymbol: false,
      symbolSize: 6,
      lineStyle: { width: idx === 0 ? 2.6 : 2, color },
      itemStyle: { color },
      areaStyle:
        idx === 0
          ? {
              color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
                { offset: 0, color: rgba(color, dark ? 0.22 : 0.16) },
                { offset: 1, color: rgba(color, 0.01) }
              ])
            }
          : undefined,
      data: sortedDates.map((d) => group.data.get(d) || 0)
    }
  })

  return {
    animationDuration: 750,
    grid: { top: 44, left: 12, right: 16, bottom: 8, containLabel: true },
    legend: {
      type: 'scroll',
      top: 0,
      left: 0,
      icon: 'circle',
      itemWidth: 8,
      itemHeight: 8,
      textStyle: { color: textColor, fontSize: 11 }
    },
    tooltip: {
      trigger: 'axis',
      backgroundColor: tooltipBg,
      borderColor: dark ? 'rgba(255,255,255,0.1)' : 'rgba(15,23,42,0.08)',
      borderWidth: 1,
      padding: [10, 14],
      textStyle: { color: tooltipText, fontSize: 12 },
      axisPointer: {
        type: 'line',
        lineStyle: { color: rgba(primary, 0.45), width: 1.5, type: 'dashed' }
      },
      formatter: (params: unknown) => {
        const list = (Array.isArray(params) ? params : [])
          .slice()
          .sort((a: { value?: number }, b: { value?: number }) => Number(b.value || 0) - Number(a.value || 0))
        if (!list.length) return ''
        const rows = list
          .map(
            (item: { marker?: string; seriesName?: string; value?: number }) =>
              `<div style="display:flex;align-items:center;justify-content:space-between;gap:16px;margin-top:4px;">
                <span>${item.marker || ''}${item.seriesName || ''}</span>
                <strong style="font-variant-numeric:tabular-nums;">${formatUserTrendValue(Number(item.value || 0))}</strong>
              </div>`
          )
          .join('')
        return `<div style="min-width:190px;"><div style="font-weight:600;margin-bottom:4px;">${list[0]?.axisValue || ''}</div>${rows}</div>`
      }
    },
    xAxis: {
      type: 'category',
      boundaryGap: false,
      data: sortedDates,
      axisLine: { show: false },
      axisTick: { show: false },
      axisLabel: { color: textColor, fontSize: 11, margin: 12 }
    },
    yAxis: {
      type: 'value',
      axisLine: { show: false },
      axisTick: { show: false },
      splitLine: { lineStyle: { color: splitLineColor, type: 'dashed' } },
      axisLabel: {
        color: textColor,
        fontSize: 11,
        formatter: (val: number) => formatUserTrendValue(val)
      }
    },
    series
  }
})

const goToUserUsage = (item: UserSpendingRankingItem) => {
  void router.push({
    path: '/admin/usage',
    query: {
      user_id: String(item.user_id),
      start_date: startDate.value,
      end_date: endDate.value
    }
  })
}

const onDateRangeChange = (range: { startDate: string; endDate: string; preset: string | null }) => {
  const start = new Date(range.startDate)
  const end = new Date(range.endDate)
  const daysDiff = Math.ceil((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24))
  granularity.value = daysDiff <= 1 ? 'hour' : 'day'
  loadChartData()
}

const loadDashboardSnapshot = async (includeStats: boolean) => {
  const currentSeq = ++chartLoadSeq
  if (includeStats && !stats.value) {
    loading.value = true
  }
  chartsLoading.value = true
  try {
    const response = await adminAPI.dashboard.getSnapshotV2({
      start_date: startDate.value,
      end_date: endDate.value,
      granularity: granularity.value,
      include_stats: includeStats,
      include_trend: true,
      include_model_stats: true,
      include_group_stats: false,
      include_users_trend: false
    })
    if (currentSeq !== chartLoadSeq) return
    if (includeStats && response.stats) {
      stats.value = response.stats
    }
    trendData.value = response.trend || []
    modelStats.value = response.models || []
  } catch (error) {
    if (currentSeq !== chartLoadSeq) return
    appStore.showError(t('admin.dashboard.failedToLoad'))
    console.error('Error loading dashboard snapshot:', error)
  } finally {
    if (currentSeq === chartLoadSeq) {
      loading.value = false
      chartsLoading.value = false
    }
  }
}

const setUserTrendMetric = (metric: 'tokens' | 'actual_cost') => {
  if (userTrendMetric.value === metric) return
  userTrendMetric.value = metric
  userTrend.value = []
  loadUsersTrend()
}

const loadUsersTrend = async () => {
  const currentSeq = ++usersTrendLoadSeq
  userTrendLoading.value = true
  try {
    const response = await adminAPI.dashboard.getUserUsageTrend({
      start_date: startDate.value,
      end_date: endDate.value,
      granularity: granularity.value,
      limit: 12,
      metric: userTrendMetric.value
    })
    if (currentSeq !== usersTrendLoadSeq) return
    userTrend.value = response.trend || []
  } catch (error) {
    if (currentSeq !== usersTrendLoadSeq) return
    console.error('Error loading users trend:', error)
    userTrend.value = []
  } finally {
    if (currentSeq === usersTrendLoadSeq) {
      userTrendLoading.value = false
    }
  }
}

const loadUserSpendingRanking = async () => {
  const currentSeq = ++rankingLoadSeq
  rankingLoading.value = true
  rankingError.value = false
  try {
    const response = await adminAPI.dashboard.getUserSpendingRanking({
      start_date: startDate.value,
      end_date: endDate.value,
      limit: rankingLimit
    })
    if (currentSeq !== rankingLoadSeq) return
    rankingItems.value = response.ranking || []
    rankingTotalActualCost.value = response.total_actual_cost || 0
    rankingTotalRequests.value = response.total_requests || 0
    rankingTotalTokens.value = response.total_tokens || 0
  } catch (error) {
    if (currentSeq !== rankingLoadSeq) return
    console.error('Error loading user spending ranking:', error)
    rankingItems.value = []
    rankingTotalActualCost.value = 0
    rankingTotalRequests.value = 0
    rankingTotalTokens.value = 0
    rankingError.value = true
  } finally {
    if (currentSeq === rankingLoadSeq) {
      rankingLoading.value = false
    }
  }
}

const loadDashboardStats = async () => {
  await Promise.all([
    loadDashboardSnapshot(true),
    loadUsersTrend(),
    loadUserSpendingRanking()
  ])
}

const loadChartData = async () => {
  await Promise.all([
    loadDashboardSnapshot(false),
    loadUsersTrend(),
    loadUserSpendingRanking()
  ])
}

onMounted(() => {
  void refreshBatchImageAccess()
  loadDashboardStats()
})
</script>

<style scoped>
.art-hero-bar {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
  padding: 1rem 1.35rem;
  border-radius: calc(var(--custom-radius) + 4px);
  background: linear-gradient(
    120deg,
    rgb(var(--art-primary-500) / 0.1) 0%,
    var(--default-box-color) 42%,
    var(--default-box-color) 100%
  );
  border: 1px solid var(--art-card-border);
  box-shadow: var(--art-card-shadow);
}

.art-hero-left {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.9rem;
}

.art-hero-badge {
  display: inline-flex;
  align-items: center;
  gap: 0.45rem;
  padding: 0.35rem 0.75rem;
  border-radius: 9999px;
  font-size: 0.8rem;
  font-weight: 700;
  color: var(--main-color);
  background: rgb(var(--art-primary-500) / 0.12);
}

.art-live-dot {
  width: 0.45rem;
  height: 0.45rem;
  border-radius: 9999px;
  background: #13deb9;
  box-shadow: 0 0 0 3px rgba(19, 222, 185, 0.25);
}

.art-hero-metrics {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.55rem;
}

.art-hero-pill {
  display: inline-flex;
  align-items: baseline;
  gap: 0.35rem;
  padding: 0.25rem 0.65rem;
  border-radius: 0.55rem;
  background: var(--art-gray-100);
  border: 1px solid var(--art-card-border);
  font-size: 0.75rem;
}

.art-hero-pill .pill-k {
  color: var(--art-gray-500);
}

.art-hero-pill .pill-v {
  color: var(--art-gray-900);
  font-weight: 600;
}

.art-hero-controls {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.6rem;
}

.art-chip-ok {
  display: inline-flex;
  align-items: center;
  padding: 0.1rem 0.48rem;
  border-radius: 9999px;
  background: rgba(16, 185, 129, 0.12);
  color: #10b981;
  font-weight: 600;
}

.art-chip-err {
  display: inline-flex;
  align-items: center;
  padding: 0.1rem 0.48rem;
  border-radius: 9999px;
  background: rgba(255, 77, 79, 0.12);
  color: #ff4d4f;
  font-weight: 600;
}

.art-chip-violet {
  display: inline-flex;
  align-items: center;
  padding: 0.12rem 0.5rem;
  border-radius: 9999px;
  background: rgba(139, 92, 246, 0.12);
  color: #8b5cf6;
  font-weight: 600;
}

.art-panel-card {
  border-radius: calc(var(--custom-radius) + 4px);
  background: var(--default-box-color);
  border: 1px solid var(--art-card-border);
  box-shadow: var(--art-card-shadow);
  padding: 1.25rem 1.4rem;
}

.art-panel-header {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 0.75rem;
  margin-bottom: 1rem;
}

.art-panel-title-wrap {
  display: flex;
  align-items: center;
  gap: 0.55rem;
}

.art-panel-bar {
  width: 0.25rem;
  height: 1.05rem;
  border-radius: 9999px;
  background: linear-gradient(180deg, var(--main-color), var(--art-secondary));
}

.art-panel-title {
  margin: 0;
  font-size: 0.95rem;
  font-weight: 600;
  color: var(--art-gray-900);
}

.art-pill-group {
  display: inline-flex;
  padding: 0.18rem;
  border-radius: 0.55rem;
  background: var(--art-gray-200);
  gap: 0.15rem;
}

.art-pill-btn {
  padding: 0.24rem 0.65rem;
  border-radius: 0.42rem;
  font-size: 0.75rem;
  font-weight: 500;
  color: var(--art-gray-600);
  cursor: pointer;
  transition: all 0.15s ease;
}

.art-pill-btn.is-active {
  background: var(--default-box-color);
  color: var(--main-color);
  font-weight: 600;
  box-shadow: 0 1px 3px rgba(15, 23, 42, 0.08);
}

.art-action-tile {
  display: flex;
  align-items: center;
  gap: 0.85rem;
  padding: 0.9rem 1rem;
  border-radius: calc(var(--custom-radius) + 1px);
  background: var(--art-gray-100);
  border: 1px solid var(--art-card-border);
  cursor: pointer;
  transition:
    transform 0.18s ease,
    border-color 0.18s ease,
    background-color 0.18s ease,
    box-shadow 0.18s ease;
}

.art-action-tile:hover {
  transform: translateY(-2px);
  background: var(--default-box-color);
  border-color: rgb(var(--art-primary-500) / 0.35);
  box-shadow: var(--art-card-shadow);
}

.art-tile-icon {
  width: 2.65rem;
  height: 2.65rem;
  border-radius: 0.75rem;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}
</style>
