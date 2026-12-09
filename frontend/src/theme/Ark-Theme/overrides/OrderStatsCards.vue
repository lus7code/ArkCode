<template>
  <div class="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
    <ArtMiniLineCard
      :label="t('payment.admin.todayRevenue')"
      :display-value="primaryMoney(stats.today_amount)"
      :badge-text="`${stats.today_count} ${t('payment.admin.orders')}`"
      color="#13DEB9"
    >
      <template v-if="sortedAmounts(stats.today_amount).length > 1" #footer>
        <span v-for="[cur, amt] in sortedAmounts(stats.today_amount).slice(1)" :key="cur">
          {{ formatMoney(cur, amt) }}
        </span>
      </template>
    </ArtMiniLineCard>

    <ArtMiniLineCard
      :label="t('payment.admin.totalRevenue')"
      :display-value="primaryMoney(stats.total_amount)"
      :badge-text="`${stats.total_count} ${t('payment.admin.orders')}`"
      color="#5D87FF"
    >
      <template v-if="sortedAmounts(stats.total_amount).length > 1" #footer>
        <span v-for="[cur, amt] in sortedAmounts(stats.total_amount).slice(1)" :key="cur">
          {{ formatMoney(cur, amt) }}
        </span>
      </template>
    </ArtMiniLineCard>

    <ArtMiniBarCard
      :label="t('payment.admin.todayOrders')"
      :numeric-value="stats.today_count"
      :badge-text="`${t('common.total')} ${stats.total_count}`"
      color="#B48DF3"
    />

    <ArtProgressStatCard
      :label="t('payment.admin.avgAmount')"
      :display-value="primaryMoney(stats.avg_amount)"
      :percent="74"
      color="#FFAE1F"
    >
      <template #icon>
        <Icon name="creditCard" size="lg" />
      </template>
      <template #footer>
        <span>{{ stats.total_count }} {{ t('payment.admin.orders') }}</span>
      </template>
    </ArtProgressStatCard>
  </div>
</template>

<script setup lang="ts">
import { useI18n } from 'vue-i18n'
import Icon from '@/components/icons/Icon.vue'
import type { CurrencyAmounts, DashboardStats } from '@/types/payment'
import ArtMiniLineCard from '../components/ArtMiniLineCard.vue'
import ArtMiniBarCard from '../components/ArtMiniBarCard.vue'
import ArtProgressStatCard from '../components/ArtProgressStatCard.vue'

const { t } = useI18n()

defineProps<{
  stats: DashboardStats
}>()

function sortedAmounts(amounts: CurrencyAmounts): [string, number][] {
  return Object.entries(amounts || {}).sort(([left], [right]) => left.localeCompare(right))
}

function formatMoney(currency: string, amount: number): string {
  return new Intl.NumberFormat(undefined, { style: 'currency', currency }).format(amount)
}

function primaryMoney(amounts: CurrencyAmounts): string {
  const list = sortedAmounts(amounts)
  if (!list.length) return '$0.00'
  return formatMoney(list[0][0], list[0][1])
}
</script>
