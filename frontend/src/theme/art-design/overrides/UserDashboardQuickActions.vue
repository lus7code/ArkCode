<template>
  <div class="art-panel-card">
    <div class="art-panel-header">
      <div class="art-panel-title-wrap">
        <span class="art-panel-bar"></span>
        <h2 class="art-panel-title">{{ t('dashboard.quickActions') }}</h2>
      </div>
    </div>

    <div class="grid grid-cols-1 gap-3">
      <button type="button" class="art-quick-tile" @click="router.push('/keys')">
        <span class="art-quick-icon bg-primary-500/12 text-primary-500">
          <Icon name="key" size="lg" />
        </span>
        <span class="min-w-0 flex-1 text-left">
          <span class="block text-sm font-semibold text-gray-900 dark:text-white">
            {{ t('dashboard.createApiKey') }}
          </span>
          <span class="mt-0.5 block truncate text-xs text-gray-500 dark:text-dark-400">
            {{ t('dashboard.generateNewKey') }}
          </span>
        </span>
        <Icon name="chevronRight" size="sm" class="text-gray-400" />
      </button>

      <button type="button" class="art-quick-tile" @click="router.push('/usage')">
        <span class="art-quick-icon bg-emerald-500/12 text-emerald-500">
          <Icon name="chart" size="lg" />
        </span>
        <span class="min-w-0 flex-1 text-left">
          <span class="block text-sm font-semibold text-gray-900 dark:text-white">
            {{ t('dashboard.viewUsage') }}
          </span>
          <span class="mt-0.5 block truncate text-xs text-gray-500 dark:text-dark-400">
            {{ t('dashboard.checkDetailedLogs') }}
          </span>
        </span>
        <Icon name="chevronRight" size="sm" class="text-gray-400" />
      </button>

      <button v-if="canUseBatchImage" type="button" class="art-quick-tile" @click="router.push('/batch-image')">
        <span class="art-quick-icon bg-sky-500/12 text-sky-500">
          <Icon name="sparkles" size="lg" />
        </span>
        <span class="min-w-0 flex-1 text-left">
          <span class="block text-sm font-semibold text-gray-900 dark:text-white">
            {{ t('dashboard.batchImageAgent') }}
          </span>
          <span class="mt-0.5 block truncate text-xs text-gray-500 dark:text-dark-400">
            {{ t('dashboard.batchImageAgentDesc') }}
          </span>
        </span>
        <Icon name="chevronRight" size="sm" class="text-gray-400" />
      </button>

      <button type="button" class="art-quick-tile" @click="router.push('/redeem')">
        <span class="art-quick-icon bg-amber-500/12 text-amber-500">
          <Icon name="gift" size="lg" />
        </span>
        <span class="min-w-0 flex-1 text-left">
          <span class="block text-sm font-semibold text-gray-900 dark:text-white">
            {{ t('dashboard.redeemCode') }}
          </span>
          <span class="mt-0.5 block truncate text-xs text-gray-500 dark:text-dark-400">
            {{ t('dashboard.addBalanceWithCode') }}
          </span>
        </span>
        <Icon name="chevronRight" size="sm" class="text-gray-400" />
      </button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useI18n } from 'vue-i18n'
import Icon from '@/components/icons/Icon.vue'
import { useBatchImageAccess } from '@/composables/useBatchImageAccess'

const router = useRouter()
const { t } = useI18n()
const { canUseBatchImage, refreshBatchImageAccess } = useBatchImageAccess()

onMounted(() => {
  void refreshBatchImageAccess()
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
  align-items: center;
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

.art-quick-tile {
  display: flex;
  width: 100%;
  align-items: center;
  gap: 0.85rem;
  padding: 0.85rem 1rem;
  border-radius: calc(var(--custom-radius) + 1px);
  background: var(--art-gray-100);
  border: 1px solid var(--art-card-border);
  cursor: pointer;
  transition: transform 0.18s ease, border-color 0.18s ease, background-color 0.18s ease, box-shadow 0.18s ease;
}

.art-quick-tile:hover {
  transform: translateY(-2px);
  background: var(--default-box-color);
  border-color: rgb(var(--art-primary-500) / 0.35);
  box-shadow: var(--art-card-shadow);
}

.art-quick-icon {
  width: 2.75rem;
  height: 2.75rem;
  border-radius: 0.75rem;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}
</style>
