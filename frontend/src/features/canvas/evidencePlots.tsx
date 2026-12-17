import { Delta } from '../../design-system/patterns/Delta/Delta'
import type { PriceSeries } from '../../platform/api/marketPrices'
import { t } from '../../platform/i18n/t'
import styles from './insightStudio.module.css'

const FLOW = [
  { label: 'T2', parts: [32, 18, 50] },
  { label: 'T3', parts: [28, 24, 48] },
  { label: 'T4', parts: [41, 15, 44] },
  { label: 'T5', parts: [22, 31, 47] },
  { label: 'T6', parts: [36, 14, 50] },
] as const

const FLOW_LEGEND = ['Ngoại', 'Tự doanh', 'Cá nhân'] as const

const PEERS = [
  { symbol: 'BID', change: -0.0042 },
  { symbol: 'CTG', change: 0.0061 },
  { symbol: 'TCB', change: -0.0114 },
  { symbol: 'MBB', change: 0.0088 },
  { symbol: 'ACB', change: 0 },
] as const

const EARNINGS = [
  { quarter: 'Q4/2025', value: 8.2 },
  { quarter: 'Q1/2026', value: 7.9 },
  { quarter: 'Q2/2026', value: 8.6 },
  { quarter: 'Q3/2026', value: 9.1 },
] as const

function linePath(values: number[]): string {
  if (values.length === 0) return ''
  const min = Math.min(...values)
  const max = Math.max(...values)
  const span = max - min || 1
  return values
    .map((value, index) => {
      const x = values.length === 1 ? 0 : (index / (values.length - 1)) * 120
      const y = 36 - ((value - min) / span) * 32
      return `${index === 0 ? 'M' : 'L'}${x.toFixed(1)} ${y.toFixed(1)}`
    })
    .join(' ')
}

export function EvidencePlot({
  kind,
  series,
}: {
  kind: 'close' | 'volume' | 'flow' | 'peers' | 'earnings'
  series: PriceSeries | null
}) {
  const bars = series?.bars.slice(-30) ?? []
  if (kind === 'close') {
    const closes = bars.length > 0 ? bars.map((bar) => bar.c) : [1, 1.04, 0.98, 1.02, 0.97]
    return (
      <svg role="img" aria-label="Đường giá đóng cửa" viewBox="0 0 120 40" className={styles.plot}>
        <path d={linePath(closes)} fill="none" stroke="currentColor" strokeWidth="1.5" />
      </svg>
    )
  }
  if (kind === 'volume') {
    const volumes = bars.length > 0 ? bars.map((bar) => bar.v) : [2, 4, 3, 8, 5, 9]
    const max = Math.max(...volumes) || 1
    const width = 120 / volumes.length
    return (
      <svg role="img" aria-label="Khối lượng khớp" viewBox="0 0 120 40" className={styles.plot}>
        {volumes.map((volume, index) => {
          const h = (volume / max) * 36
          return <rect key={index} x={index * width + 0.5} y={38 - h} width={Math.max(width - 1, 0.5)} height={h} fill="currentColor" opacity={index === volumes.length - 1 ? 1 : 0.45} />
        })}
      </svg>
    )
  }
  if (kind === 'flow') {
    return (
      <div>
        <svg role="img" aria-label="Cơ cấu dòng tiền" viewBox="0 0 150 80" className={styles.plot}>
          {FLOW.map((row, index) => {
            const total = row.parts[0] + row.parts[1] + row.parts[2]
            let y = 4
            const x = 8 + index * 28
            return (
              <g key={row.label}>
                {row.parts.map((part, partIndex) => {
                  const h = (part / total) * 58
                  const rect = (
                    <rect key={`${row.label}-${partIndex}`} x={x} y={y} width={18} height={h} fill="currentColor" opacity={partIndex === 0 ? 0.95 : partIndex === 1 ? 0.55 : 0.3} />
                  )
                  y += h
                  return rect
                })}
                <text x={x + 9} y={76} textAnchor="middle" fill="currentColor" fontSize="8">
                  {row.label}
                </text>
              </g>
            )
          })}
        </svg>
        <ul className={styles.legend}>
          {FLOW_LEGEND.map((label) => (
            <li key={label}>{label}</li>
          ))}
        </ul>
      </div>
    )
  }
  if (kind === 'peers') {
    const last = series && series.bars.length > 0 ? series.bars[series.bars.length - 1] : null
    const own = last && series && series.reference !== 0 ? (last.c - series.reference) / series.reference : 0.0065
    const board = [{ symbol: series?.symbol ?? 'VCB', change: own }, ...PEERS]
    return (
      <div>
        <div role="img" aria-label="Nhóm cổ phiếu cùng ngành" className={styles.peers}>
          {board.map((item) => (
            <span key={item.symbol} className={styles.peer} data-direction={item.change > 0 ? 'up' : item.change < 0 ? 'down' : 'flat'}>
              <span>{item.symbol}</span>
              <Delta change={item.change} percent={item.change} />
            </span>
          ))}
        </div>
        <ul className={styles.legend}>
          <li>{t('shell.studio.legendUp')}</li>
          <li>{t('shell.studio.legendFlat')}</li>
          <li>{t('shell.studio.legendDown')}</li>
        </ul>
      </div>
    )
  }
  const max = Math.max(...EARNINGS.map((item) => item.value))
  return (
    <svg role="img" aria-label="Lợi nhuận bốn quý" viewBox="0 0 120 48" className={styles.plot}>
      {EARNINGS.map((item, index) => {
        const h = (item.value / max) * 28
        return (
          <g key={item.quarter}>
            <rect x={8 + index * 28} y={32 - h} width={16} height={h} fill="currentColor" opacity="0.7" />
            <text x={16 + index * 28} y={44} textAnchor="middle" fill="currentColor" fontSize="6">
              {item.quarter}
            </text>
          </g>
        )
      })}
    </svg>
  )
}
