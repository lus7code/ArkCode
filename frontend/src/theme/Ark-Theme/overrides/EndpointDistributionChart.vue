<template>
  <div class="art-dist-card">
    <div class="art-dist-header">
      <div class="art-dist-title-wrap">
        <span class="art-dist-bar"></span>
        <h3 class="art-dist-title">{{ title || t('usage.endpointDistribution') }}</h3>
      </div>

      <div class="art-dist-controls">
        <div v-if="showSourceToggle" class="art-pill-group">
          <button
            type="button"
            class="art-pill-btn"
            :class="{ 'is-active': source === 'inbound' }"
            @click="emit('update:source', 'inbound')"
          >
            {{ t('usage.inbound') }}
          </button>
          <button
            type="button"
            class="art-pill-btn"
            :class="{ 'is-active': source === 'upstream' }"
            @click="emit('update:source', 'upstream')"
          >
            {{ t('usage.upstream') }}
          </button>
          <button
            type="button"
            class="art-pill-btn"
            :class="{ 'is-active': source === 'path' }"
            @click="emit('update:source', 'path')"
          >
            {{ t('usage.path') }}
          </button>
        </div>

        <div v-if="showMetricToggle" class="art-pill-group">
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

    <div v-if="loading" class="flex h-[260px] items-center justify-center">
      <LoadingSpinner />
    </div>
    <div v-else-if="activeStats.length > 0" class="art-dist-grid">
      <div class="art-dist-chart-col">
        <ArtEChart :option="ringOption" height="240px" />
      </div>
      <div class="art-dist-list-col">
        <div v-for="(ep, idx) in activeStats" :key="ep.endpoint" class="art-dist-row-wrap">
          <div
            class="art-dist-row"
            :class="{ 'is-clickable': enableBreakdown }"
            @click="enableBreakdown && toggleBreakdown(ep.endpoint)"
          >
            <div class="art-dist-row-top">
              <div class="art-dist-name-wrap">
                <span
                  class="art-dist-dot"
                  :style="{ backgroundColor: palette[idx % palette.length] }"
                ></span>
                <span class="art-dist-name font-mono" :title="ep.endpoint">{{ ep.endpoint }}</span>
              </div>
              <div class="art-dist-nums">
                <span class="art-num-main tabular-nums">
                  {{
                    metric === 'actual_cost'
                      ? `$${formatCost(ep.actual_cost)}`
                      : formatTokens(ep.total_tokens)
                  }}
                </span>
                <span class="art-num-pct tabular-nums">{{ calcShare(ep) }}%</span>
              </div>
            </div>
            <div class="art-progress-track">
              <div
                class="art-progress-fill"
                :style="{
                  width: `${calcShare(ep)}%`,
                  backgroundColor: palette[idx % palette.length]
                }"
              ></div>
            </div>
            <div class="art-dist-row-sub">
              <span>{{ formatNumber(ep.requests) }} req</span>
              <span>{{ formatTokens(ep.total_tokens) }} tokens</span>
              <span class="text-emerald-600 dark:text-emerald-400">
                ${{ formatCost(ep.actual_cost) }}
              </span>
            </div>
          </div>

          <div
            v-if="enableBreakdown && expandedKey === ep.endpoint"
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
      class="flex h-[260px] items-center justify-center text-sm text-gray-500 dark:text-dark-400"
    >
      {{ t('admin.dashboard.noDataAvailable') }}
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import type { EChartsCoreOption } from 'echarts/core'
import LoadingSpinner from '@/components/common/LoadingSpinner.vue'
import UserBreakdownSubTable from '@/components/charts/UserBreakdownSubTable.vue'
import type { EndpointStat, UserBreakdownItem } from '@/types'
import { getUserBreakdown } from '@/api/admin/dashboard'
import ArtEChart from '../components/ArtEChart.vue'
import { getArtChartPalette } from '../config'
import { useArtTheme } from '../useArtTheme'

const { t } = useI18n()
const { isDark, state } = useArtTheme()

type DistributionMetric = 'tokens' | 'actual_cost'
type EndpointSource = 'inbound' | 'upstream' | 'path'

const props = withDefaults(
  defineProps<{
    endpointStats: EndpointStat[]
    upstreamEndpointStats?: EndpointStat[]
    endpointPathStats?: EndpointStat[]
    loading?: boolean
    title?: string
    metric?: DistributionMetric
    source?: EndpointSource
    showMetricToggle?: boolean
    showSourceToggle?: boolean
    enableBreakdown?: boolean
    showAccountCost?: boolean
    startDate?: string
    endDate?: string
    filters?: Record<string, any>
  }>(),
  {
    upstreamEndpointStats: () => [],
    endpointPathStats: () => [],
    loading: false,
    title: '',
    metric: 'tokens',
    source: 'inbound',
    showMetricToggle: false,
    showSourceToggle: false,
    enableBreakdown: true,
    showAccountCost: true
  }
)

const emit = defineEmits<{
  'update:metric': [value: DistributionMetric]
  'update:source': [value: EndpointSource]
}>()

const expandedKey = ref<string | null>(null)
const breakdownItems = ref<UserBreakdownItem[]>([])
const breakdownLoading = ref(false)
const palette = computed(() => getArtChartPalette(state.primaryColor || '#5D87FF'))

const activeStats = computed<EndpointStat[]>(() => {
  if (props.source === 'upstream' && props.upstreamEndpointStats.length) {
    return props.upstreamEndpointStats
  }
  if (props.source === 'path' && props.endpointPathStats.length) {
    return props.endpointPathStats
  }
  return props.endpointStats || []
})

const totalValue = computed(() =>
  activeStats.value.reduce(
    (sum, ep) => sum + (props.metric === 'actual_cost' ? ep.actual_cost || 0 : ep.total_tokens || 0),
    0
  )
)

const calcShare = (ep: EndpointStat): number => {
  if (!totalValue.value) return 0
  const val = props.metric === 'actual_cost' ? ep.actual_cost || 0 : ep.total_tokens || 0
  return Math.max(0, Math.min(100, Number(((val / totalValue.value) * 100).toFixed(1))))
}

const toggleBreakdown = async (endpoint: string) => {
  if (expandedKey.value === endpoint) {
    expandedKey.value = null
    return
  }
  expandedKey.value = endpoint
  breakdownLoading.value = true
  breakdownItems.value = []
  try {
    const res = await getUserBreakdown({
      ...props.filters,
      start_date: props.startDate,
      end_date: props.endDate,
      endpoint,
      endpoint_type: props.source
    })
    breakdownItems.value = res.users || []
  } catch {
    breakdownItems.value = []
  } finally {
    breakdownLoading.value = false
  }
}

const formatTokens = (v: number): string => {
  if (!Number.isFinite(v)) return '0'
  if (v >= 1_000_000_000) return `${(v / 1_000_000_000).toFixed(2)}B`
  if (v >= 1_000_000) return `${(v / 1_000_000).toFixed(2)}M`
  if (v >= 1_000) return `${(v / 1_000).toFixed(1)}K`
  return Math.round(v).toLocaleString()
}
const formatNumber = (v: number): string => (Number(v) || 0).toLocaleString()
const formatCost = (v: number): string => {
  const n = Number(v) || 0
  if (n >= 1000) return `${(n / 1000).toFixed(2)}K`
  if (n >= 1) return n.toFixed(2)
  if (n >= 0.01) return n.toFixed(3)
  return n.toFixed(4)
}

const ringOption = computed<EChartsCoreOption | null>(() => {
  if (!activeStats.value.length) return null
  const dark = isDark.value
  const isCost = props.metric === 'actual_cost'
  const cardBg = dark ? '#151821' : '#ffffff'
  const textMain = dark ? '#eef1f7' : '#1f263b'
  const textSub = dark ? '#9099b2' : '#6d7b97'

  return {
    animationDuration: 700,
    color: palette.value,
    title: {
      text: isCost ? `$${formatCost(totalValue.value)}` : formatTokens(totalValue.value),
      subtext: isCost ? t('admin.dashboard.actual') : 'Total Tokens',
      left: 'center',
      top: '39%',
      itemGap: 4,
      textStyle: { fontSize: 17, fontWeight: 700, color: textMain },
      subtextStyle: { fontSize: 11, color: textSub }
    },
    tooltip: {
      trigger: 'item',
      backgroundColor: dark ? 'rgba(21,24,33,0.96)' : 'rgba(255,255,255,0.98)',
      borderColor: dark ? 'rgba(255,255,255,0.1)' : 'rgba(15,23,42,0.08)',
      borderWidth: 1,
      textStyle: { color: textMain, fontSize: 12 }
    },
    series: [
      {
        type: 'pie',
        radius: ['58%', '82%'],
        center: ['50%', '50%'],
        itemStyle: { borderRadius: 8, borderColor: cardBg, borderWidth: 3 },
        label: { show: false },
        emphasis: { scale: true, scaleSize: 6 },
        data: activeStats.value.map((ep) => ({
          name: ep.endpoint,
          value: isCost ? ep.actual_cost || 0 : ep.total_tokens || 0
        }))
      }
    ]
  }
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
    grid-template-columns: 210px minmax(0, 1fr);
  }
}
.art-dist-list-col {
  max-height: 250px;
  overflow-y: auto;
  display: flex;
  flex-direction: column;
  gap: 0.6rem;
}
.art-dist-row {
  padding: 0.5rem 0.65rem;
  border-radius: 0.65rem;
  background: var(--art-gray-100);
  border: 1px solid transparent;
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
  gap: 0.4rem;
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
  transition: width 0.5s ease;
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
