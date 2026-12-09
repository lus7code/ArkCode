<template>
  <!-- 悬浮快捷入口（无侵入挂载在 App.vue，无需修改上游 Header） -->
  <button
    type="button"
    class="art-theme-fab print:hidden"
    :title="text.openTitle"
    :aria-label="text.openTitle"
    @click="toggleDrawer"
  >
    <svg class="art-theme-fab-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8">
      <path
        stroke-linecap="round"
        stroke-linejoin="round"
        d="M9.594 3.94c.09-.542.56-.94 1.11-.94h2.593c.55 0 1.02.398 1.11.94l.213 1.281c.063.374.313.686.645.87.074.04.147.083.22.127.324.196.72.257 1.075.124l1.217-.456a1.125 1.125 0 011.37.49l1.296 2.247a1.125 1.125 0 01-.26 1.431l-1.003.827c-.293.24-.438.613-.431.992a6.759 6.759 0 010 .255c-.007.378.138.75.43.99l1.005.828c.424.35.534.954.26 1.43l-1.298 2.247a1.125 1.125 0 01-1.369.491l-1.217-.456c-.355-.133-.75-.072-1.076.124a6.57 6.57 0 01-.22.128c-.331.183-.581.495-.644.869l-.213 1.28c-.09.543-.56.941-1.11.941h-2.594c-.55 0-1.02-.398-1.11-.94l-.213-1.281c-.062-.374-.312-.686-.644-.87a6.52 6.52 0 01-.22-.127c-.325-.196-.72-.257-1.076-.124l-1.217.456a1.125 1.125 0 01-1.369-.49l-1.297-2.247a1.125 1.125 0 01.26-1.431l1.004-.827c.292-.24.437-.613.43-.992a6.932 6.932 0 010-.255c.007-.378-.138-.75-.43-.99l-1.004-.828a1.125 1.125 0 01-.26-1.43l1.297-2.247a1.125 1.125 0 011.37-.491l1.216.456c.356.133.751.072 1.076-.124.072-.044.146-.087.22-.128.332-.183.582-.495.644-.869l.214-1.281z"
      />
      <path stroke-linecap="round" stroke-linejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
    </svg>
  </button>

  <!-- Art Design Pro 风格主题设置抽屉 -->
  <Teleport to="body">
    <Transition name="art-drawer-fade">
      <div
        v-if="drawerOpen"
        class="art-drawer-overlay"
        @click.self="closeDrawer"
      >
        <aside class="art-drawer-panel" role="dialog" :aria-label="text.title">
          <!-- Header -->
          <div class="art-drawer-header">
            <div>
              <h2 class="art-drawer-title">{{ text.title }}</h2>
              <p class="art-drawer-subtitle">{{ text.subtitle }}</p>
            </div>
            <button
              type="button"
              class="art-drawer-close"
              :aria-label="text.close"
              @click="closeDrawer"
            >
              <svg class="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path stroke-linecap="round" stroke-linejoin="round" d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>

          <!-- Body -->
          <div class="art-drawer-body">
            <!-- 1. 主题风格 -->
            <section class="art-setting-section">
              <h3 class="art-setting-heading">{{ text.themeMode }}</h3>
              <div class="art-preview-grid-3">
                <button
                  v-for="item in modeOptions"
                  :key="item.value"
                  type="button"
                  class="art-preview-card"
                  :class="{ 'is-active': state.mode === item.value }"
                  @click="setMode(item.value)"
                >
                  <div class="art-mini-window" :class="`is-${item.value}`">
                    <span class="mini-side"></span>
                    <span class="mini-main">
                      <span class="mini-top"></span>
                      <span class="mini-body"></span>
                    </span>
                  </div>
                  <span class="art-preview-label">{{ item.label }}</span>
                </button>
              </div>
            </section>

            <!-- 2. 侧边栏风格 -->
            <section class="art-setting-section">
              <h3 class="art-setting-heading">{{ text.menuTheme }}</h3>
              <div class="art-preview-grid-3">
                <button
                  v-for="item in menuThemeOptions"
                  :key="item.value"
                  type="button"
                  class="art-preview-card"
                  :class="{ 'is-active': state.menuTheme === item.value }"
                  @click="setMenuTheme(item.value)"
                >
                  <div class="art-mini-window" :class="`is-menu-${item.value}`">
                    <span class="mini-side"></span>
                    <span class="mini-main">
                      <span class="mini-top"></span>
                      <span class="mini-body"></span>
                    </span>
                  </div>
                  <span class="art-preview-label">{{ item.label }}</span>
                </button>
              </div>
            </section>

            <!-- 3. 系统主题色（Art Design Pro 7 套官方主色） -->
            <section class="art-setting-section">
              <h3 class="art-setting-heading">{{ text.primaryColor }}</h3>
              <div class="art-color-row">
                <button
                  v-for="preset in ART_COLOR_PRESETS"
                  :key="preset.hex"
                  type="button"
                  class="art-color-dot"
                  :style="{ backgroundColor: preset.hex }"
                  :class="{ 'is-active': state.primaryColor.toLowerCase() === preset.hex.toLowerCase() }"
                  :title="isZh ? preset.labelZh : preset.labelEn"
                  @click="setPrimaryColor(preset.hex)"
                >
                  <svg
                    v-if="state.primaryColor.toLowerCase() === preset.hex.toLowerCase()"
                    class="h-3.5 w-3.5 text-white"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    stroke-width="3"
                  >
                    <path stroke-linecap="round" stroke-linejoin="round" d="M5 13l4 4L19 7" />
                  </svg>
                </button>
              </div>
            </section>

            <!-- 4. 盒子样式（边框模式 / 阴影模式） -->
            <section class="art-setting-section">
              <h3 class="art-setting-heading">{{ text.boxMode }}</h3>
              <div class="art-segmented">
                <button
                  type="button"
                  class="art-segmented-btn"
                  :class="{ 'is-active': state.boxMode === 'border-mode' }"
                  @click="setBoxMode('border-mode')"
                >
                  {{ text.borderMode }}
                </button>
                <button
                  type="button"
                  class="art-segmented-btn"
                  :class="{ 'is-active': state.boxMode === 'shadow-mode' }"
                  @click="setBoxMode('shadow-mode')"
                >
                  {{ text.shadowMode }}
                </button>
              </div>
            </section>

            <!-- 5. 自定义圆角 -->
            <section class="art-setting-section">
              <h3 class="art-setting-heading">{{ text.borderRadius }}</h3>
              <div class="art-segmented">
                <button
                  v-for="opt in ART_RADIUS_OPTIONS"
                  :key="opt.value"
                  type="button"
                  class="art-segmented-btn"
                  :class="{ 'is-active': state.radius === opt.value }"
                  @click="setRadius(opt.value)"
                >
                  {{ opt.label }}
                </button>
              </div>
            </section>

            <!-- 6. 界面密度与辅助模式 -->
            <section class="art-setting-section">
              <h3 class="art-setting-heading">{{ text.preferences }}</h3>
              <div class="art-switch-list">
                <div class="art-switch-row">
                  <span>{{ text.compactMode }}</span>
                  <button
                    type="button"
                    role="switch"
                    :aria-checked="state.density === 'compact'"
                    class="switch"
                    :class="{ 'switch-active': state.density === 'compact' }"
                    @click="setDensity(state.density === 'compact' ? 'default' : 'compact')"
                  >
                    <span class="switch-thumb"></span>
                  </button>
                </div>

                <div class="art-switch-row">
                  <span>{{ text.colorWeak }}</span>
                  <button
                    type="button"
                    role="switch"
                    :aria-checked="state.colorWeak"
                    class="switch"
                    :class="{ 'switch-active': state.colorWeak }"
                    @click="setColorWeak(!state.colorWeak)"
                  >
                    <span class="switch-thumb"></span>
                  </button>
                </div>
              </div>
            </section>
          </div>

          <!-- Footer -->
          <div class="art-drawer-footer">
            <button type="button" class="btn btn-secondary w-full" @click="resetTheme">
              {{ text.resetDefault }}
            </button>
            <p class="art-drawer-hint">Alt + T</p>
          </div>
        </aside>
      </div>
    </Transition>
  </Teleport>
</template>

<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted } from 'vue'
import { useI18n } from 'vue-i18n'
import { ART_COLOR_PRESETS, ART_RADIUS_OPTIONS, type ArtMenuTheme, type ArtThemeMode } from './config'
import { useArtTheme } from './useArtTheme'

const { locale } = useI18n()
const {
  state,
  drawerOpen,
  setMode,
  setPrimaryColor,
  setBoxMode,
  setMenuTheme,
  setRadius,
  setDensity,
  setColorWeak,
  resetTheme,
  closeDrawer,
  toggleDrawer
} = useArtTheme()

const isZh = computed(() => String(locale.value || '').toLowerCase().startsWith('zh'))

const text = computed(() =>
  isZh.value
    ? {
        openTitle: '外观与主题设置 (Alt+T)',
        title: '主题外观设置',
        subtitle: 'Art Design Pro 视觉引擎 · 实时生效',
        close: '关闭',
        themeMode: '主题风格',
        light: '浅色',
        dark: '深色',
        auto: '跟随系统',
        menuTheme: '侧边栏风格',
        menuDesign: '极简主题',
        menuDark: '经典深色',
        menuLight: '纯净浅色',
        primaryColor: '系统主色',
        boxMode: '盒子样式',
        borderMode: '边框模式',
        shadowMode: '阴影模式',
        borderRadius: '组件圆角',
        preferences: '显示偏好',
        compactMode: '紧凑布局模式',
        colorWeak: '色弱辅助模式',
        resetDefault: '恢复默认主题'
      }
    : {
        openTitle: 'Appearance & Theme (Alt+T)',
        title: 'Theme Settings',
        subtitle: 'Art Design Pro Skin · Live Preview',
        close: 'Close',
        themeMode: 'Theme Mode',
        light: 'Light',
        dark: 'Dark',
        auto: 'System',
        menuTheme: 'Sidebar Style',
        menuDesign: 'Design',
        menuDark: 'Dark',
        menuLight: 'Light',
        primaryColor: 'Accent Color',
        boxMode: 'Card Surface',
        borderMode: 'Border',
        shadowMode: 'Shadow',
        borderRadius: 'Border Radius',
        preferences: 'Display Options',
        compactMode: 'Compact Density',
        colorWeak: 'Color-Weak Mode',
        resetDefault: 'Reset to Defaults'
      }
)

const modeOptions = computed<Array<{ value: ArtThemeMode; label: string }>>(() => [
  { value: 'light', label: text.value.light },
  { value: 'dark', label: text.value.dark },
  { value: 'auto', label: text.value.auto }
])

const menuThemeOptions = computed<Array<{ value: ArtMenuTheme; label: string }>>(() => [
  { value: 'design', label: text.value.menuDesign },
  { value: 'dark', label: text.value.menuDark },
  { value: 'light', label: text.value.menuLight }
])

function handleKeydown(e: KeyboardEvent) {
  if (e.altKey && (e.key === 't' || e.key === 'T')) {
    e.preventDefault()
    toggleDrawer()
  } else if (e.key === 'Escape' && drawerOpen.value) {
    closeDrawer()
  }
}

onMounted(() => {
  window.addEventListener('keydown', handleKeydown)
})

onBeforeUnmount(() => {
  window.removeEventListener('keydown', handleKeydown)
})
</script>

<style scoped>
.art-theme-fab {
  position: fixed;
  right: 0;
  top: 50%;
  z-index: 45;
  transform: translateY(-50%);
  display: flex;
  align-items: center;
  justify-content: center;
  width: 2.35rem;
  height: 2.5rem;
  border-radius: 0.75rem 0 0 0.75rem;
  background: var(--main-color);
  color: #ffffff;
  box-shadow: -2px 4px 14px rgb(var(--art-primary-500) / 0.35);
  border: 1px solid rgba(255, 255, 255, 0.22);
  border-right: none;
  cursor: pointer;
  opacity: 0.88;
  transition:
    opacity 0.2s ease,
    width 0.2s ease,
    box-shadow 0.2s ease;
}

.art-theme-fab:hover {
  opacity: 1;
  width: 2.75rem;
  box-shadow: -3px 6px 20px rgb(var(--art-primary-500) / 0.45);
}

.art-theme-fab-icon {
  width: 1.15rem;
  height: 1.15rem;
  transition: transform 0.35s ease;
}

.art-theme-fab:hover .art-theme-fab-icon {
  transform: rotate(60deg);
}

.art-drawer-overlay {
  position: fixed;
  inset: 0;
  z-index: 120;
  background: rgba(7, 7, 12, 0.42);
  backdrop-filter: blur(4px);
  display: flex;
  justify-content: flex-end;
}

.art-drawer-panel {
  width: 20rem;
  max-width: 90vw;
  height: 100%;
  background: var(--default-box-color);
  border-left: 1px solid var(--art-card-border);
  box-shadow: var(--art-dropdown-shadow);
  display: flex;
  flex-direction: column;
  color: var(--art-gray-900);
}

.art-drawer-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 1.125rem 1.25rem;
  border-bottom: 1px solid var(--art-card-border);
}

.art-drawer-title {
  font-size: 0.95rem;
  font-weight: 600;
  color: var(--art-gray-900);
  margin: 0;
}

.art-drawer-subtitle {
  font-size: 0.72rem;
  color: var(--art-gray-600);
  margin: 0.2rem 0 0;
}

.art-drawer-close {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 2rem;
  height: 2rem;
  border-radius: 0.5rem;
  color: var(--art-gray-600);
  transition: background-color 0.16s ease, color 0.16s ease;
}

.art-drawer-close:hover {
  background: var(--art-hover-color);
  color: var(--art-gray-900);
}

.art-drawer-body {
  flex: 1;
  overflow-y: auto;
  padding: 1.125rem 1.25rem;
  display: flex;
  flex-direction: column;
  gap: 1.35rem;
}

.art-setting-section {
  display: flex;
  flex-direction: column;
  gap: 0.65rem;
}

.art-setting-heading {
  font-size: 0.78rem;
  font-weight: 600;
  color: var(--art-gray-700);
  margin: 0;
  letter-spacing: 0.01em;
}

.art-preview-grid-3 {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 0.55rem;
}

.art-preview-card {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.35rem;
  padding: 0.35rem;
  border-radius: 0.65rem;
  border: 1.5px solid var(--art-card-border);
  background: transparent;
  cursor: pointer;
  transition: border-color 0.18s ease, background-color 0.18s ease;
}

.art-preview-card:hover {
  border-color: rgb(var(--art-primary-500) / 0.45);
}

.art-preview-card.is-active {
  border-color: var(--main-color);
  background: rgb(var(--art-primary-500) / 0.06);
}

.art-preview-label {
  font-size: 0.72rem;
  font-weight: 500;
  color: var(--art-gray-700);
}

.art-mini-window {
  width: 100%;
  height: 2.65rem;
  border-radius: 0.42rem;
  overflow: hidden;
  display: flex;
  border: 1px solid rgba(0, 0, 0, 0.08);
  background: #fafbfc;
}

.art-mini-window .mini-side {
  width: 28%;
  height: 100%;
  background: #ffffff;
  border-right: 1px solid rgba(0, 0, 0, 0.06);
}

.art-mini-window .mini-main {
  flex: 1;
  display: flex;
  flex-direction: column;
}

.art-mini-window .mini-top {
  height: 26%;
  background: #ffffff;
  border-bottom: 1px solid rgba(0, 0, 0, 0.06);
}

.art-mini-window .mini-body {
  flex: 1;
  background: #f2f4f7;
}

.art-mini-window.is-dark {
  background: #0b0b0d;
  border-color: rgba(255, 255, 255, 0.1);
}

.art-mini-window.is-dark .mini-side,
.art-mini-window.is-dark .mini-top {
  background: #161618;
  border-color: rgba(255, 255, 255, 0.08);
}

.art-mini-window.is-dark .mini-body {
  background: #070707;
}

.art-mini-window.is-auto {
  background: linear-gradient(135deg, #ffffff 50%, #161618 50%);
}

.art-mini-window.is-auto .mini-side {
  background: linear-gradient(180deg, #ffffff 50%, #191a23 50%);
}

.art-mini-window.is-auto .mini-top,
.art-mini-window.is-auto .mini-body {
  background: transparent;
  border: none;
}

.art-mini-window.is-menu-design .mini-side {
  background: linear-gradient(180deg, #ffffff 0%, rgb(var(--art-primary-500) / 0.16) 100%);
}

.art-mini-window.is-menu-dark .mini-side {
  background: #191a23;
  border-right-color: rgba(255, 255, 255, 0.08);
}

.art-mini-window.is-menu-light .mini-side {
  background: #ffffff;
}

.art-color-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.4rem;
}

.art-color-dot {
  width: 1.75rem;
  height: 1.75rem;
  border-radius: 9999px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  border: 2px solid transparent;
  transition: transform 0.16s ease, box-shadow 0.16s ease;
}

.art-color-dot:hover {
  transform: scale(1.1);
}

.art-color-dot.is-active {
  box-shadow: 0 0 0 2px var(--default-box-color), 0 0 0 4px var(--main-color);
}

.art-segmented {
  display: flex;
  gap: 0.25rem;
  padding: 0.25rem;
  border-radius: 0.65rem;
  background: var(--art-gray-200);
}

.art-segmented-btn {
  flex: 1;
  padding: 0.42rem 0.5rem;
  font-size: 0.78rem;
  font-weight: 500;
  border-radius: 0.48rem;
  color: var(--art-gray-600);
  transition: background-color 0.16s ease, color 0.16s ease, box-shadow 0.16s ease;
  cursor: pointer;
}

.art-segmented-btn.is-active {
  background: var(--default-box-color);
  color: var(--main-color);
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.08);
}

.art-switch-list {
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
}

.art-switch-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  font-size: 0.82rem;
  color: var(--art-gray-800);
}

.art-drawer-footer {
  padding: 1rem 1.25rem;
  border-top: 1px solid var(--art-card-border);
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.5rem;
}

.art-drawer-hint {
  font-size: 0.7rem;
  color: var(--art-gray-500);
  margin: 0;
}

.art-drawer-fade-enter-active,
.art-drawer-fade-leave-active {
  transition: opacity 0.22s ease;
}

.art-drawer-fade-enter-active .art-drawer-panel,
.art-drawer-fade-leave-active .art-drawer-panel {
  transition: transform 0.25s cubic-bezier(0.22, 1, 0.36, 1);
}

.art-drawer-fade-enter-from,
.art-drawer-fade-leave-to {
  opacity: 0;
}

.art-drawer-fade-enter-from .art-drawer-panel,
.art-drawer-fade-leave-to .art-drawer-panel {
  transform: translateX(100%);
}
</style>
