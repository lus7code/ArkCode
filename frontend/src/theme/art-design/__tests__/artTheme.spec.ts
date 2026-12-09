import { beforeEach, describe, expect, it } from 'vitest'
import {
  ART_COLOR_PRESETS,
  ART_THEME_STORAGE_KEY,
  generatePrimaryScale,
  getArtChartPalette,
  hexToRgb
} from '../config'
import { initArtTheme, useArtTheme } from '../useArtTheme'

describe('Art Design Pro theme engine', () => {
  beforeEach(() => {
    localStorage.clear()
    document.documentElement.className = ''
    document.documentElement.removeAttribute('data-box-mode')
    document.documentElement.removeAttribute('data-menu-theme')
    document.documentElement.removeAttribute('data-art-density')
  })

  it('converts hex colors to RGB tuples and generates full 50-950 scale', () => {
    expect(hexToRgb('#5D87FF')).toEqual({ r: 93, g: 135, b: 255 })
    expect(hexToRgb('#fff')).toEqual({ r: 255, g: 255, b: 255 })

    const scale = generatePrimaryScale('#5D87FF')
    expect(Object.keys(scale)).toEqual([
      '50',
      '100',
      '200',
      '300',
      '400',
      '500',
      '600',
      '700',
      '800',
      '900',
      '950'
    ])
    expect(scale['500']).toBe('93 135 255')
  })

  it('includes all 7 Art Design Pro accent presets and puts primary first in chart palette', () => {
    expect(ART_COLOR_PRESETS.length).toBe(7)
    expect(ART_COLOR_PRESETS[0].hex).toBe('#5D87FF')
    const palette = getArtChartPalette('#B48DF3')
    expect(palette[0]).toBe('#B48DF3')
    expect(palette.length).toBeGreaterThanOrEqual(6)
  })

  it('initializes DOM attributes, persists user choices, and syncs dark mode', () => {
    initArtTheme()
    const theme = useArtTheme()

    expect(document.documentElement.classList.contains('art-theme')).toBe(true)
    expect(document.documentElement.getAttribute('data-box-mode')).toBe('shadow-mode')

    theme.setPrimaryColor('#B48DF3')
    theme.setBoxMode('border-mode')
    theme.setMenuTheme('dark')
    theme.setMode('dark')

    expect(document.documentElement.style.getPropertyValue('--main-color')).toBe('#B48DF3')
    expect(document.documentElement.getAttribute('data-box-mode')).toBe('border-mode')
    expect(document.documentElement.getAttribute('data-menu-theme')).toBe('dark')
    expect(document.documentElement.classList.contains('dark')).toBe(true)
    expect(localStorage.getItem('theme')).toBe('dark')

    const saved = JSON.parse(localStorage.getItem(ART_THEME_STORAGE_KEY) || '{}')
    expect(saved.primaryColor).toBe('#B48DF3')
    expect(saved.boxMode).toBe('border-mode')
    expect(saved.menuTheme).toBe('dark')
    expect(saved.mode).toBe('dark')

    theme.resetTheme()
    expect(document.documentElement.style.getPropertyValue('--main-color')).toBe('#5D87FF')
    expect(document.documentElement.getAttribute('data-box-mode')).toBe('shadow-mode')
  })
})
