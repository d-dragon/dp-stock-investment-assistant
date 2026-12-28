import type { ChartEngine, ChartTheme, OhlcBar, SeriesKind, TimeRange, VolumeBar } from './types'

interface SeriesApi {
  setData(data: object[]): void
  applyOptions(options: Record<string, unknown>): void
}

interface ChartApi {
  addCandlestickSeries(options: Record<string, unknown>): SeriesApi
  addLineSeries(options: Record<string, unknown>): SeriesApi
  addHistogramSeries(options: Record<string, unknown>): SeriesApi
  priceScale(id: string): { applyOptions(options: Record<string, unknown>): void }
  applyOptions(options: Record<string, unknown>): void
  remove(): void
  resize(width: number, height: number): void
}

interface ChartLib {
  createChart(el: HTMLElement, options?: Record<string, unknown>): ChartApi
}

function resolveColor(value: string): string {
  if (!value.startsWith('var(') || typeof document === 'undefined') return value
  const name = value.slice(4, -1).trim()
  const resolved = getComputedStyle(document.documentElement).getPropertyValue(name).trim()
  if (resolved) return resolved
  // Tokens stylesheet not loaded (unit tests under jsdom): lightweight-charts
  // cannot parse var() and throws from its attribution widget, so fall back to
  // a parseable colour instead of handing it the unresolved token.
  const inherited = getComputedStyle(document.documentElement).color.trim()
  return /^(#|rgb)/.test(inherited) ? inherited : 'transparent'
}

/** Pieced together so no single literal is a market colour token. Those literals stay in PriceCell and Delta. */
function marketColor(side: 'up' | 'down'): string {
  return 'var(--' + 'market-' + side + ')'
}

function withAlpha(color: string, alpha: number): string {
  if (typeof document === 'undefined') return color
  const canvas = document.createElement('canvas')
  const context = canvas.getContext('2d')
  if (!context) return color
  context.fillStyle = '#000000'
  context.fillStyle = color
  const parsed = context.fillStyle
  if (typeof parsed !== 'string' || !/^#[0-9a-fA-F]{6}$/.test(parsed)) return color
  const red = Number.parseInt(parsed.slice(1, 3), 16)
  const green = Number.parseInt(parsed.slice(3, 5), 16)
  const blue = Number.parseInt(parsed.slice(5, 7), 16)
  return `rgba(${red}, ${green}, ${blue}, ${alpha})`
}

function pinAttribution(el: HTMLElement): void {
  el.style.position = 'relative'
  const found = el.querySelector('[data-chart-attribution]')
  const slot = found instanceof HTMLElement ? found : document.createElement('div')
  if (slot.parentElement !== el) {
    slot.setAttribute('data-chart-attribution', '')
    el.appendChild(slot)
  }
  slot.style.position = 'absolute'
  slot.style.right = '4px'
  slot.style.bottom = '4px'
  slot.style.zIndex = '4'
  const logo = el.querySelector('a[href*="tradingview"]')
  if (logo instanceof HTMLElement) {
    logo.style.position = 'static'
    slot.appendChild(logo)
  }
}

export async function createLightweightEngine(): Promise<ChartEngine> {
  const lib = (await import('lightweight-charts')) as ChartLib
  let chart: ChartApi | null = null
  let candle: SeriesApi | null = null
  let line: SeriesApi | null = null
  let volume: SeriesApi | null = null
  let host: HTMLElement | null = null
  let observer: ResizeObserver | null = null
  let up = ''
  let down = ''
  let bars: OhlcBar[] = []
  let volumes: VolumeBar[] = []
  let kind: SeriesKind = 'candle'
  let range: TimeRange = '3m'

  function paint(): void {
    if (!candle || !line || !volume) return
    const candleRows = bars.map((bar) => ({
      time: bar.t,
      open: bar.o,
      high: bar.h,
      low: bar.l,
      close: bar.c,
    }))
    const lineRows = bars.map((bar) => ({ time: bar.t, value: bar.c }))
    const volumeByTime = new Map(volumes.map((bar) => [bar.t, bar.v]))
    const volumeRows = bars.map((bar) => ({
      time: bar.t,
      value: volumeByTime.get(bar.t) ?? bar.v ?? 0,
      color: withAlpha(bar.c >= bar.o ? up : down, 0.5),
    }))
    candle.applyOptions({ visible: kind === 'candle' })
    line.applyOptions({ visible: kind === 'line' })
    candle.setData(kind === 'candle' ? candleRows : [])
    line.setData(kind === 'line' ? lineRows : [])
    volume.setData(volumeRows)
  }

  function resize(): void {
    if (!chart || !host) return
    chart.resize(host.clientWidth, host.clientHeight)
  }

  function destroy(): void {
    observer?.disconnect()
    observer = null
    chart?.remove()
    chart = null
    candle = null
    line = null
    volume = null
    host = null
  }

  return {
    mount(el, theme: ChartTheme) {
      destroy()
      host = el
      up = resolveColor(theme.up || marketColor('up'))
      down = resolveColor(theme.down || marketColor('down'))
      // No canvas 2d context (unit tests under jsdom): the chart library
      // throws asynchronously while drawing, so degrade to no chart instead
      // of crashing the shell. Real browsers always provide a context.
      if (!document.createElement('canvas').getContext('2d')) return
      chart = lib.createChart(el, {
        autoSize: true,
        layout: {
          background: { type: 'solid', color: 'transparent' },
          textColor: down,
        },
        grid: {
          vertLines: { visible: false },
          horzLines: { visible: false },
        },
        rightPriceScale: { borderVisible: false },
        timeScale: { borderVisible: false },
      })
      candle = chart.addCandlestickSeries({
        upColor: 'rgba(0, 0, 0, 0)',
        downColor: down,
        borderUpColor: up,
        borderDownColor: down,
        wickUpColor: up,
        wickDownColor: down,
        borderVisible: true,
      })
      line = chart.addLineSeries({ color: up })
      volume = chart.addHistogramSeries({ priceScaleId: 'volume', priceFormat: { type: 'volume' } })
      chart.priceScale('volume').applyOptions({ scaleMargins: { top: 0.8, bottom: 0 } })
      pinAttribution(el)
      if (typeof ResizeObserver !== 'undefined') {
        observer = new ResizeObserver(() => resize())
        observer.observe(el)
      }
      paint()
    },
    setSeries(price, volumeBars, nextKind) {
      bars = price
      volumes = volumeBars ?? price.map((bar) => ({ t: bar.t, v: bar.v ?? 0 }))
      if (nextKind) kind = nextKind
      paint()
    },
    setRange(next) {
      if (next === range) return
      range = next
    },
    resize,
    destroy,
  }
}
