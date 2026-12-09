<template>
  <span class="tabular-nums">{{ displayText }}</span>
</template>

<script setup lang="ts">
import { computed, onBeforeUnmount, ref, watch } from 'vue'

const props = withDefaults(
  defineProps<{
    value: number
    duration?: number
    decimals?: number
    prefix?: string
    suffix?: string
    formatter?: (n: number) => string
  }>(),
  {
    duration: 900,
    decimals: 0,
    prefix: '',
    suffix: ''
  }
)

const current = ref(0)
let rafId: number | null = null

function animateTo(target: number) {
  if (rafId !== null) {
    cancelAnimationFrame(rafId)
    rafId = null
  }
  const safeTarget = Number.isFinite(target) ? target : 0
  if (typeof performance === 'undefined' || typeof requestAnimationFrame === 'undefined' || props.duration <= 0) {
    current.value = safeTarget
    return
  }

  const startVal = current.value
  const delta = safeTarget - startVal
  if (Math.abs(delta) < 1e-6) {
    current.value = safeTarget
    return
  }

  const startTime = performance.now()
  const step = (now: number) => {
    const progress = Math.min(1, (now - startTime) / props.duration)
    // easeOutCubic
    const eased = 1 - Math.pow(1 - progress, 3)
    current.value = startVal + delta * eased
    if (progress < 1) {
      rafId = requestAnimationFrame(step)
    } else {
      current.value = safeTarget
      rafId = null
    }
  }
  rafId = requestAnimationFrame(step)
}

watch(
  () => props.value,
  (val) => {
    animateTo(val)
  },
  { immediate: true }
)

onBeforeUnmount(() => {
  if (rafId !== null) cancelAnimationFrame(rafId)
})

const displayText = computed(() => {
  if (props.formatter) {
    return `${props.prefix}${props.formatter(current.value)}${props.suffix}`
  }
  const formatted =
    props.decimals > 0
      ? current.value.toLocaleString(undefined, {
          minimumFractionDigits: props.decimals,
          maximumFractionDigits: props.decimals
        })
      : Math.round(current.value).toLocaleString()
  return `${props.prefix}${formatted}${props.suffix}`
})
</script>
