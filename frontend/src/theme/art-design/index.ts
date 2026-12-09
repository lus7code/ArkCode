/**
 * Art Design Pro Theme Overlay - Entry Point
 *
 * 在 main.ts 中仅需引入并调用 setupArtTheme() 即可启用全站 Art Design Pro 视觉系统。
 */

import './tokens.css'
import './skin.css'
import { initArtTheme } from './useArtTheme'
import { installArtChartTheme } from './chartTheme'

export function setupArtTheme() {
  initArtTheme()
  installArtChartTheme()
}

export { useArtTheme, initArtTheme } from './useArtTheme'
export { installArtChartTheme } from './chartTheme'
export * from './config'
