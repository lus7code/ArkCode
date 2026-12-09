/**
 * Art Design Pro Theme Overlay - Global Chart.js Reskinning Plugin
 *
 * 无需改造任何上游图表组件（~12+ 个 Chart.js 视图零改动），
 * 通过全局 Chart.js Defaults + Plugin 统一赋予 Art Design Pro 现代数据可视化质感：
 * - 折线图：平滑贝塞尔曲线、垂直柔光渐变填充、悬浮高亮圆点、虚线极简网格
 * - 环形图：68% 现代环形比例、卡片背景间隔描边、圆角扇区、Art Design 调色板
 * - 柱状图：顶部圆角柱体
 * - 悬浮 Tooltip：白/深炭磨砂卡片质感，随明暗模式与主题色实时响应
 */

import { Chart, type ChartType, type Plugin } from 'chart.js'
import { getArtChartPalette, hexToRgb } from './config'
import { onArtThemeChanged, useArtTheme } from './useArtTheme'

let installed = false

function isDarkModeActive(): boolean {
  if (typeof document === 'undefined') return false
  return document.documentElement.classList.contains('dark')
}

function getCurrentPrimaryHex(): string {
  try {
    return useArtTheme().state.primaryColor || '#5D87FF'
  } catch {
    return '#5D87FF'
  }
}

function colorWithAlpha(hex: string, alpha: number): string {
  const { r, g, b } = hexToRgb(hex)
  return `rgba(${r}, ${g}, ${b}, ${alpha})`
}

function createVerticalGradient(
  chart: Chart,
  hex: string,
  topAlpha: number,
  bottomAlpha: number
): CanvasGradient | string {
  const { ctx, chartArea } = chart
  if (!ctx || !chartArea || typeof ctx.createLinearGradient !== 'function') {
    return colorWithAlpha(hex, topAlpha * 0.65)
  }
  try {
    const gradient = ctx.createLinearGradient(0, chartArea.top, 0, chartArea.bottom)
    gradient.addColorStop(0, colorWithAlpha(hex, topAlpha))
    gradient.addColorStop(1, colorWithAlpha(hex, bottomAlpha))
    return gradient
  } catch {
    return colorWithAlpha(hex, topAlpha * 0.65)
  }
}

/**
 * 将上游常见的 Tailwind 默认蓝/绿/琥珀等色值平滑映射为 Art Design Pro 协调色板
 */
function resolveArtColor(original: unknown, index: number, palette: string[]): string {
  if (typeof original === 'string' && original.startsWith('#')) {
    const lower = original.toLowerCase()
    const semanticMap: Record<string, string> = {
      '#3b82f6': palette[0], // blue -> current Art primary
      '#2563eb': palette[0],
      '#14b8a6': palette[0], // old sub2api teal -> current Art primary
      '#10b981': '#13DEB9', // emerald -> Art mint
      '#22c55e': '#13DEB9',
      '#f59e0b': '#FFAE1F', // amber -> Art warning
      '#06b6d4': '#49BEFF', // cyan -> Art secondary sky
      '#8b5cf6': '#B48DF3', // violet -> Art violet
      '#ec4899': '#FF80C8', // pink -> Art rose
      '#ef4444': '#FF4D4F' // red -> Art danger
    }
    if (semanticMap[lower]) {
      return semanticMap[lower]
    }
  }
  return palette[index % palette.length]
}

function applyGlobalChartDefaults() {
  const dark = isDarkModeActive()
  const textColor = dark ? '#8f8fa3' : '#7987a1'
  const titleColor = dark ? '#e3e3e8' : '#323251'
  const gridColor = dark ? 'rgba(255, 255, 255, 0.06)' : 'rgba(15, 23, 42, 0.06)'

  Chart.defaults.font.family =
    "system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', 'PingFang SC', 'Microsoft YaHei', sans-serif"
  Chart.defaults.font.size = 11
  Chart.defaults.color = textColor

  if (Chart.defaults.plugins?.legend?.labels) {
    Chart.defaults.plugins.legend.labels.color = textColor
    Chart.defaults.plugins.legend.labels.usePointStyle = true
    Chart.defaults.plugins.legend.labels.boxWidth = 7
    Chart.defaults.plugins.legend.labels.boxHeight = 7
  }

  if (Chart.defaults.plugins?.tooltip) {
    Chart.defaults.plugins.tooltip.backgroundColor = dark
      ? 'rgba(28, 28, 34, 0.96)'
      : 'rgba(255, 255, 255, 0.97)'
    Chart.defaults.plugins.tooltip.titleColor = titleColor
    Chart.defaults.plugins.tooltip.bodyColor = dark ? '#c7c7d1' : '#4d5875'
    Chart.defaults.plugins.tooltip.footerColor = textColor
    Chart.defaults.plugins.tooltip.borderColor = dark
      ? 'rgba(255, 255, 255, 0.1)'
      : 'rgba(15, 23, 42, 0.08)'
    Chart.defaults.plugins.tooltip.borderWidth = 1
    Chart.defaults.plugins.tooltip.padding = 10
    Chart.defaults.plugins.tooltip.cornerRadius = 10
    Chart.defaults.plugins.tooltip.boxPadding = 5
    Chart.defaults.plugins.tooltip.usePointStyle = true
  }

  if (Chart.defaults.scale?.grid) {
    Chart.defaults.scale.grid.color = gridColor
  }
}

const artDesignChartPlugin: Plugin<ChartType> = {
  id: 'artDesignTheme',

  beforeUpdate(chart) {
    const dark = isDarkModeActive()
    const primaryHex = getCurrentPrimaryHex()
    const palette = getArtChartPalette(primaryHex)
    const chartType = (chart.config as { type?: string }).type

    const textColor = dark ? '#8f8fa3' : '#7987a1'
    const titleColor = dark ? '#e3e3e8' : '#323251'
    const gridColor = dark ? 'rgba(255, 255, 255, 0.06)' : 'rgba(15, 23, 42, 0.06)'
    const cardBg = dark ? '#161618' : '#ffffff'

    // 1. 统一 Tooltip 视觉
    const plugins = chart.options.plugins as Record<string, any> | undefined
    if (plugins) {
      plugins.tooltip = {
        ...(plugins.tooltip || {}),
        backgroundColor: dark ? 'rgba(28, 28, 34, 0.96)' : 'rgba(255, 255, 255, 0.97)',
        titleColor,
        bodyColor: dark ? '#c7c7d1' : '#4d5875',
        footerColor: textColor,
        borderColor: dark ? 'rgba(255, 255, 255, 0.1)' : 'rgba(15, 23, 42, 0.08)',
        borderWidth: 1,
        padding: 10,
        cornerRadius: 10,
        boxPadding: 5,
        usePointStyle: true
      }

      if (plugins.legend?.labels) {
        plugins.legend.labels.color = textColor
        plugins.legend.labels.usePointStyle = true
        plugins.legend.labels.boxWidth = 7
        plugins.legend.labels.boxHeight = 7
      }
    }

    // 2. 统一坐标轴与网格线（去轴线边框 + 柔和虚线网格）
    const scales = chart.options.scales as Record<string, any> | undefined
    if (scales) {
      Object.values(scales).forEach((scale) => {
        if (!scale || typeof scale !== 'object') return
        scale.border = { ...(scale.border || {}), display: false }
        if (scale.ticks) {
          scale.ticks.color = textColor
        } else {
          scale.ticks = { color: textColor }
        }
        if (scale.grid && scale.grid.display !== false) {
          scale.grid.color = gridColor
          scale.grid.tickLength = 0
        }
      })
    }

    // 3. 按图表类型注入 Art Design Pro 数据集样式
    const datasets = chart.data?.datasets as Array<Record<string, any>> | undefined
    if (!Array.isArray(datasets)) return

    if (chartType === 'line') {
      datasets.forEach((ds, idx) => {
        const isDashed = Array.isArray(ds.borderDash) && ds.borderDash.length > 0
        const color = resolveArtColor(ds._artOrigBorderColor ?? ds.borderColor, idx, palette)
        if (!ds._artOrigBorderColor && typeof ds.borderColor === 'string') {
          ds._artOrigBorderColor = ds.borderColor
        }

        ds.borderColor = color
        ds.borderWidth = isDashed ? 1.8 : 2.2
        ds.tension = typeof ds.tension === 'number' ? Math.max(ds.tension, 0.38) : 0.4
        ds.pointRadius = ds.pointRadius === undefined ? 0 : Math.min(Number(ds.pointRadius) || 0, 2)
        ds.pointHoverRadius = 5
        ds.pointHoverBackgroundColor = color
        ds.pointHoverBorderColor = cardBg
        ds.pointHoverBorderWidth = 2

        if (ds.fill && !isDashed) {
          ds.backgroundColor = (context: { chart?: Chart }) =>
            createVerticalGradient(context.chart || chart, color, dark ? 0.24 : 0.2, 0.01)
        }
      })
    } else if (chartType === 'doughnut' || chartType === 'pie') {
      if (chartType === 'doughnut') {
        const doughnutOpts = chart.options as Record<string, any>
        doughnutOpts.cutout = '68%'
      }
      datasets.forEach((ds) => {
        if (Array.isArray(ds.backgroundColor)) {
          const sourceColors: string[] = ds._artOrigColors || ds.backgroundColor
          if (!ds._artOrigColors) {
            ds._artOrigColors = [...sourceColors]
          }
          ds.backgroundColor = sourceColors.map((c, i) => resolveArtColor(c, i, palette))
        }
        ds.borderColor = cardBg
        ds.borderWidth = 2
        ds.borderRadius = 5
        ds.hoverOffset = 5
      })
    } else if (chartType === 'bar') {
      datasets.forEach((ds, idx) => {
        if (typeof ds.backgroundColor === 'string') {
          const orig = ds._artOrigBgColor ?? ds.backgroundColor
          if (!ds._artOrigBgColor) {
            ds._artOrigBgColor = ds.backgroundColor
          }
          ds.backgroundColor = resolveArtColor(orig, idx, palette)
        }
        ds.borderRadius = ds.borderRadius ?? 6
        ds.borderSkipped = false
      })
    }
  }
}

function refreshAllActiveCharts() {
  applyGlobalChartDefaults()
  const instances = Chart.instances
  if (!instances) return

  const list = Array.isArray(instances) ? instances : Object.values(instances)
  list.forEach((chart) => {
    try {
      if (chart && typeof chart.update === 'function') {
        chart.update('none')
      }
    } catch {
      // ignore destroyed/detached chart errors
    }
  })
}

export function installArtChartTheme() {
  if (installed) return
  installed = true

  applyGlobalChartDefaults()
  Chart.register(artDesignChartPlugin)

  onArtThemeChanged(() => {
    // 等待 DOM class 更新完成后同步刷新所有活动图表
    if (typeof requestAnimationFrame === 'function') {
      requestAnimationFrame(refreshAllActiveCharts)
    } else {
      refreshAllActiveCharts()
    }
  })
}
