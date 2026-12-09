<template>
  <div class="art-dist-card">
    <!-- Header + Controls -->
    <div class="art-dist-header">
      <div class="art-dist-title-wrap">
        <span class="art-dist-bar"></span>
        <h3 class="art-dist-title">
          {{
            activeView === 'spending_ranking'
              ? t('admin.dashboard.spendingRankingTitle')
              : t('admin.dashboard.modelDistribution')
          }}
        </h3>
      </div>

      <div class="art-dist-controls">
        <!-- View Switcher: Model Distribution / User Spending Ranking -->
        <div v-if="enableRankingView" class="art-pill-group">
          <button
            type="button"
            class="art-pill-btn"
            :class="{ 'is-active': activeView === 'model_distribution' }"
            @click="activeView = 'model_distribution'"
          >
            {{ t('admin.dashboard.viewModelDistribution') }}
          </button>
          <button
            type="button"
            class="art-pill-btn"
            :class="{ 'is-active': activeView === 'spending_ranking' }"
            @click="activeView = 'spending_ranking'"
          >
            {{ t('admin.dashboard.viewSpendingRanking') }}
          </button>
        </div>

        <!-- Source Toggle -->
        <div v-if="showSourceToggle && activeView === 'model_distribution'" class="art-pill-group">
          <button
            type="button"
            class="art-pill-btn"
            :class="{ 'is-active': source === 'requested' }"
            @click="emit('update:source', 'requested')"
          >
            {{ t('usage.requestedModel') }}
          </button>
          <button
            type="button"
            class="art-pill-btn"
            :class="{ 'is-active': source === 'upstream' }"
            @click="emit('update:source', 'upstream')"
          >
            {{ t('usage.upstreamModel') }}
          </button>
          <button
            type="button"
            class="art-pill-btn"
            :class="{ 'is-active': source === 'mapping' }"
            @click="emit('update:source', 'mapping')"
          >
            {{ t('usage.mapping') }}
          </button>
        </div>

        <!-- Metric Toggle -->
        <div v-if="showMetricToggle && activeView === 'model_distribution'" class="art-pill-group">
          <button
            type="button"
            class="art-pill-btn"
            :class="{ 'is-active': metric === 'tokens' }"
            @click="emit('update:metric', 'tokens')"
          >
            {{ t('admin.dashboard.tokens') }}
          </button>
          <button
            type="button"
            class="art-pill-btn"
            :class="{ 'is-active': metric === 'actual_cost' }"
            @click="emit('update:metric', 'actual_cost')"
          >
            {{ t('admin.dashboard.actual') }}
          </button>
        </div>
      </div>
    </div>

    <!-- Body: Model Distribution View -->
    <template v-if="activeView === 'model_distribution'">
      <div v-if="loading" class="flex h-[280px] items-center justify-center">
        <LoadingSpinner />
      </div>
      <div v-else-if="activeStats.length > 0" class="art-dist-grid">
        <!-- Left: ECharts Rounded Donut Ring -->
        <div class="art-dist-chart-col">
          <ArtEChart :option="ringOption" height="250px" />
        </div>

        <!-- Right: Art Design Pro Ranked Progress List -->
        <div class="art-dist-list-col">
          <div v-for="(item, idx) in activeStats" :key="item.model" class="art-dist-row-wrap">
            <div
              class="art-dist-row"
              :class="{ 'is-clickable': enableBreakdown }"
              @click="enableBreakdown && toggleBreakdown('model', item.model)"
            >
              <div class="art-dist-row-top">
                <div class="art-dist-name-wrap">
                  <span
                    class="art-dist-dot"
                    :style="{ backgroundColor: palette[idx % palette.length] }"
                  ></span>
                  <span class="art-dist-name" :title="item.model">{{ item.model }}</span>
                </div>
                <div class="art-dist-nums">
                  <span class="art-num-main tabular-nums">
                    {{
                      metric === 'actual_cost'
                        ? `$${formatCost(item.actual_cost)}`
                        : formatTokens(item.total_tokens)
                    }}
                  </span>
                  <span class="art-num-pct tabular-nums">{{ calcShare(item) }}%</span>
                </div>
              </div>

              <div class="art-progress-track">
                <div
                  class="art-progress-fill"
                  :style="{
                    width: `${calcShare(item)}%`,
                    backgroundColor: palette[idx % palette.length]
                  }"
                ></div>
              </div>

              <div class="art-dist-row-sub">
                <span>{{ formatNumber(item.requests) }} req</span>
                <span>{{ formatTokens(item.total_tokens) }} tokens</span>
                <span class="text-emerald-600 dark:text-emerald-400">
                  ${{ formatCost(item.actual_cost) }}
                </span>
                <span v-if="showAccountCost" class="text-amber-500">
                  / ${{ formatCost(item.account_cost || 0) }}
                </span>
              </div>
            </div>

            <!-- Expandable User Breakdown -->
            <div
              v-if="enableBreakdown && expandedKey === `model-${item.model}`"
              class="mt-2 overflow-x-auto rounded-lg border border-gray-200/70 bg-gray-50/70 p-2 dark:border-dark-700 dark:bg-dark-900/50"
            >
              <table class="w-full text-xs">
                <UserBreakdownSubTable
                  :items="breakdownItems"
                  :loading="breakdownLoading"
                  :colspan="showAccountCost ? 6 : 5"
                  :show-account-cost="showAccountCost"
                />
              </table>
            </div>
          </div>
        </div>
      </div>
      <div
        v-else
        class="flex h-[280px] items-center justify-center text-sm text-gray-500 dark:text-dark-400"
      >
        {{ t('admin.dashboard.noDataAvailable') }}
      </div>
    </template>

    <!-- Body: User Spending Ranking View -->
    <template v-else>
      <div v-if="rankingLoading" class="flex h-[280px] items-center justify-center">
        <LoadingSpinner />
      </div>
      <div
        v-else-if="rankingError"
        class="flex h-[280px] items-center justify-center text-sm text-rose-500"
      >
        {{ t('admin.dashboard.failedToLoad') }}
      </div>
      <div v-else-if="rankingDisplayItems.length > 0" class="art-dist-grid">
        <div class="art-dist-chart-col">
          <ArtEChart :option="rankingRingOption" height="250px" />
        </div>
        <div class="art-dist-list-col">
          <div
            v-for="(item, idx) in rankingDisplayItems"
            :key="item.isOther ? 'other' : item.user_id"
            class="art-dist-row"
            :class="{ 'is-clickable': !item.isOther }"
            @click="!item.isOther && emit('ranking-click', item)"
          >
            <div class="art-dist-row-top">
              <div class="art-dist-name-wrap">
                <span class="art-rank-badge" :class="{ 'is-top': idx < 3 && !item.isOther }">
                  {{ item.isOther ? '·' : idx + 1 }}
                </span>
                <span class="art-dist-name" :title="rankingLabel(item)">
                  {{ rankingLabel(item) }}
                </span>
              </div>
              <div class="art-dist-nums">
                <span class="art-num-main text-emerald-600 dark:text-emerald-400 tabular-nums">
                  ${{ formatCost(item.actual_cost) }}
                </span>
                <span class="art-num-pct tabular-nums">{{ calcRankingShare(item) }}%</span>
              </div>
            </div>
            <div class="art-progress-track">
              <div
                class="art-progress-fill"
                :style="{
                  width: `${calcRankingShare(item)}%`,
                  backgroundColor: palette[idx % palette.length]
                }"
              ></div>
            </div>
            <div class="art-dist-row-sub">
              <span>{{ formatNumber(item.requests) }} req</span>
              <span>{{ formatTokens(item.tokens) }} tokens</span>
            </div>
          </div>
        </div>
      </div>
      <div
        v-else
        class="flex h-[280px] items-center justify-center text-sm text-gray-500 dark:text-dark-400"
      >
        {{ t('admin.dashboard.noDataAvailable') }}
      </div>
    </template>
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import type { EChartsCoreOption } from 'echarts/core'
import LoadingSpinner from '@/components/common/LoadingSpinner.vue'
import UserBreakdownSubTable from '@/components/charts/UserBreakdownSubTable.vue'
import type { ModelStat, UserSpendingRankingItem, UserBreakdownItem } from '@/types'
import { getUserBreakdown } from '@/api/admin/dashboard'
import ArtEChart from '../components/ArtEChart.vue'
import { getArtChartPalette } from '../config'
import { useArtTheme } from '../useArtTheme'

const { t } = useI18n()
const { isDark, state } = useArtTheme()

type DistributionMetric = 'tokens' | 'actual_cost'
type ModelSource = 'requested' | 'upstream' | 'mapping'
type RankingDisplayItem = UserSpendingRankingItem & { isOther?: boolean }

const props = withDefaults(
  defineProps<{
    modelStats: ModelStat[]
    upstreamModelStats?: ModelStat[]
    mappingModelStats?: ModelStat[]
    source?: ModelSource
    enableRankingView?: boolean
    rankingItems?: UserSpendingRankingItem[]
    rankingTotalActualCost?: number
    rankingTotalRequests?: number
    rankingTotalTokens?: number
    loading?: boolean
    metric?: DistributionMetric
    showSourceToggle?: boolean
    showMetricToggle?: boolean
    enableBreakdown?: boolean
    showAccountCost?: boolean
    rankingLoading?: boolean
    rankingError?: boolean
    startDate?: string
    endDate?: string
    filters?: Record<string, any>
  }>(),
  {
    upstreamModelStats: () => [],
    mappingModelStats: () => [],
    source: 'requested',
    enableRankingView: false,
    rankingItems: () => [],
    rankingTotalActualCost: 0,
    rankingTotalRequests: 0,
    rankingTotalTokens: 0,
    loading: false,
    metric: 'tokens',
    showSourceToggle: false,
    showMetricToggle: false,
    enableBreakdown: true,
    showAccountCost: true,
    rankingLoading: false,
    rankingError: false
  }
)

const emit = defineEmits<{
  'update:metric': [value: DistributionMetric]
  'update:source': [value: ModelSource]
  'ranking-click': [item: UserSpendingRankingItem]
}>()

const activeView = ref<'model_distribution' | 'spending_ranking'>('model_distribution')
const expandedKey = ref<string | null>(null)
const breakdownItems = ref<UserBreakdownItem[]>([])
const breakdownLoading = ref(false)

const palette = computed(() => getArtChartPalette(state.primaryColor || '#5D87FF'))

const activeStats = computed<ModelStat[]>(() => {
  if (props.source === 'upstream' && props.upstreamModelStats.length) {
    return props.upstreamModelStats
  }
  if (props.source === 'mapping' && props.mappingModelStats.length) {
    return props.mappingModelStats
  }
  return props.modelStats || []
})

const totalMetricValue = computed(() =>
  activeStats.value.reduce(
    (sum, item) => sum + (props.metric === 'actual_cost' ? item.actual_cost || 0 : item.total_tokens || 0),
    0
  )
)

const calcShare = (item: ModelStat): number => {
  const total = totalMetricValue.value
  if (!total) return 0
  const val = props.metric === 'actual_cost' ? item.actual_cost || 0 : item.total_tokens || 0
  return Math.max(0, Math.min(100, Number(((val / total) * 100).toFixed(1))))
}

const rankingDisplayItems = computed<RankingDisplayItem[]>(() => {
  const list: RankingDisplayItem[] = [...(props.rankingItems || [])]
  const sumCost = list.reduce((s, i) => s + (i.actual_cost || 0), 0)
  const diffCost = Math.max(0, (props.rankingTotalActualCost || 0) - sumCost)
  if (diffCost > 0.0001) {
    const sumReq = list.reduce((s, i) => s + (i.requests || 0), 0)
    const sumTok = list.reduce((s, i) => s + (i.tokens || 0), 0)
    list.push({
      user_id: -1,
      username: '',
      email: '',
      requests: Math.max(0, (props.rankingTotalRequests || 0) - sumReq),
      tokens: Math.max(0, (props.rankingTotalTokens || 0) - sumTok),
      actual_cost: diffCost,
      isOther: true
    })
  }
  return list
})

const calcRankingShare = (item: RankingDisplayItem): number => {
  const total = props.rankingTotalActualCost || rankingDisplayItems.value.reduce((s, i) => s + (i.actual_cost || 0), 0)
  if (!total) return 0
  return Math.max(0, Math.min(100, Number((((item.actual_cost || 0) / total) * 100).toFixed(1))))
}

const rankingLabel = (item: RankingDisplayItem): string => {
  if (item.isOther) return t('admin.dashboard.spendingRankingOther')
  const username = item.username?.trim()
  if (username) return username
  const email = item.email?.trim()
  return email || t('admin.redeem.userPrefix', { id: item.user_id })
}

const toggleBreakdown = async (type: string, id: string) => {
  const key = `${type}-${id}`
  if (expandedKey.value === key) {
    expandedKey.value = null
    return
  }
  expandedKey.value = key
  breakdownLoading.value = true
  breakdownItems.value = []
  try {
    const res = await getUserBreakdown({
      ...props.filters,
      start_date: props.startDate,
      end_date: props.endDate,
      model: id,
      model_source: props.source
    })
    breakdownItems.value = res.users || []
  } catch {
    breakdownItems.value = []
  } finally {
    breakdownLoading.value = false
  }
}

const formatTokens = (value: number): string => {
  if (!Number.isFinite(value)) return '0'
  if (value >= 1_000_000_000) return `${(value / 1_000_000_000).toFixed(2)}B`
  if (value >= 1_000_000) return `${(value / 1_000_000).toFixed(2)}M`
  if (value >= 1_000) return `${(value / 1_000).toFixed(1)}K`
  return Math.round(value).toLocaleString()
}

const formatNumber = (value: number): string => (Number(value) || 0).toLocaleString()

const formatCost = (value: number): string => {
  const n = Number(value) || 0
  if (n >= 1000) return `${(n / 1000).toFixed(2)}K`
  if (n >= 1) return n.toFixed(2)
  if (n >= 0.01) return n.toFixed(3)
  return n.toFixed(4)
}

function buildRingOption(
  seriesData: Array<{ name: string; value: number }>,
  centerTitle: string,
  centerSub: string,
  valueFormatter: (v: number) => string
): EChartsCoreOption {
  const dark = isDark.value
  const cardBg = dark ? '#151821' : '#ffffff'
  const textMain = dark ? '#eef1f7' : '#1f263b'
  const textSub = dark ? '#9099b2' : '#6d7b97'

  return {
    animationDuration: 700,
    color: palette.value,
    title: {
      text: centerTitle,
      subtext: centerSub,
      left: 'center',
      top: '39%',
      itemGap: 4,
      textStyle: {
        fontSize: 18,
        fontWeight: 700,
        color: textMain
      },
      subtextStyle: {
        fontSize: 11,
        color: textSub
      }
    },
    tooltip: {
      trigger: 'item',
      backgroundColor: dark ? 'rgba(21,24,33,0.96)' : 'rgba(255,255,255,0.98)',
      borderColor: dark ? 'rgba(255,255,255,0.1)' : 'rgba(15,23,42,0.08)',
      borderWidth: 1,
      textStyle: { color: textMain, fontSize: 12 },
      formatter: (p: { name?: string; value?: number; percent?: number; marker?: string }) =>
        `${p.marker || ''}<strong>${p.name || ''}</strong><br/>${valueFormatter(Number(p.value || 0))} (${p.percent || 0}%)`
    },
    series: [
      {
        type: 'pie',
        radius: ['58%', '82%'],
        center: ['50%', '50%'],
        avoidLabelOverlap: true,
        itemStyle: {
          borderRadius: 8,
          borderColor: cardBg,
          borderWidth: 3
        },
        label: { show: false },
        emphasis: {
          scale: true,
          scaleSize: 6
        },
        data: seriesData
      }
    ]
  }
}

const ringOption = computed<EChartsCoreOption | null>(() => {
  if (!activeStats.value.length) return null
  const isCost = props.metric === 'actual_cost'
  return buildRingOption(
    activeStats.value.map((m) => ({
      name: m.model,
      value: isCost ? m.actual_cost || 0 : m.total_tokens || 0
    })),
    isCost ? `$${formatCost(totalMetricValue.value)}` : formatTokens(totalMetricValue.value),
    isCost ? t('admin.dashboard.actual') : 'Total Tokens',
    (v) => (isCost ? `$${formatCost(v)}` : `${formatTokens(v)} tokens`)
  )
})

const rankingRingOption = computed<EChartsCoreOption | null>(() => {
  if (!rankingDisplayItems.value.length) return null
  const total =
    props.rankingTotalActualCost ||
    rankingDisplayItems.value.reduce((s, i) => s + (i.actual_cost || 0), 0)
  return buildRingOption(
    rankingDisplayItems.value.map((item) => ({
      name: rankingLabel(item),
      value: item.actual_cost || 0
    })),
    `$${formatCost(total)}`,
    t('admin.dashboard.actual'),
    (v) => `$${formatCost(v)}`
  )
})
</script>

<style scoped>
.art-dist-card {
  border-radius: calc(var(--custom-radius) + 4px);
  background: var(--default-box-color);
  border: 1px solid var(--art-card-border);
  box-shadow: var(--art-card-shadow);
  padding: 1.25rem 1.4rem;
}

.art-dist-header {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 0.65rem;
  margin-bottom: 1rem;
}

.art-dist-title-wrap {
  display: flex;
  align-items: center;
  gap: 0.55rem;
}

.art-dist-bar {
  width: 0.25rem;
  height: 1.05rem;
  border-radius: 9999px;
  background: linear-gradient(180deg, var(--main-color), var(--art-secondary));
}

.art-dist-title {
  margin: 0;
  font-size: 0.95rem;
  font-weight: 600;
  color: var(--art-gray-900);
}

.art-dist-controls {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.45rem;
}

.art-pill-group {
  display: inline-flex;
  padding: 0.18rem;
  border-radius: 0.55rem;
  background: var(--art-gray-200);
  gap: 0.15rem;
}

.art-pill-btn {
  padding: 0.24rem 0.55rem;
  border-radius: 0.42rem;
  font-size: 0.72rem;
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

.art-dist-grid {
  display: grid;
  grid-template-columns: 1fr;
  gap: 1.25rem;
  align-items: center;
}

@media (min-width: 640px) {
  .art-dist-grid {
    grid-template-columns: 220px minmax(0, 1fr);
  }
}

.art-dist-list-col {
  max-height: 270px;
  overflow-y: auto;
  display: flex;
  flex-direction: column;
  gap: 0.65rem;
  padding-right: 0.25rem;
}

.art-dist-row {
  padding: 0.5rem 0.65rem;
  border-radius: 0.65rem;
  background: var(--art-gray-100);
  border: 1px solid transparent;
  transition: background-color 0.15s ease, border-color 0.15s ease;
}

.art-dist-row.is-clickable {
  cursor: pointer;
}

.art-dist-row:hover {
  background: var(--art-hover-color);
  border-color: var(--art-card-border);
}

.art-dist-row-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.5rem;
}

.art-dist-name-wrap {
  display: flex;
  align-items: center;
  gap: 0.45rem;
  min-width: 0;
}

.art-dist-dot {
  width: 0.55rem;
  height: 0.55rem;
  border-radius: 9999px;
  flex-shrink: 0;
}

.art-rank-badge {
  width: 1.25rem;
  height: 1.25rem;
  border-radius: 0.375rem;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  font-size: 0.7rem;
  font-weight: 700;
  background: var(--art-gray-200);
  color: var(--art-gray-700);
  flex-shrink: 0;
}

.art-rank-badge.is-top {
  background: rgb(var(--art-primary-500) / 0.16);
  color: var(--main-color);
}

.art-dist-name {
  font-size: 0.8rem;
  font-weight: 600;
  color: var(--art-gray-900);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.art-dist-nums {
  display: flex;
  align-items: baseline;
  gap: 0.45rem;
  flex-shrink: 0;
}

.art-num-main {
  font-size: 0.8rem;
  font-weight: 700;
  color: var(--art-gray-900);
}

.art-num-pct {
  font-size: 0.72rem;
  color: var(--art-gray-500);
}

.art-progress-track {
  margin-top: 0.4rem;
  height: 0.32rem;
  border-radius: 9999px;
  background: var(--art-gray-200);
  overflow: hidden;
}

.art-progress-fill {
  height: 100%;
  border-radius: 9999px;
  transition: width 0.5s cubic-bezier(0.22, 1, 0.36, 1);
}

.art-dist-row-sub {
  margin-top: 0.35rem;
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
  font-size: 0.7rem;
  color: var(--art-gray-600);
}
</style>
