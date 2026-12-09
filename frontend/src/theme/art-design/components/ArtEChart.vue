<template>
  <div ref="containerRef" class="art-echart-host" :style="{ height }"></div>
</template>

<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref, watch } from 'vue'
import * as echarts from 'echarts/core'
import { BarChart, LineChart, PieChart } from 'echarts/charts'
import {
  GridComponent,
  LegendComponent,
  TitleComponent,
  TooltipComponent
} from 'echarts/components'
import { CanvasRenderer } from 'echarts/renderers'
import type { EChartsCoreOption } from 'echarts/core'
import { useArtTheme } from '../useArtTheme'

echarts.use([
  LineChart,
  BarChart,
  PieChart,
  GridComponent,
  TooltipComponent,
  LegendComponent,
  TitleComponent,
  CanvasRenderer
])

const props = withDefaults(
  defineProps<{
    option: EChartsCoreOption | null
    height?: string
  }>(),
  {
    height: '280px'
  }
)

const containerRef = ref<HTMLElement | null>(null)
let chartInstance: echarts.ECharts | null = null
let resizeObserver: ResizeObserver | null = null

const { isDark, state } = useArtTheme()

function renderChart() {
  if (!containerRef.value || !props.option) return
  if (!chartInstance) {
    chartInstance = echarts.init(containerRef.value, undefined, { renderer: 'canvas' })
  }
  chartInstance.setOption(props.option, { notMerge: true, lazyUpdate: false })
}

onMounted(() => {
  renderChart()
  if (typeof ResizeObserver !== 'undefined' && containerRef.value) {
    resizeObserver = new ResizeObserver(() => {
      chartInstance?.resize()
    })
    resizeObserver.observe(containerRef.value)
  }
})

watch(
  [() => props.option, () => isDark.value, () => state.primaryColor],
  () => {
    renderChart()
  },
  { deep: true }
)

onBeforeUnmount(() => {
  resizeObserver?.disconnect()
  resizeObserver = null
  chartInstance?.dispose()
  chartInstance = null
})
</script>

<style scoped>
.art-echart-host {
  width: 100%;
  min-height: 160px;
}
</style>
