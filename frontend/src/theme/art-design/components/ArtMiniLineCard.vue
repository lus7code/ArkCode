<template>
  <div class="art-line-card" :class="{ 'is-clickable': clickable }">
    <div class="art-line-header">
      <div class="min-w-0 flex-1">
        <div class="art-line-val">
          <slot name="value">
            <ArtCountTo
              v-if="typeof numericValue === 'number'"
              :value="numericValue"
              :prefix="prefix"
              :decimals="decimals"
              :formatter="valueFormatter"
            />
            <span v-else class="tabular-nums">{{ displayValue }}</span>
          </slot>
        </div>
        <p class="art-line-label">{{ label }}</p>
      </div>
      <div v-if="$slots.badge || badgeText" class="art-line-badge">
        <slot name="badge">
          <span class="badge-pill" :style="{ color: accentColor, backgroundColor: badgeBg }">
            {{ badgeText }}
          </span>
        </slot>
      </div>
    </div>

    <div v-if="$slots.footer" class="art-line-footer">
      <slot name="footer" />
    </div>

    <div class="art-line-spark">
      <ArtEChart :option="chartOption" height="58px" />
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
    decimals?: number
    valueFormatter?: (n: number) => string
    badgeText?: string
    color?: string
    seriesData?: number[]
    clickable?: boolean
  }>(),
  {
    prefix: '',
    decimals: 0,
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
  if (valid.length >= 2) return valid
  return [18, 28, 24, 38, 32, 48, 44, 62]
})

const chartOption = computed<EChartsCoreOption>(() => ({
  animationDuration: 750,
  grid: { top: 6, right: 0, bottom: 0, left: 0 },
  xAxis: { type: 'category', show: false, boundaryGap: false },
  yAxis: { type: 'value', show: false },
  tooltip: { show: false },
  series: [
    {
      type: 'line',
      smooth: 0.45,
      showSymbol: false,
      silent: true,
      data: resolvedSeries.value,
      lineStyle: { width: 2.5, color: accentColor.value },
      areaStyle: {
        color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
          { offset: 0, color: rgba(accentColor.value, 0.26) },
          { offset: 1, color: rgba(accentColor.value, 0.01) }
        ])
      }
    }
  ]
}))
</script>

<style scoped>
.art-line-card {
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
  transition: transform 0.2s ease, box-shadow 0.2s ease, border-color 0.2s ease;
}

.art-line-card:hover {
  transform: translateY(-2px);
  box-shadow: var(--art-card-shadow-hover);
  border-color: rgb(var(--art-primary-500) / 0.32);
}

.art-line-card.is-clickable {
  cursor: pointer;
}

.art-line-header {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 0.5rem;
  padding: 1.05rem 1.25rem 0;
}

.art-line-val {
  font-size: 1.6rem;
  line-height: 1.95rem;
  font-weight: 700;
  letter-spacing: -0.025em;
  color: var(--art-gray-900);
}

.art-line-label {
  margin: 0.2rem 0 0;
  font-size: 0.8rem;
  color: var(--art-gray-600);
}

.art-line-badge {
  flex-shrink: 0;
}

.badge-pill {
  display: inline-flex;
  align-items: center;
  padding: 0.16rem 0.5rem;
  border-radius: 9999px;
  font-size: 0.7rem;
  font-weight: 600;
  font-variant-numeric: tabular-nums;
}

.art-line-footer {
  padding: 0.25rem 1.25rem 0;
  font-size: 0.72rem;
  color: var(--art-gray-600);
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.3rem;
}

.art-line-spark {
  margin-top: 0.25rem;
  height: 58px;
  width: 100%;
}

.art-line-spark :deep(.art-echart-host) {
  min-height: 58px !important;
}
</style>
