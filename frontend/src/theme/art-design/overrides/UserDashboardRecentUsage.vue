<template>
  <div class="art-panel-card">
    <div class="art-panel-header">
      <div class="art-panel-title-wrap">
        <span class="art-panel-bar"></span>
        <h2 class="art-panel-title">{{ t('dashboard.recentUsage') }}</h2>
      </div>
      <div class="flex items-center gap-2">
        <span class="badge badge-primary">{{ t('dashboard.last7Days') }}</span>
        <router-link
          to="/usage"
          class="inline-flex items-center gap-1 text-xs font-semibold text-primary-600 hover:text-primary-500 dark:text-primary-400"
        >
          {{ t('dashboard.viewAllUsage') }}
          <Icon name="arrowRight" size="xs" />
        </router-link>
      </div>
    </div>

    <div v-if="loading" class="flex items-center justify-center py-14">
      <LoadingSpinner size="lg" />
    </div>
    <div v-else-if="data.length === 0" class="py-8">
      <EmptyState :title="t('dashboard.noUsageRecords')" :description="t('dashboard.startUsingApi')" />
    </div>
    <div v-else class="space-y-2.5">
      <div v-for="log in data" :key="log.id" class="art-usage-row">
        <div class="flex min-w-0 items-center gap-3.5">
          <div class="art-usage-icon">
            <Icon name="beaker" size="md" />
          </div>
          <div class="min-w-0">
            <p class="truncate text-sm font-semibold text-gray-900 dark:text-white">
              {{ log.model }}
            </p>
            <p class="mt-0.5 text-xs text-gray-500 dark:text-dark-400">
              {{ formatDateTime(log.created_at) }}
            </p>
          </div>
        </div>

        <div class="shrink-0 text-right tabular-nums">
          <div class="text-sm font-bold">
            <span class="text-emerald-600 dark:text-emerald-400" :title="t('dashboard.actual')">
              ${{ formatCost(log.actual_cost) }}
            </span>
            <span class="ml-1 text-xs font-normal text-gray-400" :title="t('dashboard.standard')">
              / ${{ formatCost(log.total_cost) }}
            </span>
          </div>
          <span class="mt-0.5 inline-block rounded-full bg-gray-200/70 px-2 py-0.5 text-[11px] font-medium text-gray-600 dark:bg-dark-700 dark:text-gray-300">
            {{ (log.input_tokens + log.output_tokens).toLocaleString() }} tokens
          </span>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { useI18n } from 'vue-i18n'
import LoadingSpinner from '@/components/common/LoadingSpinner.vue'
import EmptyState from '@/components/common/EmptyState.vue'
import Icon from '@/components/icons/Icon.vue'
import { formatDateTime } from '@/utils/format'
import type { UsageLog } from '@/types'

defineProps<{
  data: UsageLog[]
  loading: boolean
}>()

const { t } = useI18n()
const formatCost = (c: number) => c.toFixed(4)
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

.art-usage-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
  padding: 0.8rem 1rem;
  border-radius: calc(var(--custom-radius) + 1px);
  background: var(--art-gray-100);
  border: 1px solid transparent;
  transition: background-color 0.16s ease, border-color 0.16s ease, transform 0.16s ease;
}

.art-usage-row:hover {
  background: var(--default-box-color);
  border-color: rgb(var(--art-primary-500) / 0.28);
  transform: translateX(2px);
}

.art-usage-icon {
  width: 2.5rem;
  height: 2.5rem;
  border-radius: 0.75rem;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  background: rgb(var(--art-primary-500) / 0.12);
  color: var(--main-color);
}
</style>
