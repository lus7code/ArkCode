<template>
  <!-- Row 1: Art Design Pro Visual Stat Cards -->
  <div class="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
    <ArtProgressStatCard
      v-if="!isSimple"
      :label="t('dashboard.balance')"
      :numeric-value="balance"
      prefix="$"
      :decimals="2"
      :percent="balance > 0 ? 85 : 15"
      color="#13DEB9"
    >
      <template #icon>
        <svg class="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.8" d="M2.25 18.75a60.07 60.07 0 0115.797 2.101c.727.198 1.453-.342 1.453-1.096V18.75M3.75 4.5v.75A.75.75 0 013 6h-.75m0 0v-.375c0-.621.504-1.125 1.125-1.125H20.25M2.25 6v9m18-10.5v.75c0 .414.336.75.75.75h.75m-1.5-1.5h.375c.621 0 1.125.504 1.125 1.125v9.75c0 .621-.504 1.125-1.125 1.125h-.375m1.5-1.5H21a.75.75 0 00-.75.75v.75m0 0H3.75m0 0h-.375a1.125 1.125 0 01-1.125-1.125V15m1.5 1.5v-.75A.75.75 0 003 15h-.75M15 10.5a3 3 0 11-6 0 3 3 0 016 0zm3 0h.008v.008H18V10.5zm-12 0h.008v.008H6V10.5z" />
        </svg>
      </template>
      <template #footer>
        <span class="art-chip-ok">{{ t('common.available') }}</span>
      </template>
    </ArtProgressStatCard>

    <ArtMiniDonutCard
      :title="t('dashboard.apiKeys')"
      :numeric-value="stats?.total_api_keys || 0"
      :active-value="stats?.active_api_keys || 0"
      :total-value="stats?.total_api_keys || 0"
      :primary-label="`${stats?.active_api_keys || 0} ${t('common.active')}`"
    />

    <ArtMiniBarCard
      :label="t('dashboard.todayRequests')"
      :numeric-value="stats?.today_requests || 0"
      :badge-text="`${t('common.total')} ${formatTokens(stats?.total_requests || 0)}`"
      color="#38C0FC"
    />

    <ArtMiniLineCard
      :label="t('dashboard.todayCost')"
      :display-value="`$${formatCost(stats?.today_actual_cost || 0)}`"
      :badge-text="`$${formatCost(stats?.total_actual_cost || 0)}`"
      color="#B48DF3"
    >
      <template #footer>
        <span>{{ t('common.total') }}: <b class="text-violet-600 dark:text-violet-400">${{ formatCost(stats?.total_actual_cost || 0) }}</b></span>
        <span class="opacity-50">/ ${{ formatCost(stats?.total_cost || 0) }}</span>
      </template>
    </ArtMiniLineCard>
  </div>

  <!-- Row 2: Token & Latency Visual Cards -->
  <div class="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
    <ArtMiniLineCard
      :label="t('dashboard.todayTokens')"
      :numeric-value="stats?.today_tokens || 0"
      :value-formatter="formatTokens"
      color="#FFAE1F"
    >
      <template #footer>
        <span class="truncate">
          {{ t('dashboard.input') }} {{ formatTokens(stats?.today_input_tokens || 0) }} ·
          {{ t('dashboard.output') }} {{ formatTokens(stats?.today_output_tokens || 0) }}
        </span>
      </template>
    </ArtMiniLineCard>

    <ArtMiniLineCard
      :label="t('dashboard.totalTokens')"
      :numeric-value="stats?.total_tokens || 0"
      :value-formatter="formatTokens"
      color="#5D87FF"
    >
      <template #footer>
        <span class="truncate">
          {{ t('dashboard.cache') }} {{ formatTokens((stats?.total_cache_creation_tokens || 0) + (stats?.total_cache_read_tokens || 0)) }}
        </span>
      </template>
    </ArtMiniLineCard>

    <ArtMiniBarCard
      :label="t('dashboard.performance')"
      :display-value="`${formatTokens(stats?.rpm || 0)} RPM`"
      :badge-text="`${formatTokens(stats?.tpm || 0)} TPM`"
      color="#8B5CF6"
    />

    <ArtProgressStatCard
      :label="t('dashboard.avgResponse')"
      :display-value="formatDuration(stats?.average_duration_ms || 0)"
      :percent="Math.max(15, Math.min(100, Math.round(100 - Math.min(85, (stats?.average_duration_ms || 0) / 80))))"
      color="#F43F5E"
    >
      <template #icon>
        <Icon name="clock" size="lg" :stroke-width="2" />
      </template>
      <template #footer>
        <span>{{ t('dashboard.averageTime') }}</span>
      </template>
    </ArtProgressStatCard>
  </div>

  <!-- Row 3: Per-platform breakdown & Quotas -->
  <div v-if="!isSimple && platformCards.length > 0" class="art-panel-card">
    <div class="art-panel-header">
      <div class="art-panel-title-wrap">
        <span class="art-panel-bar"></span>
        <h3 class="art-panel-title">{{ t('dashboard.platformBreakdown') }}</h3>
      </div>
      <span class="badge badge-primary">
        {{ t('dashboard.platformCount', { count: platformCount }) }}
      </span>
    </div>

    <div class="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
      <div
        v-for="item in platformCards"
        :key="item.platform"
        data-testid="platform-card"
        :data-platform="item.platform"
        class="art-platform-tile"
        :class="{ 'is-other': item.isOther }"
      >
        <div class="flex items-center justify-between gap-2">
          <span class="text-sm font-semibold text-gray-900 dark:text-white">
            {{ item.isOther ? t('dashboard.platformOther') : platformLabel(item.platform) }}
          </span>
          <span class="font-mono text-sm font-bold text-primary-600 dark:text-primary-400" :title="t('dashboard.actual')">
            ${{ formatCost(item.total_actual_cost) }}
          </span>
        </div>

        <div class="mt-2.5 grid grid-cols-3 gap-2 rounded-lg bg-white/70 p-2 text-[11px] dark:bg-dark-900/50">
          <div>
            <div class="text-gray-400">{{ t('dashboard.todayCost') }}</div>
            <div class="font-mono font-semibold text-gray-800 dark:text-gray-200">${{ formatCost(item.today_actual_cost) }}</div>
          </div>
          <div>
            <div class="text-gray-400">{{ t('dashboard.requests') }}</div>
            <div class="font-mono font-semibold text-gray-800 dark:text-gray-200">
              {{ item.total_requests > 0 ? formatNumber(item.total_requests) : '-' }}
            </div>
          </div>
          <div>
            <div class="text-gray-400">{{ t('dashboard.tokens') }}</div>
            <div class="font-mono font-semibold text-gray-800 dark:text-gray-200">
              {{ item.total_tokens > 0 ? formatTokens(item.total_tokens) : '-' }}
            </div>
          </div>
        </div>

        <div
          v-if="hasAnyLimit(item.quota) && !item.isOther"
          class="mt-3 space-y-2 border-t border-gray-200/70 pt-2.5 dark:border-dark-700"
        >
          <p class="text-[10px] font-semibold uppercase tracking-wider text-gray-400">
            {{ t('dashboard.platformQuota.title') }}
          </p>
          <template v-for="w in (['daily', 'weekly', 'monthly'] as const)" :key="w">
            <div v-if="quotaVal(item.quota, `${w}_limit_usd`) != null" class="space-y-1">
              <template v-if="(quotaVal(item.quota, `${w}_limit_usd`) as number) === 0">
                <div class="flex items-center justify-between text-xs">
                  <span class="text-gray-600 dark:text-gray-300">{{ t(`dashboard.platformQuota.${w}`) }}</span>
                  <span class="font-mono text-rose-500">{{ t('dashboard.platformQuota.disabled') }}</span>
                </div>
                <div class="h-1.5 w-full overflow-hidden rounded-full bg-gray-200 dark:bg-dark-700">
                  <div class="h-full w-full rounded-full bg-rose-500" />
                </div>
              </template>
              <template v-else>
                <div class="flex items-center justify-between text-xs">
                  <span class="text-gray-600 dark:text-gray-300">{{ t(`dashboard.platformQuota.${w}`) }}</span>
                  <span class="font-mono text-gray-700 dark:text-gray-200">
                    ${{ formatUsd((quotaVal(item.quota, `${w}_usage_usd`) as number) ?? 0) }} / ${{ formatUsd(quotaVal(item.quota, `${w}_limit_usd`) as number) }}
                  </span>
                </div>
                <div class="h-1.5 w-full overflow-hidden rounded-full bg-gray-200 dark:bg-dark-700">
                  <div
                    class="h-full rounded-full transition-all"
                    :class="quotaBarClass(calcPercent((quotaVal(item.quota, `${w}_usage_usd`) as number) ?? 0, quotaVal(item.quota, `${w}_limit_usd`) as number))"
                    :style="{ width: calcPercent((quotaVal(item.quota, `${w}_usage_usd`) as number) ?? 0, quotaVal(item.quota, `${w}_limit_usd`) as number) + '%' }"
                  />
                </div>
                <p v-if="quotaVal(item.quota, `${w}_window_resets_at`)" class="text-[10px] text-gray-400">
                  {{ t('dashboard.platformQuota.resetsAt', { time: formatResetTime(quotaVal(item.quota, `${w}_window_resets_at`) as string) }) }}
                </p>
              </template>
            </div>
          </template>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import Icon from '@/components/icons/Icon.vue'
import type { PlatformDashboardStats, UserDashboardStats as UserStatsType } from '@/api/usage'
import type { PlatformQuotaItem } from '@/types'
import ArtMiniDonutCard from '../components/ArtMiniDonutCard.vue'
import ArtMiniLineCard from '../components/ArtMiniLineCard.vue'
import ArtMiniBarCard from '../components/ArtMiniBarCard.vue'
import ArtProgressStatCard from '../components/ArtProgressStatCard.vue'

interface FusedPlatformCard {
  platform: string
  total_actual_cost: number
  today_actual_cost: number
  total_requests: number
  total_tokens: number
  isOther?: boolean
  quota?: PlatformQuotaItem
}

const props = defineProps<{
  stats: UserStatsType
  balance: number
  isSimple: boolean
  platformQuotas?: PlatformQuotaItem[] | null
}>()
const { t } = useI18n()

const PLATFORM_LABELS: Record<string, string> = {
  anthropic: 'Claude',
  openai: 'OpenAI',
  gemini: 'Gemini',
  antigravity: 'Antigravity',
  grok: 'Grok',
  kimi: 'Kimi',
  zhipu: 'Zhipu GLM',
  deepseek: 'DeepSeek',
  minimax: 'MiniMax',
  typesafe: 'TypeSafe / Jev'
}

const platformLabel = (p: string) => PLATFORM_LABELS[p] ?? p
const OTHER_THRESHOLD = 0.0001

type QuotaWindow = 'daily' | 'weekly' | 'monthly'
type QuotaField = `${QuotaWindow}_limit_usd` | `${QuotaWindow}_usage_usd` | `${QuotaWindow}_window_resets_at`

function quotaVal(q: PlatformQuotaItem | undefined, key: QuotaField): PlatformQuotaItem[QuotaField] {
  return q?.[key]
}

function hasAnyLimit(q: PlatformQuotaItem | undefined): boolean {
  if (!q) return false
  return q.daily_limit_usd != null || q.weekly_limit_usd != null || q.monthly_limit_usd != null
}

const platformCards = computed<FusedPlatformCard[]>(() => {
  const byPlat = new Map<string, PlatformDashboardStats>()
  for (const item of props.stats?.by_platform ?? []) byPlat.set(item.platform, item)

  const byQuota = new Map<string, PlatformQuotaItem>()
  for (const q of props.platformQuotas ?? []) byQuota.set(q.platform, q)

  const platforms = new Set<string>(byPlat.keys())
  for (const [platform, q] of byQuota) {
    if (hasAnyLimit(q)) platforms.add(platform)
  }

  const PLATFORM_ORDER = ['anthropic', 'openai', 'gemini', 'antigravity', 'grok', 'typesafe']
  const cards: FusedPlatformCard[] = []

  for (const p of platforms) {
    const stat = byPlat.get(p)
    cards.push({
      platform: p,
      total_actual_cost: stat?.total_actual_cost ?? 0,
      today_actual_cost: stat?.today_actual_cost ?? 0,
      total_requests: stat?.total_requests ?? 0,
      total_tokens: stat?.total_tokens ?? 0,
      quota: byQuota.get(p)
    })
  }

  cards.sort((a, b) => {
    const ai = PLATFORM_ORDER.indexOf(a.platform)
    const bi = PLATFORM_ORDER.indexOf(b.platform)
    if (ai === -1 && bi === -1) return a.platform.localeCompare(b.platform)
    if (ai === -1) return 1
    if (bi === -1) return -1
    return ai - bi
  })

  const total = props.stats?.total_actual_cost ?? 0
  const today = props.stats?.today_actual_cost ?? 0
  const sumTotal = cards.reduce((s, c) => s + c.total_actual_cost, 0)
  const sumToday = cards.reduce((s, c) => s + c.today_actual_cost, 0)
  const diffTotal = Math.max(0, total - sumTotal)
  const diffToday = Math.max(0, today - sumToday)

  if (diffTotal > OTHER_THRESHOLD || diffToday > OTHER_THRESHOLD) {
    cards.push({
      platform: '__other__',
      total_actual_cost: diffTotal,
      today_actual_cost: diffToday,
      total_requests: 0,
      total_tokens: 0,
      isOther: true
    })
  }

  return cards
})

const platformCount = computed(() => platformCards.value.filter((c) => !c.isOther).length)

function calcPercent(usage: number, limit: number): number {
  if (!limit || limit <= 0) return 0
  return Math.min(100, Math.max(0, Math.round((usage / limit) * 100)))
}

function quotaBarClass(p: number): string {
  if (p >= 95) return 'bg-rose-500'
  if (p >= 75) return 'bg-amber-500'
  return 'bg-emerald-500'
}

const usdFormatter = new Intl.NumberFormat('en-US', {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2
})
function formatUsd(n: number): string {
  return Number.isFinite(n) ? usdFormatter.format(n) : '0.00'
}

function formatResetTime(iso: string | null | undefined): string {
  if (!iso) return ''
  const d = new Date(iso)
  if (Number.isNaN(d.getTime())) return iso
  return d.toLocaleString(undefined, {
    month: 'numeric',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false
  })
}

const formatNumber = (n: number) => n.toLocaleString()
const formatCost = (c: number) => c.toFixed(4)
const formatTokens = (v: number) => {
  if (v >= 1_000_000) return `${(v / 1_000_000).toFixed(1)}M`
  if (v >= 1000) return `${(v / 1000).toFixed(1)}K`
  return Math.round(v).toString()
}
const formatDuration = (ms: number) => (ms >= 1000 ? `${(ms / 1000).toFixed(2)}s` : `${ms.toFixed(0)}ms`)
</script>

<style scoped>
.art-chip-ok {
  display: inline-flex;
  align-items: center;
  padding: 0.1rem 0.48rem;
  border-radius: 9999px;
  background: rgba(16, 185, 129, 0.12);
  color: #10b981;
  font-weight: 600;
}

.art-chip-violet {
  display: inline-flex;
  align-items: center;
  padding: 0.12rem 0.5rem;
  border-radius: 9999px;
  background: rgba(139, 92, 246, 0.12);
  color: #8b5cf6;
  font-weight: 600;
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

.art-platform-tile {
  padding: 0.9rem 1rem;
  border-radius: calc(var(--custom-radius) + 1px);
  background: var(--art-gray-100);
  border: 1px solid var(--art-card-border);
  transition: border-color 0.18s ease, box-shadow 0.18s ease;
}

.art-platform-tile:hover {
  border-color: rgb(var(--art-primary-500) / 0.35);
  box-shadow: var(--art-card-shadow);
}

.art-platform-tile.is-other {
  border-style: dashed;
}
</style>
