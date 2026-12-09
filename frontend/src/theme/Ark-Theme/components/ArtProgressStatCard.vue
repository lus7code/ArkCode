<template>
  <div class="art-prog-card" :class="{ 'is-clickable': clickable }">
    <div class="art-prog-top">
      <div class="art-prog-icon" :style="{ background: iconGradient, boxShadow: iconShadow }">
        <slot name="icon" />
      </div>
      <div class="art-prog-text">
        <div class="art-prog-val">
          <slot name="value">
            <ArtCountTo
              v-if="typeof numericValue === 'number'"
              :value="numericValue"
              :prefix="prefix"
              :suffix="suffix"
              :decimals="decimals"
              :formatter="valueFormatter"
            />
            <span v-else class="tabular-nums">{{ displayValue }}</span>
          </slot>
        </div>
        <p class="art-prog-label">{{ label }}</p>
      </div>
    </div>

    <div class="art-prog-bottom">
      <div v-if="$slots.footer || subtitle" class="art-prog-meta">
        <slot name="footer">
          <span>{{ subtitle }}</span>
        </slot>
      </div>
      <div class="art-prog-track">
        <div
          class="art-prog-fill"
          :style="{ width: `${clampedPercent}%`, background: iconGradient }"
        ></div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import ArtCountTo from './ArtCountTo.vue'
import { hexToRgb } from '../config'
import { useArtTheme } from '../useArtTheme'

const props = withDefaults(
  defineProps<{
    label: string
    numericValue?: number
    displayValue?: string | number
    subtitle?: string
    prefix?: string
    suffix?: string
    decimals?: number
    valueFormatter?: (n: number) => string
    percent?: number
    color?: string
    clickable?: boolean
  }>(),
  {
    prefix: '',
    suffix: '',
    decimals: 0,
    percent: 68,
    clickable: false
  }
)

const { state } = useArtTheme()
const accentColor = computed(() => props.color || state.primaryColor || '#5D87FF')

function rgba(hex: string, alpha: number): string {
  const { r, g, b } = hexToRgb(hex)
  return `rgba(${r}, ${g}, ${b}, ${alpha})`
}

const iconGradient = computed(
  () => `linear-gradient(135deg, ${accentColor.value} 0%, ${rgba(accentColor.value, 0.76)} 100%)`
)
const iconShadow = computed(() => `0 6px 14px -4px ${rgba(accentColor.value, 0.48)}`)
const clampedPercent = computed(() => Math.max(8, Math.min(100, Math.round(props.percent || 0))))
</script>

<style scoped>
.art-prog-card {
  position: relative;
  overflow: hidden;
  border-radius: calc(var(--custom-radius) + 4px);
  background: var(--default-box-color);
  border: 1px solid var(--art-card-border);
  box-shadow: var(--art-card-shadow);
  padding: 1.15rem 1.25rem;
  min-height: 8.6rem;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  gap: 0.75rem;
  transition: transform 0.2s ease, box-shadow 0.2s ease, border-color 0.2s ease;
}

.art-prog-card:hover {
  transform: translateY(-2px);
  box-shadow: var(--art-card-shadow-hover);
  border-color: rgb(var(--art-primary-500) / 0.32);
}

.art-prog-card.is-clickable {
  cursor: pointer;
}

.art-prog-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.85rem;
}

.art-prog-icon {
  width: 2.95rem;
  height: 2.95rem;
  border-radius: 0.8rem;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #ffffff;
  flex-shrink: 0;
}

.art-prog-text {
  min-width: 0;
  flex: 1;
  text-align: right;
}

.art-prog-val {
  font-size: 1.55rem;
  line-height: 1.9rem;
  font-weight: 700;
  letter-spacing: -0.025em;
  color: var(--art-gray-900);
}

.art-prog-label {
  margin: 0.2rem 0 0;
  font-size: 0.8rem;
  color: var(--art-gray-600);
}

.art-prog-bottom {
  display: flex;
  flex-direction: column;
  gap: 0.42rem;
}

.art-prog-meta {
  font-size: 0.72rem;
  color: var(--art-gray-600);
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 0.35rem;
}

.art-prog-track {
  height: 0.36rem;
  border-radius: 9999px;
  background: var(--art-gray-200);
  overflow: hidden;
}

.art-prog-fill {
  height: 100%;
  border-radius: 9999px;
  transition: width 0.65s cubic-bezier(0.22, 1, 0.36, 1);
}
</style>
