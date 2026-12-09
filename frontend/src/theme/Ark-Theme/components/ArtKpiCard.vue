<template>
  <div class="art-kpi-card" :class="[`tone-${tone}`, { 'is-clickable': clickable }]">
    <div class="art-kpi-glow" aria-hidden="true"></div>
    <div class="art-kpi-body">
      <div class="art-kpi-meta">
        <span class="art-kpi-label">{{ label }}</span>
        <div class="art-kpi-value">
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
        <div v-if="$slots.footer || subtitle" class="art-kpi-footer">
          <slot name="footer">
            <span class="art-kpi-subtitle">{{ subtitle }}</span>
          </slot>
        </div>
      </div>

      <div class="art-kpi-icon-wrap" :class="`tone-${tone}`">
        <slot name="icon" />
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import ArtCountTo from './ArtCountTo.vue'

export type ArtKpiTone = 'primary' | 'success' | 'warning' | 'danger' | 'violet' | 'sky' | 'rose' | 'indigo'

withDefaults(
  defineProps<{
    label: string
    numericValue?: number
    displayValue?: string | number
    subtitle?: string
    prefix?: string
    suffix?: string
    decimals?: number
    valueFormatter?: (n: number) => string
    tone?: ArtKpiTone
    clickable?: boolean
  }>(),
  {
    tone: 'primary',
    decimals: 0,
    prefix: '',
    suffix: '',
    clickable: false
  }
)
</script>

<style scoped>
.art-kpi-card {
  position: relative;
  overflow: hidden;
  border-radius: calc(var(--custom-radius) + 4px);
  background: var(--default-box-color);
  border: 1px solid var(--art-card-border);
  box-shadow: var(--art-card-shadow);
  padding: 1.25rem 1.35rem;
  min-height: 7.75rem;
  display: flex;
  align-items: center;
  transition:
    transform 0.22s cubic-bezier(0.22, 1, 0.36, 1),
    box-shadow 0.22s ease,
    border-color 0.22s ease;
}

.art-kpi-card::after {
  content: '';
  position: absolute;
  inset: 0 0 auto 0;
  height: 3px;
  opacity: 0;
  background: linear-gradient(90deg, var(--kpi-accent, var(--main-color)), transparent 85%);
  transition: opacity 0.22s ease;
}

.art-kpi-card:hover {
  transform: translateY(-3px);
  box-shadow: var(--art-card-shadow-hover);
  border-color: color-mix(in srgb, var(--kpi-accent, var(--main-color)) 38%, transparent);
}

.art-kpi-card:hover::after {
  opacity: 1;
}

.art-kpi-card.is-clickable {
  cursor: pointer;
}

.art-kpi-glow {
  position: absolute;
  right: -1.75rem;
  bottom: -2rem;
  width: 6.5rem;
  height: 6.5rem;
  border-radius: 9999px;
  background: var(--kpi-accent, var(--main-color));
  opacity: 0.06;
  filter: blur(22px);
  pointer-events: none;
  transition: opacity 0.25s ease;
}

.art-kpi-card:hover .art-kpi-glow {
  opacity: 0.13;
}

.art-kpi-body {
  position: relative;
  z-index: 1;
  width: 100%;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.85rem;
}

.art-kpi-meta {
  min-width: 0;
  flex: 1;
  display: flex;
  flex-direction: column;
}

.art-kpi-label {
  font-size: 0.8125rem;
  font-weight: 500;
  color: var(--art-gray-600);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.art-kpi-value {
  margin-top: 0.4rem;
  font-size: 1.65rem;
  line-height: 2.05rem;
  font-weight: 700;
  letter-spacing: -0.025em;
  color: var(--art-gray-900);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.art-kpi-footer {
  margin-top: 0.45rem;
  font-size: 0.75rem;
  line-height: 1.1rem;
  color: var(--art-gray-600);
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 0.35rem;
}

.art-kpi-subtitle {
  color: var(--art-gray-600);
}

.art-kpi-icon-wrap {
  width: 3.25rem;
  height: 3.25rem;
  border-radius: calc(var(--custom-radius) + 1px);
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  background: color-mix(in srgb, var(--kpi-accent, var(--main-color)) 12%, transparent);
  color: var(--kpi-accent, var(--main-color));
  transition: transform 0.22s ease;
}

.art-kpi-card:hover .art-kpi-icon-wrap {
  transform: scale(1.06);
}

.tone-primary {
  --kpi-accent: var(--main-color);
}

.tone-success {
  --kpi-accent: #10b981;
}

.tone-warning {
  --kpi-accent: #f59e0b;
}

.tone-danger {
  --kpi-accent: #ff4d4f;
}

.tone-violet {
  --kpi-accent: #8b5cf6;
}

.tone-sky {
  --kpi-accent: #0ea5e9;
}

.tone-rose {
  --kpi-accent: #f43f5e;
}

.tone-indigo {
  --kpi-accent: #6366f1;
}
</style>
