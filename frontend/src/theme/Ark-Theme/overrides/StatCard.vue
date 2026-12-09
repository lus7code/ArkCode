<template>
  <ArtKpiCard
    :label="title"
    :numeric-value="typeof value === 'number' && !formatValue ? value : undefined"
    :display-value="formattedValue"
    :tone="tone"
  >
    <template #icon>
      <component v-if="icon" :is="icon" class="h-6 w-6" aria-hidden="true" />
    </template>
    <template v-if="change !== undefined" #footer>
      <span class="art-trend-pill" :class="`is-${changeType}`">
        <Icon
          v-if="changeType !== 'neutral'"
          name="arrowUp"
          size="xs"
          :class="changeType === 'down' && 'rotate-180'"
        />
        {{ formattedChange }}
      </span>
    </template>
  </ArtKpiCard>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import type { Component } from 'vue'
import Icon from '@/components/icons/Icon.vue'
import ArtKpiCard, { type ArtKpiTone } from '../components/ArtKpiCard.vue'

type ChangeType = 'up' | 'down' | 'neutral'
type IconVariant = 'primary' | 'success' | 'warning' | 'danger'

interface Props {
  title: string
  value: number | string
  icon?: Component
  iconVariant?: IconVariant
  change?: number
  changeType?: ChangeType
  formatValue?: (value: number | string) => string
}

const props = withDefaults(defineProps<Props>(), {
  changeType: 'neutral',
  iconVariant: 'primary'
})

const tone = computed<ArtKpiTone>(() => props.iconVariant)

const formattedValue = computed(() => {
  if (props.formatValue) {
    return props.formatValue(props.value)
  }
  if (typeof props.value === 'number') {
    return props.value.toLocaleString()
  }
  return props.value
})

const formattedChange = computed(() => {
  if (props.change === undefined) return ''
  return `${Math.abs(props.change)}%`
})
</script>

<style scoped>
.art-trend-pill {
  display: inline-flex;
  align-items: center;
  gap: 0.2rem;
  padding: 0.12rem 0.45rem;
  border-radius: 9999px;
  font-size: 0.72rem;
  font-weight: 600;
}

.art-trend-pill.is-up {
  background: rgba(16, 185, 129, 0.12);
  color: #10b981;
}

.art-trend-pill.is-down {
  background: rgba(255, 77, 79, 0.12);
  color: #ff4d4f;
}

.art-trend-pill.is-neutral {
  background: var(--art-gray-200);
  color: var(--art-gray-600);
}
</style>
