import { useEffect, useRef, useState, type ReactNode, type RefObject } from 'react'
import { fmt } from '../../../src/platform/format/format'
import { MONO_FONT, chartBars, symbol, type PriceBar } from '../shared'
import { closeSummary, earningsSummary, earningsUnit, flowSeries, flowSummary, peersSummary, volumeSummary, volumeUnit } from './copy.vi'
import { formatBarClock } from './DockChart'
import { CLOSE_COUNT, EARNINGS, FLOW, peerBoard, VOLUME_COUNT, type ChartKind } from './model'
import { boardDecimal } from './numbers'
import { t } from './strings.en'

type SparkSize = 'compact' | 'large'

interface Geom {
  width: number
  height: number
  padL: number
  padR: number
  padT: number
  padB: number
}

function useBox(ref: RefObject<HTMLDivElement>, active: boolean): { width: number; height: number } {
  const [box, setBox] = useState({ width: 320, height: 180 })
  useEffect(() => {
    if (!active) return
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
  }, [active, ref])
  return box
}

function yOf(value: number, min: number, max: number, top: number, plotH: number): number {
  const span = max - min || 1
  return top + ((max - value) / span) * plotH
}

function ticksOf(min: number, max: number): number[] {
  if (!(max > min)) return [min]
  return [max, min + (max - min) / 2, min]
}

function Plot({
  label,
  size,
  children,
}: {
  label: string
  size: SparkSize
  children: (geom: Geom) => ReactNode
}) {
  const large = size === 'large'
  const ref = useRef<HTMLDivElement>(null)
  const box = useBox(ref, large)
  const geom: Geom = large
    ? { width: box.width, height: box.height, padL: 8, padR: 76, padT: 20, padB: 22 }
    : { width: 160, height: 64, padL: 4, padR: 4, padT: 4, padB: 4 }
  const svg = (
    <svg role="img" aria-label={label} viewBox={`0 0 ${geom.width} ${geom.height}`} preserveAspectRatio="none" className="od-plot-svg">
      {children(geom)}
    </svg>
  )
  if (!large) return <div className="od-plot od-plot-compact">{svg}</div>
  return (
    <div ref={ref} className="od-plot">
      {svg}
    </div>
  )
}

function AxisText({
  geom,
  min,
  max,
  format,
  unit,
}: {
  geom: Geom
  min: number
  max: number
  format: (value: number) => string
  unit?: string
}) {
  const plotH = Math.max(1, geom.height - geom.padT - geom.padB)
  const plotW = Math.max(1, geom.width - geom.padL - geom.padR)
  return (
    <>
      {unit !== undefined ? (
        <text x={geom.padL} y={12} fill="var(--surface-text)" fontSize={12} fontFamily={MONO_FONT}>
          {unit}
        </text>
      ) : null}
      {ticksOf(min, max).map((tick, index) => {
        const y = yOf(tick, min, max, geom.padT, plotH)
        return (
          <g key={`y-${index}`}>
            <line x1={geom.padL} x2={geom.padL + plotW} y1={y} y2={y} stroke="var(--surface-line)" strokeWidth={1} />
            <text x={geom.width - 4} y={y} fill="var(--surface-text)" fontSize={12} fontFamily={MONO_FONT} textAnchor="end" dominantBaseline="middle">
              {format(tick)}
            </text>
          </g>
        )
      })}
    </>
  )
}

function CloseChart({ size }: { size: SparkSize }) {
  const bars = chartBars.slice(-CLOSE_COUNT)
  const values = bars.map((bar) => bar.c)
  const min = Math.min(...values)
  const max = Math.max(...values)
  const yMin = min
  const yMax = max > min ? max : min + 1
  const first = values[0] ?? 0
  const last = values[values.length - 1] ?? 0
  const label = closeSummary(values.length, fmt.price(first), fmt.price(last), fmt.price(min), fmt.price(max))
  return (
    <Plot label={label} size={size}>
      {(geom) => {
        const plotW = Math.max(1, geom.width - geom.padL - geom.padR)
        const plotH = Math.max(1, geom.height - geom.padT - geom.padB)
        const count = Math.max(1, bars.length)
        const xAt = (index: number) => (count <= 1 ? geom.padL + plotW / 2 : geom.padL + (index / (count - 1)) * plotW)
        const points = bars.map((bar, index) => `${xAt(index)},${yOf(bar.c, yMin, yMax, geom.padT, plotH)}`).join(' ')
        return (
          <>
            {size === 'large' ? <AxisText geom={geom} min={yMin} max={yMax} format={(value) => fmt.price(value)} /> : null}
            <polyline points={points} fill="none" stroke="var(--surface-text)" strokeWidth={1.5} vectorEffect="non-scaling-stroke" />
            {size === 'large' ? <TimeAxis bars={bars} geom={geom} xAt={xAt} /> : null}
          </>
        )
      }}
    </Plot>
  )
}

function TimeAxis({ bars, geom, xAt }: { bars: readonly PriceBar[]; geom: Geom; xAt: (index: number) => number }) {
  const count = bars.length
  const indexes = count < 3 ? [0] : [0, Math.floor((count - 1) / 2), count - 1]
  return (
    <>
      {indexes.map((index, order) => {
        const bar = bars[index]
        if (bar === undefined) return null
        const anchor = order === 0 ? 'start' : order === indexes.length - 1 ? 'end' : 'middle'
        return (
          <text key={`t-${bar.t}`} x={xAt(index)} y={geom.height - 4} fill="var(--surface-text)" fontSize={12} fontFamily={MONO_FONT} textAnchor={anchor}>
            {formatBarClock(bar.t)}
          </text>
        )
      })}
    </>
  )
}

function VolumeChart({ size }: { size: SparkSize }) {
  const bars = chartBars.slice(-VOLUME_COUNT)
  const values = bars.map((bar) => bar.v)
  const max = Math.max(...values, 1)
  const min = Math.min(...values, 0)
  const last = values[values.length - 1] ?? 0
  const label = volumeSummary(values.length, fmt.volume(min), fmt.volume(max), fmt.volume(last))
  return (
    <Plot label={label} size={size}>
      {(geom) => {
        const plotW = Math.max(1, geom.width - geom.padL - geom.padR)
        const plotH = Math.max(1, geom.height - geom.padT - geom.padB)
        const slot = plotW / Math.max(1, bars.length)
        const base = geom.padT + plotH
        return (
          <>
            {size === 'large' ? (
              <AxisText geom={geom} min={0} max={max} format={(value) => fmt.volume(value)} unit={volumeUnit} />
            ) : null}
            {bars.map((bar, index) => {
              const barH = Math.max(1, (bar.v / max) * plotH)
              const bodyW = Math.max(1, slot - 1)
              return (
                <rect
                  key={`${bar.t}-${index}`}
                  x={geom.padL + slot * index + 0.5}
                  y={base - barH}
                  width={bodyW}
                  height={Math.min(plotH, barH)}
                  fill="var(--surface-text)"
                >
                  <title>{fmt.volume(bar.v)}</title>
                </rect>
              )
            })}
          </>
        )
      }}
    </Plot>
  )
}

// Three distinct neutral steps derived from surface colours, so the flow parts do not borrow market or state hues.
const FLOW_FILL = [
  'var(--surface-text)',
  'var(--surface-text2)',
  'color-mix(in srgb, var(--surface-text2) 45%, var(--surface-card))',
] as const

function FlowChart({ size }: { size: SparkSize }) {
  return (
    <div className="od-plot-block">
      <Plot label={flowSummary()} size={size}>
        {(geom) => {
          const plotW = Math.max(1, geom.width - geom.padL - geom.padR)
          const plotH = Math.max(1, geom.height - geom.padT - geom.padB)
          const slot = plotW / FLOW.length
          const base = geom.padT + plotH
          return (
            <>
              {size === 'large' ? <AxisText geom={geom} min={0} max={100} format={(value) => `${Math.round(value)}%`} /> : null}
              {FLOW.map((bar, index) => {
                const parts = [bar.foreign, bar.proprietary, bar.retail]
                let used = 0
                const bodyW = Math.max(1, slot - 2)
                const x = geom.padL + slot * index + 1
                return (
                  <g key={bar.label}>
                    {parts.map((value, part) => {
                      const h = (value / 100) * plotH
                      const y = base - used - h
                      used += h
                      return <rect key={flowSeries[part]?.key ?? part} x={x} y={y} width={bodyW} height={Math.max(0, h)} fill={FLOW_FILL[part] ?? 'var(--surface-text)'} />
                    })}
                    {size === 'large' ? (
                      <text x={x + bodyW / 2} y={geom.height - 4} fill="var(--surface-text)" fontSize={12} fontFamily={MONO_FONT} textAnchor="middle">
                        {bar.label}
                      </text>
                    ) : null}
                  </g>
                )
              })}
            </>
          )
        }}
      </Plot>
      <ul className="od-legend" aria-hidden="true">
        {flowSeries.map((series, index) => (
          <li key={series.key}>
            <span className="od-swatch" style={{ background: FLOW_FILL[index] }} />
            <span>{series.label}</span>
          </li>
        ))}
      </ul>
    </div>
  )
}

function EarningsChart({ size }: { size: SparkSize }) {
  const max = Math.max(...EARNINGS.map((item) => item.value), 1)
  const parts = EARNINGS.map((item) => `${item.quarter} ${boardDecimal(item.value, 2)}`)
  return (
    <Plot label={earningsSummary(parts)} size={size}>
      {(geom) => {
        const plotW = Math.max(1, geom.width - geom.padL - geom.padR)
        const plotH = Math.max(1, geom.height - geom.padT - geom.padB)
        const slot = plotW / EARNINGS.length
        const base = geom.padT + plotH
        return (
          <>
            {size === 'large' ? (
              <AxisText geom={geom} min={0} max={max} format={(value) => boardDecimal(value, 1)} unit={earningsUnit} />
            ) : null}
            {EARNINGS.map((item, index) => {
              const barH = Math.max(1, (item.value / max) * plotH)
              const bodyW = Math.max(1, slot * 0.62)
              const x = geom.padL + slot * index + (slot - bodyW) / 2
              return (
                <g key={item.quarter}>
                  <rect x={x} y={base - barH} width={bodyW} height={Math.min(plotH, barH)} fill="var(--accent)" />
                  {size === 'large' ? (
                    <text x={x + bodyW / 2} y={base - barH - 4} fill="var(--surface-text)" fontSize={12} fontFamily={MONO_FONT} textAnchor="middle">
                      {boardDecimal(item.value, 2)}
                    </text>
                  ) : null}
                  {size === 'large' ? (
                    <text x={x + bodyW / 2} y={geom.height - 4} fill="var(--surface-text)" fontSize={12} fontFamily={MONO_FONT} textAnchor="middle">
                      {item.quarter}
                    </text>
                  ) : null}
                </g>
              )
            })}
          </>
        )
      }}
    </Plot>
  )
}

/**
 * Three intensity steps by the size of the move. The up/down tokens are first
 * desaturated toward the neutral text colour, then mixed into the card so the
 * tile text keeps its contrast.
 */
function heatStyle(change: number): { background: string } {
  const magnitude = Math.abs(change)
  if (magnitude < 0.0005) return { background: 'color-mix(in srgb, var(--surface-text2) 14%, var(--surface-card))' }
  const token = change > 0 ? 'var(--market-up)' : 'var(--market-down)'
  const strength = magnitude < 0.005 ? 16 : magnitude < 0.01 ? 26 : 38
  const muted = `color-mix(in srgb, ${token} 62%, var(--surface-text2))`
  return { background: `color-mix(in srgb, ${muted} ${strength}%, var(--surface-card))` }
}

function PeerHeat({ size }: { size: SparkSize }) {
  const peers = peerBoard(symbol)
  const parts = peers.map((peer) => `${peer.symbol} ${fmt.pct(peer.change)}`)
  return (
    <div className={size === 'large' ? 'od-heat-block od-heat-block-lg' : 'od-heat-block'}>
    <div role="img" aria-label={peersSummary(parts)} className={size === 'large' ? 'od-heat od-heat-lg' : 'od-heat'}>
      {peers.map((peer) => (
        <span key={peer.symbol} className="od-heat-cell" style={heatStyle(peer.change)} aria-hidden="true">
          <span className="od-num">{peer.symbol}</span>
          <span className="od-num">{fmt.pct(peer.change)}</span>
        </span>
      ))}
    </div>
    <ul className="od-legend od-heat-legend" aria-hidden="true">
      <li>
        <span className="od-swatch od-swatch-up" />
        <span>{t('legendUp')}</span>
      </li>
      <li>
        <span className="od-swatch od-swatch-flat" />
        <span>{t('legendFlat')}</span>
      </li>
      <li>
        <span className="od-swatch od-swatch-down" />
        <span>{t('legendDown')}</span>
      </li>
    </ul>
    </div>
  )
}

export function InsightChart({ kind, size = 'compact' }: { kind: ChartKind; size?: SparkSize }) {
  if (kind === 'volume') return <VolumeChart size={size} />
  if (kind === 'flow') return <FlowChart size={size} />
  if (kind === 'peers') return <PeerHeat size={size} />
  if (kind === 'earnings') return <EarningsChart size={size} />
  return <CloseChart size={size} />
}
