<template>
  <div class="art-bar-card" :class="{ 'is-clickable': clickable }">
    <div class="art-bar-top">
      <div class="min-w-0 flex-1">
        <div class="art-bar-val">
          <slot name="value">
            <ArtCountTo
              v-if="typeof numericValue === 'number'"
              :value="numericValue"
              :prefix="prefix"
              :suffix="suffix"
              :formatter="valueFormatter"
            />
            <span v-else class="tabular-nums">{{ displayValue }}</span>
          </slot>
        </div>
        <p class="art-bar-label">{{ label }}</p>
      </div>
      <div v-if="$slots.badge || badgeText" class="shrink-0">
        <slot name="badge">
          <span class="bar-badge" :style="{ color: accentColor, backgroundColor: badgeBg }">
            {{ badgeText }}
          </span>
        </slot>
      </div>
    </div>

    <div v-if="$slots.footer" class="art-bar-footer">
      <slot name="footer" />
    </div>

    <div class="art-bar-chart">
      <ArtEChart :option="chartOption" height="54px" />
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import * as echarts from 'echarts/core'
import type { EChartsCoreOption } from 'echarts/core'
import ArtEChart from './ArtEChart.vue'
import ArtCountTo from './ArtCountTo.vue'
import { hexToRgb } from '../config'
import { useArtTheme } from '../useArtTheme'

const props = withDefaults(
  defineProps<{
    label: string
    numericValue?: number
    displayValue?: string | number
    prefix?: string
    suffix?: string
    valueFormatter?: (n: number) => string
    badgeText?: string
    color?: string
    seriesData?: number[]
    clickable?: boolean
  }>(),
  {
    prefix: '',
    suffix: '',
    seriesData: () => [],
    clickable: false
  }
)

const { state } = useArtTheme()
const accentColor = computed(() => props.color || state.primaryColor || '#5D87FF')

function rgba(hex: string, alpha: number): string {
  const { r, g, b } = hexToRgb(hex)
  return `rgba(${r}, ${g}, ${b}, ${alpha})`
}

const badgeBg = computed(() => rgba(accentColor.value, 0.12))

const resolvedSeries = computed(() => {
  const valid = (props.seriesData || []).filter((n) => Number.isFinite(n))
  if (valid.length >= 3) return valid.slice(-12)
  return [35, 52, 41, 68, 56, 82, 64, 90, 74]
})

const chartOption = computed<EChartsCoreOption>(() => ({
  animationDuration: 700,
  grid: { top: 4, right: 8, bottom: 2, left: 8 },
  xAxis: { type: 'category', show: false },
  yAxis: { type: 'value', show: false },
  tooltip: { show: false },
  series: [
    {
      type: 'bar',
      barWidth: '46%',
      silent: true,
      data: resolvedSeries.value,
      itemStyle: {
        borderRadius: [4, 4, 2, 2],
        color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
          { offset: 0, color: accentColor.value },
          { offset: 1, color: rgba(accentColor.value, 0.35) }
        ])
      }
    }
  ]
}))
</script>

<style scoped>
.art-bar-card {
  position: relative;
  overflow: hidden;
  border-radius: calc(var(--custom-radius) + 4px);
  background: var(--default-box-color);
  border: 1px solid var(--art-card-border);
  box-shadow: var(--art-card-shadow);
  min-height: 9.2rem;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  padding-bottom: 0.65rem;
  transition: transform 0.2s ease, box-shadow 0.2s ease, border-color 0.2s ease;
}

.art-bar-card:hover {
  transform: translateY(-2px);
  box-shadow: var(--art-card-shadow-hover);
  border-color: rgb(var(--art-primary-500) / 0.32);
}

.art-bar-card.is-clickable {
  cursor: pointer;
}

.art-bar-top {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 0.5rem;
  padding: 1.05rem 1.25rem 0;
}

.art-bar-val {
  font-size: 1.6rem;
  line-height: 1.95rem;
  font-weight: 700;
  letter-spacing: -0.025em;
  color: var(--art-gray-900);
}

.art-bar-label {
  margin: 0.2rem 0 0;
  font-size: 0.8rem;
  color: var(--art-gray-600);
}

.bar-badge {
  display: inline-flex;
  align-items: center;
  padding: 0.16rem 0.5rem;
  border-radius: 9999px;
  font-size: 0.7rem;
  font-weight: 600;
  font-variant-numeric: tabular-nums;
}

.art-bar-footer {
  padding: 0.25rem 1.25rem 0;
  font-size: 0.72rem;
  color: var(--art-gray-600);
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.3rem;
}

.art-bar-chart {
  padding: 0 0.65rem;
  height: 54px;
}

.art-bar-chart :deep(.art-echart-host) {
  min-height: 54px !important;
}
</style>
