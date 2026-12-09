import { reactive, ref, computed } from 'vue'
import {
  ART_THEME_STORAGE_KEY,
  DEFAULT_ART_THEME_STATE,
  generatePrimaryScale,
  hexToRgb,
  rgbToCssTriplet,
  type ArtBoxMode,
  type ArtDensity,
  type ArtMenuTheme,
  type ArtThemeMode,
  type ArtThemeState
} from './config'

const state = reactive<ArtThemeState>({ ...DEFAULT_ART_THEME_STATE })
const drawerOpen = ref(false)
const isDarkActive = ref(false)

let initialized = false
let domObserver: MutationObserver | null = null
let mediaQuery: MediaQueryList | null = null
const themeChangeListeners = new Set<() => void>()

function notifyThemeChanged() {
  themeChangeListeners.forEach((cb) => {
    try {
      cb()
    } catch {
      // ignore listener errors
    }
  })
}

export function onArtThemeChanged(listener: () => void): () => void {
  themeChangeListeners.add(listener)
  return () => {
    themeChangeListeners.delete(listener)
  }
}

function readPersistedState(): Partial<ArtThemeState> {
  try {
    const raw = localStorage.getItem(ART_THEME_STORAGE_KEY)
    if (!raw) return {}
    const parsed = JSON.parse(raw) as Partial<ArtThemeState>
    return parsed && typeof parsed === 'object' ? parsed : {}
  } catch {
    return {}
  }
}

function persistState() {
  try {
    localStorage.setItem(
      ART_THEME_STORAGE_KEY,
      JSON.stringify({
        mode: state.mode,
        primaryColor: state.primaryColor,
        boxMode: state.boxMode,
        menuTheme: state.menuTheme,
        radius: state.radius,
        density: state.density,
        colorWeak: state.colorWeak
      })
    )
  } catch {
    // ignore storage errors
  }
}

function resolveDarkFromMode(mode: ArtThemeMode): boolean {
  if (mode === 'dark') return true
  if (mode === 'light') return false
  if (typeof window !== 'undefined' && typeof window.matchMedia === 'function') {
    return window.matchMedia('(prefers-color-scheme: dark)').matches
  }
  return false
}

function syncSub2ApiLegacyThemeStorage(mode: ArtThemeMode) {
  try {
    if (mode === 'auto') {
      localStorage.removeItem('theme')
    } else {
      localStorage.setItem('theme', mode)
    }
  } catch {
    // ignore
  }
}

function applyPrimaryVariables(hex: string) {
  const root = document.documentElement
  const scale = generatePrimaryScale(hex)
  const baseRgb = hexToRgb(hex)

  Object.entries(scale).forEach(([step, triplet]) => {
    root.style.setProperty(`--art-primary-${step}`, triplet)
  })

  root.style.setProperty('--main-color', hex)
  root.style.setProperty('--theme-color', hex)
  root.style.setProperty('--art-primary-hex', hex)
  root.style.setProperty('--art-primary-rgb', rgbToCssTriplet(baseRgb))
}

function applyDomAttributes() {
  if (typeof document === 'undefined') return
  const root = document.documentElement

  root.classList.add('Ark-Theme')
  root.setAttribute('data-box-mode', state.boxMode)
  root.setAttribute('data-menu-theme', state.menuTheme)
  root.setAttribute('data-art-density', state.density)
  root.style.setProperty('--custom-radius', `${state.radius}rem`)
  root.classList.toggle('art-color-weak', state.colorWeak)

  applyPrimaryVariables(state.primaryColor)

  const shouldUseDark = resolveDarkFromMode(state.mode)
  isDarkActive.value = shouldUseDark
  if (root.classList.contains('dark') !== shouldUseDark) {
    root.classList.toggle('dark', shouldUseDark)
  }
}

function startDarkClassWatcher() {
  if (typeof document === 'undefined' || typeof MutationObserver === 'undefined') return
  if (domObserver) return

  // 监听 sub2api 原生暗黑模式按钮对 html.dark 的切换，保持双向同步
  domObserver = new MutationObserver(() => {
    const htmlDark = document.documentElement.classList.contains('dark')
    if (htmlDark !== isDarkActive.value) {
      isDarkActive.value = htmlDark
      const legacy = localStorage.getItem('theme')
      if (legacy === 'dark' || legacy === 'light') {
        state.mode = legacy
      } else {
        state.mode = htmlDark ? 'dark' : 'light'
      }
      persistState()
      notifyThemeChanged()
    }
  })

  domObserver.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ['class']
  })
}

function startSystemThemeWatcher() {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return
  if (mediaQuery) return

  mediaQuery = window.matchMedia('(prefers-color-scheme: dark)')
  const handleChange = () => {
    if (state.mode === 'auto') {
      applyDomAttributes()
      notifyThemeChanged()
    }
  }
  if (typeof mediaQuery.addEventListener === 'function') {
    mediaQuery.addEventListener('change', handleChange)
  }
}

/**
 * 启动初始化：在 Vue mount 之前调用，确保首屏无闪烁
 */
export function initArtTheme() {
  if (initialized) {
    applyDomAttributes()
    return
  }
  initialized = true

  const persisted = readPersistedState()
  Object.assign(state, DEFAULT_ART_THEME_STATE, persisted)

  // 若用户此前仅设置过 sub2api 原生 localStorage.theme，且从未存过 art_theme_config_v1，则尊重原选择
  if (!persisted.mode && typeof localStorage !== 'undefined') {
    const legacyTheme = localStorage.getItem('theme')
    if (legacyTheme === 'dark' || legacyTheme === 'light') {
      state.mode = legacyTheme
    }
  }

  applyDomAttributes()
  startDarkClassWatcher()
  startSystemThemeWatcher()
}

export function useArtTheme() {
  const setMode = (mode: ArtThemeMode) => {
    state.mode = mode
    syncSub2ApiLegacyThemeStorage(mode)
    applyDomAttributes()
    persistState()
    notifyThemeChanged()
  }

  const toggleDark = () => {
    setMode(isDarkActive.value ? 'light' : 'dark')
  }

  const setPrimaryColor = (hex: string) => {
    state.primaryColor = hex
    applyDomAttributes()
    persistState()
    notifyThemeChanged()
  }

  const setBoxMode = (boxMode: ArtBoxMode) => {
    state.boxMode = boxMode
    applyDomAttributes()
    persistState()
  }

  const setMenuTheme = (menuTheme: ArtMenuTheme) => {
    state.menuTheme = menuTheme
    applyDomAttributes()
    persistState()
  }

  const setRadius = (radius: number) => {
    state.radius = radius
    applyDomAttributes()
    persistState()
  }

  const setDensity = (density: ArtDensity) => {
    state.density = density
    applyDomAttributes()
    persistState()
  }

  const setColorWeak = (enabled: boolean) => {
    state.colorWeak = enabled
    applyDomAttributes()
    persistState()
  }

  const resetTheme = () => {
    Object.assign(state, DEFAULT_ART_THEME_STATE)
    syncSub2ApiLegacyThemeStorage(DEFAULT_ART_THEME_STATE.mode)
    applyDomAttributes()
    persistState()
    notifyThemeChanged()
  }

  const openDrawer = () => {
    drawerOpen.value = true
  }

  const closeDrawer = () => {
    drawerOpen.value = false
  }

  const toggleDrawer = () => {
    drawerOpen.value = !drawerOpen.value
  }

  return {
    state,
    isDark: computed(() => isDarkActive.value),
    drawerOpen,
    setMode,
    toggleDark,
    setPrimaryColor,
    setBoxMode,
    setMenuTheme,
    setRadius,
    setDensity,
    setColorWeak,
    resetTheme,
    openDrawer,
    closeDrawer,
    toggleDrawer
  }
}
