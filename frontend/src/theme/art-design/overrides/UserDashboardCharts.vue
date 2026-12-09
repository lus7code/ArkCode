<template>
  <div class="space-y-5">
    <!-- Filter Toolbar Card -->
    <div class="art-toolbar-card">
      <div class="flex flex-wrap items-center gap-3.5">
        <div class="flex items-center gap-2">
          <span class="text-xs font-semibold text-gray-500 dark:text-dark-400">
            {{ t('dashboard.timeRange') }}
          </span>
          <DateRangePicker
            :start-date="startDate"
            :end-date="endDate"
            @update:startDate="$emit('update:startDate', $event)"
            @update:endDate="$emit('update:endDate', $event)"
            @change="$emit('dateRangeChange', $event)"
          />
        </div>
        <button
          type="button"
          :disabled="loading"
          class="btn btn-primary btn-sm"
          @click="$emit('refresh')"
        >
          {{ t('common.refresh') }}
        </button>
        <div class="ml-auto flex items-center gap-2">
          <span class="text-xs font-semibold text-gray-500 dark:text-dark-400">
            {{ t('dashboard.granularity') }}
          </span>
          <div class="w-28">
            <Select
              :model-value="granularity"
              :options="[
                { value: 'day', label: t('dashboard.day') },
                { value: 'hour', label: t('dashboard.hour') }
              ]"
              @update:model-value="$emit('update:granularity', $event)"
              @change="$emit('granularityChange')"
            />
          </div>
        </div>
      </div>
    </div>

    <!-- Real ECharts Analytics Grid (5 / 7 Art Design Pro Proportion) -->
    <div class="grid grid-cols-1 gap-5 xl:grid-cols-12">
      <!-- Left: ECharts Model Distribution Ring + Progress Bars -->
      <div class="art-panel-card relative overflow-hidden xl:col-span-5">
        <div
          v-if="loading"
          class="absolute inset-0 z-10 flex items-center justify-center bg-white/60 backdrop-blur-sm dark:bg-dark-800/60"
        >
          <LoadingSpinner size="md" />
        </div>

        <div class="art-panel-header">
          <div class="art-panel-title-wrap">
            <span class="art-panel-bar"></span>
            <h3 class="art-panel-title">{{ t('dashboard.modelDistribution') }}</h3>
          </div>
        </div>

        <div v-if="models.length > 0" class="flex flex-col gap-4">
          <ArtEChart :option="ringOption" height="210px" />

          <div class="max-h-48 space-y-2.5 overflow-y-auto pr-1">
            <div v-for="(model, idx) in models" :key="model.model" class="art-model-row">
              <div class="flex items-center justify-between gap-2 text-xs">
                <div class="flex min-w-0 items-center gap-2">
                  <span
                    class="h-2 w-2 shrink-0 rounded-full"
                    :style="{ backgroundColor: palette[idx % palette.length] }"
                  ></span>
                  <span class="truncate font-semibold text-gray-900 dark:text-white" :title="model.model">
                    {{ model.model }}
                  </span>
                </div>
                <div class="flex shrink-0 items-center gap-2 tabular-nums">
                  <span class="font-semibold text-emerald-600 dark:text-emerald-400">
                    ${{ formatCost(model.actual_cost) }}
                  </span>
                  <span class="text-gray-400">{{ calcShare(model) }}%</span>
                </div>
              </div>
              <div class="mt-1.5 h-1.5 overflow-hidden rounded-full bg-gray-200/80 dark:bg-dark-700">
                <div
                  class="h-full rounded-full transition-all duration-500"
                  :style="{
                    width: `${calcShare(model)}%`,
                    backgroundColor: palette[idx % palette.length]
                  }"
                ></div>
              </div>
              <div class="mt-1 flex items-center justify-between text-[11px] text-gray-500 dark:text-dark-400">
                <span>{{ formatNumber(model.requests) }} {{ t('dashboard.requests') }}</span>
                <span>{{ formatTokens(model.total_tokens) }} tokens</span>
              </div>
            </div>
          </div>
        </div>

        <div
          v-else
          class="flex h-[280px] items-center justify-center text-sm text-gray-500 dark:text-dark-400"
        >
          {{ t('dashboard.noDataAvailable') }}
        </div>
      </div>

      <!-- Right: Real ECharts Multi-Area Token Usage Trend -->
      <div class="xl:col-span-7">
        <TokenUsageTrend :trend-data="trend" :loading="loading" />
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import type { EChartsCoreOption } from 'echarts/core'
import LoadingSpinner from '@/components/common/LoadingSpinner.vue'
import DateRangePicker from '@/components/common/DateRangePicker.vue'
import Select from '@/components/common/Select.vue'
import type { TrendDataPoint, ModelStat } from '@/types'
import {
  formatCostFixed as formatCost,
  formatNumberLocaleString as formatNumber,
  formatTokensK as formatTokens
} from '@/utils/format'
import ArtEChart from '../components/ArtEChart.vue'
import TokenUsageTrend from './TokenUsageTrend.vue'
import { getArtChartPalette } from '../config'
import { useArtTheme } from '../useArtTheme'

const props = defineProps<{
  loading: boolean
  startDate: string
  endDate: string
  granularity: string
  trend: TrendDataPoint[]
  models: ModelStat[]
}>()

defineEmits([
  'update:startDate',
  'update:endDate',
  'update:granularity',
  'dateRangeChange',
  'granularityChange',
  'refresh'
])

const { t } = useI18n()
const { isDark, state } = useArtTheme()
const palette = computed(() => getArtChartPalette(state.primaryColor || '#5D87FF'))

const totalTokens = computed(() =>
  props.models.reduce((sum, m) => sum + (m.total_tokens || 0), 0)
)

const calcShare = (m: ModelStat): number => {
  if (!totalTokens.value) return 0
  return Math.max(0, Math.min(100, Number((((m.total_tokens || 0) / totalTokens.value) * 100).toFixed(1))))
}

const ringOption = computed<EChartsCoreOption | null>(() => {
  if (!props.models?.length) return null
  const dark = isDark.value
  const cardBg = dark ? '#151821' : '#ffffff'
  const textMain = dark ? '#eef1f7' : '#1f263b'
  const textSub = dark ? '#9099b2' : '#6d7b97'

  return {
    animationDuration: 700,
    color: palette.value,
    title: {
      text: formatTokens(totalTokens.value),
      subtext: 'Tokens',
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
      textStyle: { color: textMain, fontSize: 12 },
      formatter: (p: { name?: string; value?: number; percent?: number; marker?: string }) =>
        `${p.marker || ''}<strong>${p.name || ''}</strong><br/>${formatTokens(Number(p.value || 0))} tokens (${p.percent || 0}%)`
    },
    series: [
      {
        type: 'pie',
        radius: ['58%', '82%'],
        center: ['50%', '50%'],
        itemStyle: { borderRadius: 8, borderColor: cardBg, borderWidth: 3 },
        label: { show: false },
        emphasis: { scale: true, scaleSize: 6 },
        data: props.models.map((m) => ({ name: m.model, value: m.total_tokens }))
      }
    ]
  }
})
</script>

<style scoped>
.art-toolbar-card {
  border-radius: calc(var(--custom-radius) + 4px);
  background: var(--default-box-color);
  border: 1px solid var(--art-card-border);
  box-shadow: var(--art-card-shadow);
  padding: 0.9rem 1.25rem;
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
  align-items: center;
  justify-content: space-between;
  margin-bottom: 0.75rem;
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

.art-model-row {
  padding: 0.5rem 0.65rem;
  border-radius: 0.65rem;
  background: var(--art-gray-100);
}
</style>
