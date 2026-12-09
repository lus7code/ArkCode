<template>
  <div class="art-vcard" :class="{ 'is-clickable': clickable }">
    <div class="art-donut-layout">
      <div class="art-donut-info">
        <span class="art-vcard-label">{{ title }}</span>
        <div class="art-vcard-val">
          <ArtCountTo v-if="typeof numericValue === 'number'" :value="numericValue" />
          <span v-else class="tabular-nums">{{ displayValue }}</span>
        </div>
        <div class="art-donut-legend">
          <span class="legend-item">
            <i class="legend-dot" :style="{ backgroundColor: accentColor }"></i>
            <span>{{ primaryLabel }}</span>
          </span>
          <span v-if="secondaryLabel" class="legend-item">
            <i class="legend-dot" :style="{ backgroundColor: secondaryColor }"></i>
            <span>{{ secondaryLabel }}</span>
          </span>
        </div>
      </div>

      <div class="art-donut-chart">
        <ArtEChart :option="chartOption" height="96px" />
        <span class="art-donut-pct tabular-nums">{{ percent }}%</span>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import type { EChartsCoreOption } from 'echarts/core'
import ArtEChart from './ArtEChart.vue'
import ArtCountTo from './ArtCountTo.vue'
import { useArtTheme } from '../useArtTheme'

const props = withDefaults(
  defineProps<{
    title: string
    numericValue?: number
    displayValue?: string | number
    activeValue: number
    totalValue: number
    primaryLabel: string
    secondaryLabel?: string
    color?: string
    secondaryColor?: string
    clickable?: boolean
  }>(),
  {
    secondaryColor: '#e2e8f0',
    clickable: false
  }
)

const { isDark, state } = useArtTheme()

const accentColor = computed(() => props.color || state.primaryColor || '#5D87FF')

const percent = computed(() => {
  if (!props.totalValue || props.totalValue <= 0) return 0
  return Math.min(100, Math.max(0, Math.round((props.activeValue / props.totalValue) * 100)))
})

const chartOption = computed<EChartsCoreOption>(() => {
  const dark = isDark.value
  const trackColor = dark ? '#262c3e' : '#e8edf6'
  const active = Math.max(0, props.activeValue)
  const rest = Math.max(0, props.totalValue - active)
  const isEmpty = active === 0 && rest === 0

  return {
    animationDuration: 700,
    tooltip: { show: false },
    series: [
      {
        type: 'pie',
        radius: ['68%', '88%'],
        center: ['50%', '50%'],
        silent: true,
        label: { show: false },
        itemStyle: { borderRadius: 4 },
        data: isEmpty
          ? [{ value: 1, itemStyle: { color: trackColor } }]
          : [
              { value: active, itemStyle: { color: accentColor.value } },
              { value: rest, itemStyle: { color: props.secondaryColor !== '#e2e8f0' ? props.secondaryColor : trackColor } }
            ]
      }
    ]
  }
})
</script>

<style scoped>
.art-vcard {
  position: relative;
  overflow: hidden;
  border-radius: calc(var(--custom-radius) + 4px);
  background: var(--default-box-color);
  border: 1px solid var(--art-card-border);
  box-shadow: var(--art-card-shadow);
  padding: 1.15rem 1.25rem;
  min-height: 8.6rem;
  display: flex;
  align-items: center;
  transition: transform 0.2s ease, box-shadow 0.2s ease, border-color 0.2s ease;
}

.art-vcard:hover {
  transform: translateY(-2px);
  box-shadow: var(--art-card-shadow-hover);
  border-color: rgb(var(--art-primary-500) / 0.32);
}

.art-vcard.is-clickable {
  cursor: pointer;
}

.art-donut-layout {
  width: 100%;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.75rem;
}

.art-donut-info {
  min-width: 0;
  flex: 1;
  display: flex;
  flex-direction: column;
}

.art-vcard-label {
  font-size: 0.8125rem;
  font-weight: 500;
  color: var(--art-gray-600);
}

.art-vcard-val {
  margin-top: 0.35rem;
  font-size: 1.7rem;
  line-height: 2.1rem;
  font-weight: 700;
  letter-spacing: -0.025em;
  color: var(--art-gray-900);
}

.art-donut-legend {
  margin-top: 0.55rem;
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem 0.75rem;
  font-size: 0.72rem;
  color: var(--art-gray-600);
}

.legend-item {
  display: inline-flex;
  align-items: center;
  gap: 0.32rem;
  white-space: nowrap;
}

.legend-dot {
  width: 0.45rem;
  height: 0.45rem;
  border-radius: 9999px;
  flex-shrink: 0;
}

.art-donut-chart {
  position: relative;
  width: 96px;
  height: 96px;
  flex-shrink: 0;
}

.art-donut-chart :deep(.art-echart-host) {
  min-height: 96px !important;
}

.art-donut-pct {
  position: absolute;
  inset: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 0.82rem;
  font-weight: 700;
  color: var(--art-gray-800);
  pointer-events: none;
}
</style>
