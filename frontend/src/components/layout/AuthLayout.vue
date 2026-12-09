<!-- [Ark-Theme:managed] Delegated to Art Design Pro split-screen AuthLayout -->
<template>
  <ArtAuthLayout>
    <slot />
    <template #footer>
      <slot name="footer" />
    </template>
  </ArtAuthLayout>
</template>

<script setup lang="ts">
import ArtAuthLayout from '@/theme/Ark-Theme/ArtAuthLayout.vue'
</script>
