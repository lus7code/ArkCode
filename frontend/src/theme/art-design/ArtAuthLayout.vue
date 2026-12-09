<template>
  <div class="art-auth-shell">
    <!-- Left Showcase Panel (Art Design Pro Split-Screen Aesthetic) -->
    <section class="art-auth-left hidden lg:flex">
      <!-- Top Brand -->
      <div class="art-auth-brand">
        <template v-if="settingsLoaded">
          <div class="art-auth-logo">
            <img :src="siteLogo || '/logo.svg'" alt="Logo" class="h-full w-full object-contain" />
          </div>
          <span class="art-auth-brand-name">{{ siteName }}</span>
        </template>
      </div>

      <!-- Subtle Geometric Art Decorations -->
      <div class="art-auth-geo" aria-hidden="true">
        <div class="geo-orb geo-orb-1"></div>
        <div class="geo-orb geo-orb-2"></div>
        <div class="geo-ring"></div>
        <div class="geo-square geo-square-1"></div>
        <div class="geo-square geo-square-2"></div>
        <div class="geo-grid"></div>
      </div>

      <!-- Center Visual Motif: Minimal API Gateway Illustration Card -->
      <div class="art-auth-stage">
        <div class="art-stage-card">
          <div class="art-stage-dots">
            <span></span><span></span><span></span>
          </div>
          <div class="art-stage-kpis">
            <div class="art-stage-kpi">
              <div class="kpi-bar kpi-bar-primary"></div>
              <div class="kpi-line w-14"></div>
              <div class="kpi-line w-9 opacity-60"></div>
            </div>
            <div class="art-stage-kpi">
              <div class="kpi-bar kpi-bar-mint"></div>
              <div class="kpi-line w-16"></div>
              <div class="kpi-line w-10 opacity-60"></div>
            </div>
            <div class="art-stage-kpi">
              <div class="kpi-bar kpi-bar-sky"></div>
              <div class="kpi-line w-12"></div>
              <div class="kpi-line w-8 opacity-60"></div>
            </div>
          </div>
          <div class="art-stage-chart">
            <svg viewBox="0 0 280 90" fill="none" class="w-full h-full">
              <defs>
                <linearGradient id="artAuthArea" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stop-color="var(--main-color)" stop-opacity="0.28" />
                  <stop offset="100%" stop-color="var(--main-color)" stop-opacity="0.01" />
                </linearGradient>
              </defs>
              <path
                d="M0 70 C 35 66, 55 34, 92 40 C 130 46, 152 16, 195 24 C 232 31, 255 12, 280 18 L 280 90 L 0 90 Z"
                fill="url(#artAuthArea)"
              />
              <path
                d="M0 70 C 35 66, 55 34, 92 40 C 130 46, 152 16, 195 24 C 232 31, 255 12, 280 18"
                stroke="var(--main-color)"
                stroke-width="2.5"
                stroke-linecap="round"
              />
              <circle cx="92" cy="40" r="4" fill="var(--default-box-color)" stroke="var(--main-color)" stroke-width="2.5" />
              <circle cx="195" cy="24" r="4" fill="var(--default-box-color)" stroke="var(--main-color)" stroke-width="2.5" />
            </svg>
          </div>
        </div>
      </div>

      <!-- Bottom Copy -->
      <div class="art-auth-copy">
        <template v-if="settingsLoaded">
          <h2 class="art-auth-headline">{{ siteName }}</h2>
          <p class="art-auth-subtitle">{{ siteSubtitle }}</p>
        </template>
      </div>
    </section>

    <!-- Right Auth Form Area -->
    <section class="art-auth-right">
      <!-- Top Right Quick Controls -->
      <div class="art-auth-toolbar">
        <button
          type="button"
          class="art-auth-icon-btn"
          :title="isDark ? 'Light Mode' : 'Dark Mode'"
          :aria-label="isDark ? 'Light Mode' : 'Dark Mode'"
          @click="toggleDark"
        >
          <svg v-if="isDark" class="h-4 w-4 text-amber-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path stroke-linecap="round" stroke-linejoin="round" d="M12 3v2.25m6.364.386l-1.591 1.591M21 12h-2.25m-.386 6.364l-1.591-1.591M12 18.75V21m-4.773-4.227l-1.591 1.591M5.25 12H3m4.227-4.773L5.636 5.636M15.75 12a3.75 3.75 0 11-7.5 0 3.75 3.75 0 017.5 0z" />
          </svg>
          <svg v-else class="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path stroke-linecap="round" stroke-linejoin="round" d="M21.752 15.002A9.718 9.718 0 0118 15.75c-5.385 0-9.75-4.365-9.75-9.75 0-1.33.266-2.597.748-3.752A9.753 9.753 0 003 11.25C3 16.635 7.365 21 12.75 21a9.753 9.753 0 009.002-5.998z" />
          </svg>
        </button>
      </div>

      <div class="art-auth-container">
        <!-- Mobile Brand Header -->
        <div class="mb-7 text-center lg:hidden">
          <template v-if="settingsLoaded">
            <div class="art-auth-logo mx-auto mb-3 h-14 w-14">
              <img :src="siteLogo || '/logo.svg'" alt="Logo" class="h-full w-full object-contain" />
            </div>
            <h1 class="text-2xl font-bold text-gray-900 dark:text-white">{{ siteName }}</h1>
            <p class="mt-1 text-sm text-gray-500 dark:text-dark-400">{{ siteSubtitle }}</p>
          </template>
        </div>

        <!-- Form Card -->
        <div class="art-auth-card">
          <slot />
        </div>

        <!-- Footer Links -->
        <div class="mt-6 text-center text-sm">
          <slot name="footer" />
        </div>

        <!-- Copyright -->
        <div class="mt-7 text-center text-xs text-gray-400 dark:text-dark-500">
          &copy; {{ currentYear }} {{ siteName }}. All rights reserved.
        </div>
      </div>
    </section>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted } from 'vue'
import { useAppStore } from '@/stores'
import { sanitizeUrl } from '@/utils/url'
import { useArtTheme } from './useArtTheme'

const appStore = useAppStore()
const { isDark, toggleDark } = useArtTheme()

const siteName = computed(() => appStore.siteName || 'Sub2API')
const siteLogo = computed(() =>
  sanitizeUrl(appStore.siteLogo || '', { allowRelative: true, allowDataUrl: true })
)
const siteSubtitle = computed(
  () => appStore.cachedPublicSettings?.site_subtitle || 'Subscription to API Conversion Platform'
)
const settingsLoaded = computed(() => appStore.publicSettingsLoaded)
const currentYear = computed(() => new Date().getFullYear())

onMounted(() => {
  appStore.fetchPublicSettings()
})
</script>

<style scoped>
.art-auth-shell {
  display: flex;
  min-height: 100vh;
  width: 100%;
  background: var(--default-bg-color);
  color: var(--art-gray-900);
}

.art-auth-left {
  position: relative;
  width: 54%;
  max-width: 780px;
  padding: 2.25rem 2.75rem;
  flex-direction: column;
  justify-content: space-between;
  overflow: hidden;
  background: linear-gradient(
    145deg,
    rgb(var(--art-primary-500) / 0.1) 0%,
    rgb(var(--art-primary-500) / 0.03) 55%,
    var(--default-box-color) 100%
  );
  border-right: 1px solid var(--art-card-border);
}

.dark .art-auth-left {
  background: linear-gradient(
    145deg,
    rgb(var(--art-primary-500) / 0.14) 0%,
    #111116 58%,
    #0a0a0d 100%
  );
}

.art-auth-brand {
  position: relative;
  z-index: 10;
  display: flex;
  align-items: center;
  gap: 0.75rem;
}

.art-auth-logo {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 2.75rem;
  height: 2.75rem;
  border-radius: calc(var(--custom-radius) / 1.15);
  overflow: hidden;
  background: var(--default-box-color);
  border: 1px solid var(--art-card-border);
  box-shadow: 0 6px 18px rgb(var(--art-primary-500) / 0.16);
  padding: 0.25rem;
}

.art-auth-brand-name {
  font-size: 1.25rem;
  font-weight: 700;
  letter-spacing: -0.02em;
  color: var(--art-gray-900);
}

.art-auth-geo {
  position: absolute;
  inset: 0;
  pointer-events: none;
  overflow: hidden;
}

.geo-grid {
  position: absolute;
  inset: 0;
  background-image:
    linear-gradient(rgb(var(--art-primary-500) / 0.05) 1px, transparent 1px),
    linear-gradient(90deg, rgb(var(--art-primary-500) / 0.05) 1px, transparent 1px);
  background-size: 48px 48px;
  mask-image: radial-gradient(circle at 50% 45%, black 35%, transparent 80%);
}

.geo-orb {
  position: absolute;
  border-radius: 9999px;
  filter: blur(70px);
}

.geo-orb-1 {
  width: 22rem;
  height: 22rem;
  top: -6rem;
  right: -5rem;
  background: rgb(var(--art-primary-500) / 0.2);
}

.geo-orb-2 {
  width: 18rem;
  height: 18rem;
  bottom: -4rem;
  left: -4rem;
  background: rgba(73, 190, 255, 0.16);
}

.geo-ring {
  position: absolute;
  width: 15rem;
  height: 15rem;
  top: 12%;
  right: 8%;
  border-radius: 9999px;
  border: 1px solid rgb(var(--art-primary-500) / 0.16);
}

.geo-square {
  position: absolute;
  border-radius: 1.25rem;
  border: 1px solid rgb(var(--art-primary-500) / 0.14);
  background: rgb(var(--art-primary-500) / 0.05);
}

.geo-square-1 {
  width: 5.5rem;
  height: 5.5rem;
  top: 22%;
  left: 10%;
  transform: rotate(22deg);
}

.geo-square-2 {
  width: 4rem;
  height: 4rem;
  bottom: 24%;
  right: 12%;
  transform: rotate(-16deg);
}

.art-auth-stage {
  position: relative;
  z-index: 10;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 2rem 0;
}

.art-stage-card {
  width: 100%;
  max-width: 25rem;
  padding: 1.35rem;
  border-radius: calc(var(--custom-radius) + 6px);
  background: var(--default-box-color);
  border: 1px solid var(--art-card-border);
  box-shadow: 0 20px 50px -16px rgba(15, 23, 42, 0.14);
}

.dark .art-stage-card {
  box-shadow: 0 24px 60px -16px rgba(0, 0, 0, 0.65);
}

.art-stage-dots {
  display: flex;
  gap: 0.4rem;
  margin-bottom: 1rem;
}

.art-stage-dots span {
  width: 0.55rem;
  height: 0.55rem;
  border-radius: 9999px;
  background: var(--art-gray-300);
}

.art-stage-dots span:first-child {
  background: #ff6b6b;
}

.art-stage-dots span:nth-child(2) {
  background: #ffae1f;
}

.art-stage-dots span:nth-child(3) {
  background: #13deb9;
}

.art-stage-kpis {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 0.65rem;
  margin-bottom: 1.1rem;
}

.art-stage-kpi {
  padding: 0.7rem;
  border-radius: 0.65rem;
  background: var(--art-gray-100);
  border: 1px solid var(--art-card-border);
  display: flex;
  flex-direction: column;
  gap: 0.4rem;
}

.dark .art-stage-kpi {
  background: rgba(255, 255, 255, 0.03);
}

.kpi-bar {
  width: 1.45rem;
  height: 0.32rem;
  border-radius: 999px;
}

.kpi-bar-primary {
  background: var(--main-color);
}

.kpi-bar-mint {
  background: #13deb9;
}

.kpi-bar-sky {
  background: #49beff;
}

.kpi-line {
  height: 0.42rem;
  border-radius: 999px;
  background: var(--art-gray-300);
}

.art-stage-chart {
  height: 6.25rem;
  border-radius: 0.65rem;
  background: var(--art-gray-100);
  border: 1px solid var(--art-card-border);
  padding: 0.5rem 0.25rem 0;
  overflow: hidden;
}

.dark .art-stage-chart {
  background: rgba(255, 255, 255, 0.025);
}

.art-auth-copy {
  position: relative;
  z-index: 10;
}

.art-auth-headline {
  font-size: 1.5rem;
  font-weight: 600;
  letter-spacing: -0.02em;
  color: var(--art-gray-900);
  margin: 0;
}

.art-auth-subtitle {
  margin: 0.45rem 0 0;
  font-size: 0.875rem;
  color: var(--art-gray-600);
  line-height: 1.6;
}

.art-auth-right {
  position: relative;
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 2rem 1.25rem;
  background: var(--default-bg-color);
}

.art-auth-toolbar {
  position: absolute;
  top: 1.25rem;
  right: 1.25rem;
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.art-auth-icon-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 2.25rem;
  height: 2.25rem;
  border-radius: 0.65rem;
  background: var(--default-box-color);
  border: 1px solid var(--art-card-border);
  color: var(--art-gray-700);
  cursor: pointer;
  transition: background-color 0.16s ease, border-color 0.16s ease;
}

.art-auth-icon-btn:hover {
  background: var(--art-hover-color);
  border-color: rgb(var(--art-primary-500) / 0.4);
}

.art-auth-container {
  width: 100%;
  max-width: 27.5rem;
}

.art-auth-card {
  background: var(--default-box-color);
  border: 1px solid var(--art-card-border);
  border-radius: calc(var(--custom-radius) + 4px);
  padding: 2rem;
  box-shadow: var(--art-card-shadow);
}
</style>
