/**
 * Option D price chart. Inline SVG only.
 * The price scale is the candle range (low to high) plus a small pad.
 * Volume bars use a linear scale capped at the 95th percentile of the visible
 * volumes. A bar above that cap is full height with a 2px notch, and its title
 * shows the real volume. No log scale.
 * market.* is used for candle direction, volume direction, and the last-price tag.
 * Axis ticks stay on surface text. They are a scale, not a last-price band.
 */
import { useEffect, useRef, useState, type PointerEvent as ReactPointerEvent, type RefObject } from 'react'
import { fmt } from '../../../src/platform/format/format'
import { localeSettings } from '../../../src/platform/format/localeSettings'
import { MONO_FONT, ceiling, chartBars, floor, lastClose, reference, type PriceBar } from '../shared'
import { dockSummary } from './copy.vi'
import { t } from './strings.en'

export type ChartMode = 'candle' | 'line'

const TAG_H = 16

const clock = new Intl.DateTimeFormat(localeSettings.locale, {
  timeZone: localeSettings.timeZone,
  hour: '2-digit',
  minute: '2-digit',
  hourCycle: 'h23',
})

export function formatBarClock(epochSeconds: number): string {
  return clock.format(new Date(epochSeconds * 1000))
}

function useBox(ref: RefObject<HTMLDivElement>): { width: number; height: number } {
  const [box, setBox] = useState({ width: 320, height: 180 })
  useEffect(() => {
    const node = ref.current
    if (node === null || typeof ResizeObserver === 'undefined') return
    const read = () => {
      const width = Math.round(node.clientWidth)
      const height = Math.round(node.clientHeight)
      if (width < 2 || height < 2) return
      setBox((prev) => (prev.width === width && prev.height === height ? prev : { width, height }))
    }
    read()
    const observer = new ResizeObserver(read)
    observer.observe(node)
    return () => observer.disconnect()
  }, [ref])
  return box
}

function scaleOf(bars: readonly PriceBar[]): { min: number; max: number } {
  let min = Number.POSITIVE_INFINITY
  let max = Number.NEGATIVE_INFINITY
  for (const bar of bars) {
    if (bar.l < min) min = bar.l
    if (bar.h > max) max = bar.h
  }
  if (!Number.isFinite(min) || !Number.isFinite(max)) {
    return { min: lastClose - 1, max: lastClose + 1 }
  }
  if (!(max > min)) {
    min -= 1
    max += 1
  }
  const pad = (max - min) * 0.04
  return { min: min - pad, max: max + pad }
}

function collectTicks(min: number, max: number, step: number): number[] {
  if (!(step > 0) || !(max > min)) return []
  const first = Math.ceil(min / step - 1e-8)
  const last = Math.floor(max / step + 1e-8)
  const ticks: number[] = []
  for (let index = first; index <= last && ticks.length < 12; index += 1) {
    const value = Math.round(index * step)
    if (value < min - 0.5 || value > max + 0.5) continue
    ticks.push(value)
  }
  return ticks
}

function nicePriceTicks(min: number, max: number): number[] {
  const span = max - min
  if (!(span > 0)) return [Math.round(max)]
  const rough = span / 6
  const pow = 10 ** Math.floor(Math.log10(rough))
  const multiples = [1, 1.5, 2, 2.5, 5, 10]
  let best: number[] = []
  let bestDist = Infinity
  for (const mag of [pow / 10, pow, pow * 10]) {
    if (!(mag > 0) || !Number.isFinite(mag)) continue
    for (const multiple of multiples) {
      const ticks = collectTicks(min, max, multiple * mag)
      if (ticks.length < 5 || ticks.length > 8) continue
      const dist = Math.abs(ticks.length - 6.5)
      if (dist < bestDist) {
        best = ticks
        bestDist = dist
      }
    }
  }
  return best.length > 0 ? best : collectTicks(min, max, span / 6)
}

function labelIndexes(count: number, slots: number): number[] {
  if (count <= 0) return []
  if (count === 1) return [0]
  const n = Math.min(slots, count)
  const indexes: number[] = []
  for (let index = 0; index < n; index += 1) {
    indexes.push(Math.round((index * (count - 1)) / (n - 1)))
  }
  return [...new Set(indexes)]
}

function lastBand(price: number): string {
  if (price === ceiling) return 'var(--market-ceiling)'
  if (price === floor) return 'var(--market-floor)'
  if (price > reference) return 'var(--market-up)'
  if (price < reference) return 'var(--market-down)'
  return 'var(--market-ref)'
}

function volumeInk(bar: PriceBar): string {
  if (bar.c > bar.o) return 'var(--market-up)'
  if (bar.c < bar.o) return 'var(--market-down)'
  return 'var(--surface-text2)'
}

/** Nearest-rank 95th percentile. The cap is at least 1 so the scale never divides by zero. */
function percentile95(values: readonly number[]): number {
  if (values.length === 0) return 1
  const sorted = [...values].sort((a, b) => a - b)
  const rank = Math.ceil(0.95 * sorted.length) - 1
  const index = Math.min(sorted.length - 1, Math.max(0, rank))
  return Math.max(1, sorted[index] ?? 1)
}

export function DockChart({
  mode,
  range,
  onCursor,
}: {
  mode: ChartMode
  range: string
  onCursor?: (bar: PriceBar | null) => void
}) {
  const ref = useRef<HTMLDivElement>(null)
  const cursorIndex = useRef<number | null>(null)
  const box = useBox(ref)
  const { width, height } = box
  const padT = 8
  const padL = 8
  const padR = 64
  const timeH = 20
  const volumeH = height < 150 ? 20 : 32
  const priceH = Math.max(16, height - padT - volumeH - timeH)
  const plotW = Math.max(1, width - padL - padR)
  const scale = scaleOf(chartBars)
  const span = scale.max - scale.min || 1
  const yAt = (price: number) => padT + ((scale.max - price) / span) * priceH
  const count = Math.max(1, chartBars.length)
  const slot = plotW / count
  const ticks = nicePriceTicks(scale.min, scale.max)
  const lastY = yAt(lastClose)
  const volCap = percentile95(chartBars.map((bar) => bar.v))
  const volTop = padT + priceH
  const volBand = Math.max(1, volumeH - 2)
  const times = labelIndexes(chartBars.length, width < 520 ? 3 : 5)
  const labelRight = width - 96

  useEffect(() => {
    return () => {
      cursorIndex.current = null
      onCursor?.(null)
    }
  }, [onCursor])

  function move(event: ReactPointerEvent<HTMLDivElement>) {
    if (onCursor === undefined) return
    const rect = event.currentTarget.getBoundingClientRect()
    if (rect.width <= 0 || width <= 0) return
    const x = ((event.clientX - rect.left) / rect.width) * width
    const index = Math.floor((x - padL) / slot)
    const next = index >= 0 && index < chartBars.length ? index : null
    if (cursorIndex.current === next) return
    cursorIndex.current = next
    onCursor(next === null ? null : (chartBars[next] ?? null))
  }

  function leave() {
    if (onCursor === undefined || cursorIndex.current === null) return
    cursorIndex.current = null
    onCursor(null)
  }

  return (
    <div ref={ref} className="od-dock" onPointerMove={move} onPointerLeave={leave}>
      <svg
        role="img"
        aria-label={dockSummary(mode, chartBars.length, fmt.price(scale.min), fmt.price(scale.max), range, fmt.volume(volCap))}
        viewBox={`0 0 ${width} ${height}`}
        preserveAspectRatio="none"
        className="od-dock-svg"
      >
        {ticks.map((price, index) => {
          const y = yAt(price)
          const showLabel = Math.abs(y - lastY) > TAG_H
          return (
            <g key={`tick-${index}`}>
              <line x1={padL} x2={padL + plotW} y1={y} y2={y} stroke="var(--surface-line)" strokeWidth={1} />
              {showLabel ? (
                <text
                  x={width - 4}
                  y={y}
                  fill="var(--surface-text)"
                  fontSize={12}
                  fontFamily={MONO_FONT}
                  textAnchor="end"
                  dominantBaseline="middle"
                >
                  {fmt.price(price)}
                </text>
              ) : null}
            </g>
          )
        })}
        {mode === 'line' ? <CloseLine yAt={yAt} slot={slot} padL={padL} /> : <Candles yAt={yAt} slot={slot} padL={padL} />}
        <line x1={padL} x2={padL + plotW} y1={volTop} y2={volTop} stroke="var(--surface-line)" strokeWidth={1} />
        {chartBars.map((bar, index) => {
          const capped = bar.v > volCap
          const raw = (Math.min(bar.v, volCap) / volCap) * volBand
          const barH = Math.min(volBand, Math.max(1, raw))
          const bodyW = Math.max(1, slot * 0.62)
          const x = padL + slot * index + (slot - bodyW) / 2
          const y = volTop + volumeH - barH
          return (
            <g key={`vol-${bar.t}-${index}`}>
              <title>{fmt.volume(bar.v)}</title>
              <rect x={x} y={y} width={bodyW} height={barH} fill={volumeInk(bar)} fillOpacity={0.5} />
              {capped ? (
                <line x1={x} x2={x + bodyW} y1={y + 3} y2={y + 3} stroke="var(--surface-bg)" strokeWidth={2} />
              ) : null}
            </g>
          )
        })}
        {times.map((index) => {
          const bar = chartBars[index]
          if (bar === undefined) return null
          const x = padL + slot * index + slot / 2
          if (x > labelRight) return null
          return (
            <text
              key={`time-${bar.t}-${index}`}
              x={x}
              y={height - 5}
              fill="var(--surface-text)"
              fontSize={12}
              fontFamily={MONO_FONT}
              textAnchor="middle"
            >
              {formatBarClock(bar.t)}
            </text>
          )
        })}
      </svg>
      <LastTag y={lastY} minY={padT} maxY={padT + priceH} axisX={width - padR + 6} />
      <span className="od-tv">{t('tradingView')}</span>
    </div>
  )
}

function Candles({ yAt, slot, padL }: { yAt: (price: number) => number; slot: number; padL: number }) {
  return (
    <>
      {chartBars.map((bar, index) => {
        const cx = padL + slot * index + slot / 2
        const bodyW = Math.max(1.25, Math.min(7, slot * 0.5))
        const up = bar.c > bar.o
        const down = bar.c < bar.o
        const stroke = up ? 'var(--market-up)' : down ? 'var(--market-down)' : 'var(--surface-text2)'
        const top = yAt(Math.max(bar.o, bar.c))
        const bottom = yAt(Math.min(bar.o, bar.c))
        return (
          <g key={`${bar.t}-${index}`}>
            <line x1={cx} x2={cx} y1={yAt(bar.h)} y2={yAt(bar.l)} stroke={stroke} strokeWidth={1} />
            <rect
              x={cx - bodyW / 2}
              y={top}
              width={bodyW}
              height={Math.max(1, bottom - top)}
              fill={down ? stroke : 'var(--surface-card)'}
              stroke={stroke}
              strokeWidth={1}
            />
          </g>
        )
      })}
    </>
  )
}

function CloseLine({ yAt, slot, padL }: { yAt: (price: number) => number; slot: number; padL: number }) {
  const points = chartBars.map((bar, index) => `${padL + slot * index + slot / 2},${yAt(bar.c)}`).join(' ')
  const last = chartBars[chartBars.length - 1]
  const endX = padL + slot * Math.max(0, chartBars.length - 1) + slot / 2
  return (
    <>
      <polyline points={points} fill="none" stroke="var(--surface-text)" strokeWidth={1.25} />
      {last !== undefined ? <circle cx={endX} cy={yAt(last.c)} r={2.5} fill="var(--surface-text)" /> : null}
    </>
  )
}

function LastTag({ y, minY, maxY, axisX }: { y: number; minY: number; maxY: number; axisX: number }) {
  const tagY = Math.max(minY, Math.min(maxY - TAG_H, y - TAG_H / 2))
  return (
    <span className="od-last-tag" style={{ top: tagY, left: axisX, background: lastBand(lastClose) }}>
      {fmt.price(lastClose)}
    </span>
  )
}
