<template>
  <div class="art-panel-card">
    <div class="art-panel-header">
      <div class="art-panel-title-wrap">
        <span class="art-panel-bar"></span>
        <div>
          <h3 class="art-panel-title">{{ t('admin.dashboard.tokenUsageTrend') }}</h3>
        </div>
      </div>
      <div v-if="trendData.length > 0" class="art-panel-summary">
        <span class="art-summary-chip">
          <span class="chip-label">Tokens</span>
          <strong class="chip-val tabular-nums">{{ formatTokens(summaryTotalTokens) }}</strong>
        </span>
        <span class="art-summary-chip is-accent">
          <span class="chip-label">{{ t('admin.dashboard.actual') }}</span>
          <strong class="chip-val tabular-nums">${{ formatCost(summaryActualCost) }}</strong>
        </span>
      </div>
    </div>

    <div class="art-panel-body">
      <div v-if="loading" class="flex h-[280px] items-center justify-center">
        <LoadingSpinner />
      </div>
      <ArtEChart v-else-if="trendData.length > 0 && chartOption" :option="chartOption" height="280px" />
      <div
        v-else
        class="flex h-[280px] flex-col items-center justify-center gap-2 text-sm text-gray-500 dark:text-dark-400"
      >
        <span>{{ t('admin.dashboard.noDataAvailable') }}</span>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import * as echarts from 'echarts/core'
import type { EChartsCoreOption } from 'echarts/core'
import LoadingSpinner from '@/components/common/LoadingSpinner.vue'
import type { TrendDataPoint } from '@/types'
import ArtEChart from '../components/ArtEChart.vue'
import { hexToRgb } from '../config'
import { useArtTheme } from '../useArtTheme'

const { t } = useI18n()
const { isDark, state } = useArtTheme()

const props = defineProps<{
  trendData: TrendDataPoint[]
  loading?: boolean
}>()

const formatTokens = (value: number): string => {
  if (!Number.isFinite(value)) return '0'
  if (value >= 1_000_000_000) return `${(value / 1_000_000_000).toFixed(2)}B`
  if (value >= 1_000_000) return `${(value / 1_000_000).toFixed(2)}M`
  if (value >= 1_000) return `${(value / 1_000).toFixed(2)}K`
  return Math.round(value).toLocaleString()
}

const formatCost = (value: number): string => {
  if (!Number.isFinite(value)) return '0.00'
  if (value >= 1000) return `${(value / 1000).toFixed(2)}K`
  if (value >= 1) return value.toFixed(2)
  if (value >= 0.01) return value.toFixed(3)
  return value.toFixed(4)
}

function rgba(hex: string, alpha: number): string {
  const { r, g, b } = hexToRgb(hex)
  return `rgba(${r}, ${g}, ${b}, ${alpha})`
}

function makeAreaGradient(hex: string, topAlpha: number) {
  return new echarts.graphic.LinearGradient(0, 0, 0, 1, [
    { offset: 0, color: rgba(hex, topAlpha) },
    { offset: 1, color: rgba(hex, 0.01) }
  ])
}

const summaryTotalTokens = computed(() =>
  props.trendData.reduce(
    (sum, d) =>
      sum +
      (d.input_tokens || 0) +
      (d.output_tokens || 0) +
      (d.cache_creation_tokens || 0) +
      (d.cache_read_tokens || 0),
    0
  )
)

const summaryActualCost = computed(() =>
  props.trendData.reduce((sum, d) => sum + (d.actual_cost || 0), 0)
)

const chartOption = computed<EChartsCoreOption | null>(() => {
  if (!props.trendData?.length) return null

  const dark = isDark.value
  const primary = state.primaryColor || '#5D87FF'
  const cOutput = '#13DEB9'
  const cCacheCreate = '#FFAE1F'
  const cCacheRead = '#49BEFF'
  const cHitRate = '#B48DF3'

  const textColor = dark ? '#9099b2' : '#6d7b97'
  const splitLineColor = dark ? 'rgba(255,255,255,0.06)' : 'rgba(15,23,42,0.06)'
  const tooltipBg = dark ? 'rgba(21, 24, 33, 0.96)' : 'rgba(255, 255, 255, 0.98)'
  const tooltipBorder = dark ? 'rgba(255,255,255,0.1)' : 'rgba(15,23,42,0.08)'
  const tooltipText = dark ? '#eef1f7' : '#1f263b'

  const labels = props.trendData.map((d) => d.date)
  const hitRates = props.trendData.map((d) => {
    const prompt = (d.input_tokens || 0) + (d.cache_read_tokens || 0) + (d.cache_creation_tokens || 0)
    return prompt > 0 ? Number(((d.cache_read_tokens / prompt) * 100).toFixed(1)) : 0
  })

  return {
    animationDuration: 750,
    animationEasing: 'cubicOut',
    grid: {
      top: 42,
      left: 12,
      right: 12,
      bottom: 8,
      containLabel: true
    },
    legend: {
      top: 0,
      left: 0,
      icon: 'circle',
      itemWidth: 8,
      itemHeight: 8,
      itemGap: 14,
      textStyle: {
        color: textColor,
        fontSize: 11
      }
    },
    tooltip: {
      trigger: 'axis',
      backgroundColor: tooltipBg,
      borderColor: tooltipBorder,
      borderWidth: 1,
      padding: [10, 14],
      textStyle: {
        color: tooltipText,
        fontSize: 12
      },
      axisPointer: {
        type: 'line',
        lineStyle: {
          color: rgba(primary, 0.45),
          width: 1.5,
          type: 'dashed'
        }
      },
      formatter: (params: unknown) => {
        const list = Array.isArray(params) ? params : []
        if (!list.length) return ''
        const idx = list[0]?.dataIndex ?? 0
        const point = props.trendData[idx]
        const rows = list
          .map((item: { marker?: string; seriesName?: string; value?: number }) => {
            const val =
              item.seriesName === 'Cache Hit Rate'
                ? `${Number(item.value || 0).toFixed(1)}%`
                : formatTokens(Number(item.value || 0))
            return `<div style="display:flex;align-items:center;justify-content:space-between;gap:16px;margin-top:4px;">
              <span>${item.marker || ''}${item.seriesName || ''}</span>
              <strong style="font-variant-numeric:tabular-nums;">${val}</strong>
            </div>`
          })
          .join('')
        const costFooter = point
          ? `<div style="margin-top:8px;padding-top:6px;border-top:1px solid ${splitLineColor};font-size:11px;color:${textColor};display:flex;justify-content:space-between;gap:12px;">
              <span>Actual: <b style="color:#10b981;">$${formatCost(point.actual_cost)}</b></span>
              <span>Standard: $${formatCost(point.cost)}</span>
            </div>`
          : ''
        return `<div style="min-width:190px;"><div style="font-weight:600;margin-bottom:4px;">${list[0]?.axisValue || ''}</div>${rows}${costFooter}</div>`
      }
    },
    xAxis: {
      type: 'category',
      boundaryGap: false,
      data: labels,
      axisLine: { show: false },
      axisTick: { show: false },
      axisLabel: {
        color: textColor,
        fontSize: 11,
        margin: 12
      }
    },
    yAxis: [
      {
        type: 'value',
        axisLine: { show: false },
        axisTick: { show: false },
        splitLine: {
          lineStyle: { color: splitLineColor, type: 'dashed' }
        },
        axisLabel: {
          color: textColor,
          fontSize: 11,
          formatter: (val: number) => formatTokens(val)
        }
      },
      {
        type: 'value',
        min: 0,
        max: 100,
        axisLine: { show: false },
        axisTick: { show: false },
        splitLine: { show: false },
        axisLabel: {
          color: textColor,
          fontSize: 11,
          formatter: '{value}%'
        }
      }
    ],
    series: [
      {
        name: 'Input',
        type: 'line',
        smooth: 0.42,
        showSymbol: false,
        symbolSize: 6,
        data: props.trendData.map((d) => d.input_tokens),
        lineStyle: { width: 2.5, color: primary },
        itemStyle: { color: primary },
        areaStyle: { color: makeAreaGradient(primary, dark ? 0.28 : 0.22) }
      },
      {
        name: 'Output',
        type: 'line',
        smooth: 0.42,
        showSymbol: false,
        symbolSize: 6,
        data: props.trendData.map((d) => d.output_tokens),
        lineStyle: { width: 2.5, color: cOutput },
        itemStyle: { color: cOutput },
        areaStyle: { color: makeAreaGradient(cOutput, dark ? 0.24 : 0.18) }
      },
      {
        name: 'Cache Creation',
        type: 'line',
        smooth: 0.42,
        showSymbol: false,
        symbolSize: 6,
        data: props.trendData.map((d) => d.cache_creation_tokens),
        lineStyle: { width: 2, color: cCacheCreate },
        itemStyle: { color: cCacheCreate },
        areaStyle: { color: makeAreaGradient(cCacheCreate, 0.12) }
      },
      {
        name: 'Cache Read',
        type: 'line',
        smooth: 0.42,
        showSymbol: false,
        symbolSize: 6,
        data: props.trendData.map((d) => d.cache_read_tokens),
        lineStyle: { width: 2, color: cCacheRead },
        itemStyle: { color: cCacheRead },
        areaStyle: { color: makeAreaGradient(cCacheRead, 0.12) }
      },
      {
        name: 'Cache Hit Rate',
        type: 'line',
        yAxisIndex: 1,
        smooth: 0.42,
        showSymbol: false,
        symbolSize: 6,
        data: hitRates,
        lineStyle: { width: 1.8, type: 'dashed', color: cHitRate },
        itemStyle: { color: cHitRate }
      }
    ]
  }
})
</script>

<style scoped>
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

.art-panel-summary {
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.art-summary-chip {
  display: inline-flex;
  align-items: center;
  gap: 0.35rem;
  padding: 0.22rem 0.6rem;
  border-radius: 9999px;
  font-size: 0.75rem;
  background: var(--art-gray-100);
  border: 1px solid var(--art-card-border);
  color: var(--art-gray-700);
}

.art-summary-chip.is-accent {
  background: rgba(16, 185, 129, 0.1);
  border-color: rgba(16, 185, 129, 0.22);
  color: #10b981;
}

.chip-label {
  opacity: 0.75;
}

.chip-val {
  font-weight: 600;
}
</style>
