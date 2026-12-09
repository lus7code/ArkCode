/**
 * Art Design Pro Theme Overlay - Configuration & Color Scale Engine
 *
 * 提炼自 art-design-pro 设计体系，完全独立于 sub2api 业务代码。
 * 用于生成全套 50-950 RGB 色阶（兼容 Tailwind `<alpha-value>` 透明度语法），
 * 让项目内所有 primary-* 语义类无需改动即可实时换肤。
 */

export type ArtThemeMode = 'light' | 'dark' | 'auto'
export type ArtBoxMode = 'border-mode' | 'shadow-mode'
export type ArtMenuTheme = 'design' | 'dark' | 'light'
export type ArtDensity = 'default' | 'compact'

export interface ArtColorPreset {
  name: string
  labelZh: string
  labelEn: string
  hex: string
}

export interface ArtThemeState {
  mode: ArtThemeMode
  primaryColor: string
  boxMode: ArtBoxMode
  menuTheme: ArtMenuTheme
  radius: number // in rem, e.g. 0.75 (12px)
  density: ArtDensity
  colorWeak: boolean
}

export const ART_THEME_STORAGE_KEY = 'art_theme_config_v2'

/**
 * Art Design Pro 官方 7 套系统主题色预设
 */
export const ART_COLOR_PRESETS: readonly ArtColorPreset[] = [
  { name: 'art-blue', labelZh: '极光蓝', labelEn: 'Art Blue', hex: '#5D87FF' },
  { name: 'violet', labelZh: '暮光紫', labelEn: 'Violet', hex: '#B48DF3' },
  { name: 'ocean', labelZh: '晴空蓝', labelEn: 'Ocean', hex: '#1D84FF' },
  { name: 'emerald', labelZh: '森系绿', labelEn: 'Emerald', hex: '#60C041' },
  { name: 'sky', labelZh: '冰川青', labelEn: 'Sky Cyan', hex: '#38C0FC' },
  { name: 'amber', labelZh: '落日橙', labelEn: 'Sunset', hex: '#F9901F' },
  { name: 'rose', labelZh: '樱花粉', labelEn: 'Rose', hex: '#FF80C8' }
] as const

export const ART_RADIUS_OPTIONS = [
  { value: 0.375, label: '6px' },
  { value: 0.5, label: '8px' },
  { value: 0.75, label: '12px' },
  { value: 1, label: '16px' }
] as const

export const DEFAULT_ART_THEME_STATE: ArtThemeState = {
  mode: 'auto',
  primaryColor: '#5D87FF',
  boxMode: 'shadow-mode',
  menuTheme: 'design',
  radius: 0.75,
  density: 'default',
  colorWeak: false
}

export interface RgbTuple {
  r: number
  g: number
  b: number
}

export function hexToRgb(hex: string): RgbTuple {
  const normalized = hex.replace('#', '').trim()
  const full =
    normalized.length === 3
      ? normalized
          .split('')
          .map((c) => c + c)
          .join('')
      : normalized
  const num = parseInt(full, 16)
  if (Number.isNaN(num)) {
    return { r: 93, g: 135, b: 255 } // fallback #5D87FF
  }
  return {
    r: (num >> 16) & 255,
    g: (num >> 8) & 255,
    b: num & 255
  }
}

function mixRgb(base: RgbTuple, target: RgbTuple, weight: number): RgbTuple {
  const clamp = (v: number) => Math.max(0, Math.min(255, Math.round(v)))
  return {
    r: clamp(base.r * (1 - weight) + target.r * weight),
    g: clamp(base.g * (1 - weight) + target.g * weight),
    b: clamp(base.b * (1 - weight) + target.b * weight)
  }
}

export function rgbToCssTriplet(rgb: RgbTuple): string {
  return `${rgb.r} ${rgb.g} ${rgb.b}`
}

export function rgbToHex(rgb: RgbTuple): string {
  const toHex = (n: number) => n.toString(16).padStart(2, '0')
  return `#${toHex(rgb.r)}${toHex(rgb.g)}${toHex(rgb.b)}`
}

/**
 * 基于任意 HEX 主色生成完整 Tailwind 50~950 RGB 色阶
 */
export function generatePrimaryScale(hex: string): Record<string, string> {
  const base = hexToRgb(hex)
  const white: RgbTuple = { r: 255, g: 255, b: 255 }
  const black: RgbTuple = { r: 10, g: 14, b: 28 }

  return {
    50: rgbToCssTriplet(mixRgb(base, white, 0.92)),
    100: rgbToCssTriplet(mixRgb(base, white, 0.84)),
    200: rgbToCssTriplet(mixRgb(base, white, 0.68)),
    300: rgbToCssTriplet(mixRgb(base, white, 0.46)),
    400: rgbToCssTriplet(mixRgb(base, white, 0.22)),
    500: rgbToCssTriplet(base),
    600: rgbToCssTriplet(mixRgb(base, black, 0.14)),
    700: rgbToCssTriplet(mixRgb(base, black, 0.28)),
    800: rgbToCssTriplet(mixRgb(base, black, 0.42)),
    900: rgbToCssTriplet(mixRgb(base, black, 0.56)),
    950: rgbToCssTriplet(mixRgb(base, black, 0.74))
  }
}

/**
 * Art Design Pro 图表调色板（第一色自动跟随当前主色）
 */
export function getArtChartPalette(primaryHex: string): string[] {
  return [
    primaryHex,
    '#13DEB9', // Art Success Mint
    '#FFAE1F', // Art Warning Amber
    '#49BEFF', // Art Secondary Sky
    '#B48DF3', // Art Violet
    '#FF80C8', // Art Rose
    '#FA896B', // Art Coral
    '#60C041' // Art Emerald
  ]
}
