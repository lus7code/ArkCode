<template>
  <div class="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
    <ArtProgressStatCard
      :label="t('usage.totalRequests')"
      :numeric-value="stats?.total_requests || 0"
      :subtitle="t('usage.inSelectedRange')"
      :percent="78"
      color="#5D87FF"
    >
      <template #icon>
        <Icon name="document" size="lg" />
      </template>
    </ArtProgressStatCard>

    <ArtProgressStatCard
      :label="t('usage.totalTokens')"
      :display-value="formatTokens(stats?.total_tokens || 0)"
      :percent="84"
      color="#FFAE1F"
    >
      <template #icon>
        <svg class="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path
            stroke-linecap="round"
            stroke-linejoin="round"
            stroke-width="2"
            d="m21 7.5-9-5.25L3 7.5m18 0-9 5.25m9-5.25v9l-9 5.25M3 7.5l9 5.25M3 7.5v9l9 5.25m0-9v9"
          />
        </svg>
      </template>
      <template #footer>
        <div class="flex flex-wrap items-center gap-x-1 text-[11px]">
          <span>{{ t('usage.in') }}: {{ formatTokens(stats?.total_input_tokens || 0) }}</span>
          <span>/</span>
          <span>{{ t('usage.out') }}: {{ formatTokens(stats?.total_output_tokens || 0) }}</span>
          <span>/</span>
          <HelpTooltip width-class="w-56">
            <template #trigger>
              <span class="inline-flex cursor-help items-center gap-0.5 font-medium text-primary-600 dark:text-primary-400">
                <span>{{ cacheLabel() }}: {{ formatTokens(stats?.total_cache_tokens || 0) }}</span>
                <svg class="h-3.5 w-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </span>
            </template>
            <span class="mb-2 block font-medium">{{ cacheDetailLabel() }}</span>
            <span class="flex items-center justify-between gap-3 text-gray-300">
              <span>{{ t('usage.cacheCreationTokensLabel') }}</span>
              <span class="tabular-nums">{{ formatTokens(stats?.total_cache_creation_tokens || 0) }}</span>
            </span>
            <span class="mt-1 flex items-center justify-between gap-3 text-gray-300">
              <span>{{ t('usage.cacheReadTokensLabel') }}</span>
              <span class="tabular-nums">{{ formatTokens(stats?.total_cache_read_tokens || 0) }}</span>
            </span>
          </HelpTooltip>
        </div>
      </template>
    </ArtProgressStatCard>

    <ArtProgressStatCard
      :label="t('usage.totalCost')"
      :display-value="`$${(stats?.total_actual_cost || 0).toFixed(4)}`"
      :percent="72"
      color="#13DEB9"
    >
      <template #icon>
        <Icon name="dollar" size="lg" />
      </template>
      <template #footer>
        <div class="flex flex-wrap items-center gap-x-1 text-[11px]">
          <template v-if="showAccountCost && totalAccountCost != null">
            <span class="text-amber-500">{{ t('usage.accountCost') }} ${{ totalAccountCost.toFixed(4) }}</span>
            <span>·</span>
          </template>
          <span>
            {{ t('usage.standardCost') }}
            <span :class="{ 'line-through': strikeStandardCost }">${{ (stats?.total_cost || 0).toFixed(4) }}</span>
          </span>
        </div>
      </template>
    </ArtProgressStatCard>

    <ArtProgressStatCard
      :label="t('usage.avgDuration')"
      :display-value="formatDuration(stats?.average_duration_ms || 0)"
      :percent="Math.max(15, Math.min(100, Math.round(100 - Math.min(85, (stats?.average_duration_ms || 0) / 80))))"
      color="#B48DF3"
    >
      <template #icon>
        <Icon name="clock" size="lg" />
      </template>
      <template #footer>
        <span>{{ t('usage.inSelectedRange') }}</span>
      </template>
    </ArtProgressStatCard>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import type { AdminUsageStatsResponse } from '@/api/admin/usage'
import type { UsageStatsResponse } from '@/types'
import Icon from '@/components/icons/Icon.vue'
import HelpTooltip from '@/components/common/HelpTooltip.vue'
import ArtProgressStatCard from '../components/ArtProgressStatCard.vue'

const props = withDefaults(
  defineProps<{
    stats: (AdminUsageStatsResponse | UsageStatsResponse) | null
    showAccountCost?: boolean
    strikeStandardCost?: boolean
  }>(),
  {
    showAccountCost: true,
    strikeStandardCost: false
  }
)

const { t } = useI18n()

const totalAccountCost = computed(() => {
  const stats = props.stats as (AdminUsageStatsResponse & { total_account_cost?: number }) | null
  return stats?.total_account_cost ?? null
})
const showAccountCost = computed(() => props.showAccountCost)
const strikeStandardCost = computed(() => props.strikeStandardCost)

const formatDuration = (ms: number) => (ms < 1000 ? `${ms.toFixed(0)}ms` : `${(ms / 1000).toFixed(2)}s`)

const formatTokens = (value: number) => {
  if (value >= 1e9) return (value / 1e9).toFixed(2) + 'B'
  if (value >= 1e6) return (value / 1e6).toFixed(2) + 'M'
  if (value >= 1e3) return (value / 1e3).toFixed(2) + 'K'
  return value.toLocaleString()
}

const cacheLabel = () => t('usage.cacheTotal')
const cacheDetailLabel = () => t('usage.cacheBreakdown')
</script>
