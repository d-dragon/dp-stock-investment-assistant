import { useEffect, useRef, useState, type ReactNode } from 'react'
import { DataSourcesDialog } from './DataSourcesDialog'
import { EvidencePlot } from './evidencePlots'
import { Mark } from './marks'
import { Delta } from '../../design-system/patterns/Delta/Delta'
import { PriceCell } from '../../design-system/patterns/PriceCell/PriceCell'
import type { PriceSeries } from '../../platform/api/marketPrices'
import { fmt } from '../../platform/format/format'
import { t } from '../../platform/i18n/t'
import styles from './insightStudio.module.css'

/** Fixed sample figures from the locked studio. They are not a live quote. */
const SAMPLE_FOREIGN_NET = 128_500_000
const SAMPLE_ROOM_LEFT = 0.452
const SAMPLE_PE = 15.2
const SAMPLE_PB = 2.4

const LEAD = 'Khối ngoại mua ròng VCB trong phiên mẫu.'

const CARDS = [
  {
    kind: 'close',
    title: 'Giá đóng cửa',
    body: 'Đường giá đóng cửa của 30 nến gần nhất trong phiên mẫu.',
    ai: false,
  },
  {
    kind: 'volume',
    title: 'Khối lượng khớp',
    body: 'Các cột khối lượng của 30 nến gần nhất. Đơn vị là cổ phiếu.',
    ai: false,
  },
  {
    kind: 'flow',
    title: 'Cơ cấu dòng tiền',
    body: 'Tỷ trọng mẫu của khối ngoại, tự doanh và cá nhân. Chưa phải số liệu đã kiểm chứng.',
    ai: true,
  },
  {
    kind: 'peers',
    title: 'Nhóm cổ phiếu cùng ngành',
    body: 'Mức thay đổi mẫu của một số mã ngân hàng. VCB lấy từ phiên mẫu, các mã còn lại là số giả lập.',
    ai: true,
  },
  {
    kind: 'earnings',
    title: 'Lợi nhuận bốn quý',
    body: 'Lợi nhuận sau thuế mẫu của bốn quý gần nhất. Đơn vị là tỷ đồng.',
    ai: true,
  },
] as const

function boardDecimal(value: number, digits: number): string {
  const factor = 10 ** digits
  const rounded = Math.round((Math.abs(value) + Number.EPSILON) * factor) / factor
  const [whole, fraction = ''] = rounded.toFixed(digits).split('.')
  const grouped = whole.replace(/\B(?=(\d{3})+(?!\d))/g, ',')
  return `${grouped}.${fraction}`
}

function signedVolume(value: number): string {
  const body = fmt.volume(Math.abs(value))
  if (value > 0) return `+${body}`
  if (value < 0) return `−${body}`
  return body
}

function unsignedPct(value: number): string {
  return fmt.pct(Math.abs(value)).replace(/^[+−-]/u, '')
}

function meanVolume(series: PriceSeries | null): number | null {
  if (!series || series.bars.length === 0) return null
  const window = series.bars.slice(-20)
  const sum = window.reduce((total, bar) => total + bar.v, 0)
  return sum / window.length
}

export function InsightStudio({ series, hide }: { series: PriceSeries | null; hide?: ReactNode }) {
  const [sourcesOpen, setSourcesOpen] = useState(false)
  const [maximized, setMaximized] = useState(false)
  const maximizedRef = useRef(false)
  const maxRef = useRef<HTMLButtonElement>(null)
  maximizedRef.current = maximized

  useEffect(() => {
    function onKey(event: KeyboardEvent) {
      if (event.key !== 'Escape' || !maximizedRef.current) return
      setMaximized(false)
      maxRef.current?.focus()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  const last = series && series.bars.length > 0 ? series.bars[series.bars.length - 1] : null
  const average = meanVolume(series)
  const maxLabel = maximized ? t('shell.studio.restore') : t('shell.studio.maximize')

  return (
    <div className={styles.root} data-maximized={maximized ? 'true' : 'false'}>
      <div className={styles.head}>
        <span className={styles.sample}>{t('shell.sample')}</span>
        <button type="button" className={styles.ghost} onClick={() => setSourcesOpen(true)}>
          {t('shell.studio.sources')}
        </button>
        <span className={styles.headTools}>
          {hide}
          <button
            ref={maxRef}
            type="button"
            className={styles.iconBtn}
            aria-pressed={maximized}
            aria-label={maxLabel}
            title={maxLabel}
            onClick={() => setMaximized((current) => !current)}
          >
            <Mark name={maximized ? 'compress' : 'expand'} size={16} />
          </button>
        </span>
      </div>
      <ul className={styles.kpis}>
        <li className={styles.kpi}>
          <span className={styles.label}>{t('shell.studio.price')}</span>
          <PriceCell value={last?.c} reference={series?.reference} ceiling={series?.ceiling} floor={series?.floor} />
        </li>
        <li className={styles.kpi}>
          <span className={styles.label}>{t('shell.studio.day')}</span>
          <Delta
            change={last && series ? last.c - series.reference : null}
            percent={
              last && series && series.reference !== 0 ? (last.c - series.reference) / series.reference : null
            }
          />
        </li>
        <li className={styles.kpi}>
          <span className={styles.label}>{t('shell.studio.volume')}</span>
          <span>
            {last && average !== null ? `${fmt.volume(last.v)} / ${fmt.volume(Math.round(average))}` : '—'}
          </span>
        </li>
        <li className={styles.kpi}>
          <span className={styles.label}>{t('shell.studio.foreign')}</span>
          <span>{signedVolume(SAMPLE_FOREIGN_NET)}</span>
        </li>
        <li className={styles.kpi}>
          <span className={styles.label}>{t('shell.studio.room')}</span>
          <span>{unsignedPct(SAMPLE_ROOM_LEFT)}</span>
        </li>
        <li className={styles.kpi}>
          <span className={styles.label}>{t('shell.studio.pe')}</span>
          <span>{boardDecimal(SAMPLE_PE, 2)}</span>
        </li>
        <li className={styles.kpi}>
          <span className={styles.label}>{t('shell.studio.pb')}</span>
          <span>{boardDecimal(SAMPLE_PB, 2)}</span>
        </li>
      </ul>
      <p className={styles.lead}>{LEAD}</p>
      <div className={styles.cards}>
        {CARDS.map((card) => (
          <article
            key={card.title}
            data-span={card.kind === 'earnings' ? 'wide' : undefined}
            className={card.kind === 'earnings' ? `${styles.card} ${styles.cardWide} ${card.ai ? styles.cardAi : ''}` : card.ai ? `${styles.card} ${styles.cardAi}` : styles.card}
          >
            <div className={styles.cardHead}>
              <h3>{card.title}</h3>
              <p className={styles.mark}>
                <Mark name={card.ai ? 'ai' : 'verified'} />
                {card.ai ? t('shell.studio.ai') : t('shell.studio.verified')}
              </p>
            </div>
            <p>{card.body}</p>
            <EvidencePlot kind={card.kind} series={series} />
          </article>
        ))}
      </div>
      {sourcesOpen ? <DataSourcesDialog onClose={() => setSourcesOpen(false)} /> : null}
    </div>
  )
}
