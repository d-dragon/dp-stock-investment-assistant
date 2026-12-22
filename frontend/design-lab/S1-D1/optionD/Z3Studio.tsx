import { useEffect, useId, useState, type KeyboardEvent, type ReactNode, type RefObject } from 'react'
import { Delta } from '../../../src/design-system/patterns/Delta/Delta'
import { PriceCell } from '../../../src/design-system/patterns/PriceCell/PriceCell'
import { fmt } from '../../../src/platform/format/format'
import vcb from '../../../src/mocks/market/fixtures/prices/VCB.json'
import { ceiling, change, chartBars, floor, lastClose, percent, reference, symbol, type PriceBar } from '../shared'
import { SampleTag } from './chrome'
import { insightLead, issuerName } from './copy.vi'
import { DockChart, formatBarClock, type ChartMode } from './DockChart'
import { EvidenceGrid } from './EvidenceGrid'
import { CandleIcon, ChevronDownIcon, CompressIcon, ExpandIcon, SparkleIcon } from './icons'
import { avgVolume20, emptyCopy, lastVolume, SAMPLE_FOREIGN_NET, SAMPLE_PB, SAMPLE_PE, SAMPLE_ROOM_LEFT, stageName, type StageId } from './model'
import { boardDecimal, signedVolume, unsignedPct } from './numbers'
import { Splitter } from './Splitter'
import { t } from './strings.en'

function expandOnKey(event: KeyboardEvent<HTMLElement>, expand: () => void) {
  if (event.key !== 'Enter' && event.key !== ' ') return
  event.preventDefault()
  expand()
}

const RANGES = ['1D', '1W', '1M', '3M', '1Y'] as const
type Range = (typeof RANGES)[number]

const RANGE_LABEL: Record<Range, 'range1D' | 'range1W' | 'range1M' | 'range3M' | 'range1Y'> = {
  '1D': 'range1D',
  '1W': 'range1W',
  '1M': 'range1M',
  '3M': 'range3M',
  '1Y': 'range1Y',
}

function lastBarOf(bars: readonly PriceBar[]): PriceBar {
  const last = bars[bars.length - 1]
  if (last === undefined) throw new Error('VCB fixture has no bars')
  return last
}

const lastBar = lastBarOf(chartBars)

export function Z3Studio({
  stage,
  chartPx,
  chartCollapsed,
  insightCollapsed,
  chartMin,
  chartMax,
  chartLocked,
  insightLocked,
  onChartPx,
  onChartToggle,
  onInsightToggle,
  onOpenSources,
  maximized,
  onToggleMaximize,
  maximizeRef,
  chartRef,
  chartSplitRef,
  insightHead,
  insightBody,
}: {
  stage: StageId
  chartPx: number
  chartCollapsed: boolean
  insightCollapsed: boolean
  chartMin: number
  chartMax: number
  chartLocked: boolean
  insightLocked: boolean
  onChartPx: (next: number) => void
  onChartToggle: () => void
  onInsightToggle: () => void
  onOpenSources: () => void
  maximized: boolean
  onToggleMaximize: () => void
  maximizeRef: RefObject<HTMLButtonElement>
  chartRef: RefObject<HTMLElement>
  chartSplitRef: RefObject<HTMLDivElement>
  insightHead?: ReactNode
  insightBody?: ReactNode
}) {
  const chartId = useId()
  const showChart = stage === 'insights'
  return (
    <>
      {showChart ? (
        <ChartPane
          chartId={chartId}
          chartRef={chartRef}
          chartCollapsed={chartCollapsed}
          chartLocked={chartLocked}
          onChartToggle={onChartToggle}
        />
      ) : null}
      {showChart && !insightCollapsed ? (
        <Splitter
          orientation="horizontal"
          className="od-split-chart"
          label={t('resizeChart')}
          value={chartPx}
          min={chartMin}
          max={chartMax}
          collapsed={chartCollapsed}
          controls={chartId}
          splitRef={chartSplitRef}
          onChange={onChartPx}
          onToggle={() => {
            if (!chartCollapsed && chartLocked) return
            onChartToggle()
          }}
        />
      ) : null}
      <InsightPane
        stage={stage}
        collapsed={insightCollapsed}
        locked={insightLocked}
        maximized={maximized}
        maximizeRef={maximizeRef}
        onToggle={onInsightToggle}
        onToggleMaximize={onToggleMaximize}
        onOpenSources={onOpenSources}
        insightHead={insightHead}
        insightBody={insightBody}
      />
    </>
  )
}

function ChartPane({
  chartId,
  chartRef,
  chartCollapsed,
  chartLocked,
  onChartToggle,
}: {
  chartId: string
  chartRef: RefObject<HTMLElement>
  chartCollapsed: boolean
  chartLocked: boolean
  onChartToggle: () => void
}) {
  const [mode, setMode] = useState<ChartMode>('candle')
  const [range, setRange] = useState<Range>('3M')
  const [cursorBar, setCursorBar] = useState<PriceBar | null>(null)
  const shown = cursorBar ?? lastBar
  const shownChange = shown.c - shown.o
  const shownPercent = shown.o === 0 ? 0 : shownChange / shown.o

  useEffect(() => {
    if (chartCollapsed) setCursorBar(null)
  }, [chartCollapsed])

  return (
    <section
      ref={chartRef}
      id={chartId}
      aria-label={chartCollapsed ? t('restoreChartNamed', { symbol }) : t('chartRegion', { symbol })}
      className={chartCollapsed ? 'od-chart od-chart-collapsed od-zone-collapsed' : 'od-chart'}
      role={chartCollapsed ? 'button' : undefined}
      tabIndex={chartCollapsed ? 0 : undefined}
      aria-expanded={chartCollapsed ? 'false' : undefined}
      title={chartCollapsed ? t('restoreChart') : undefined}
      onClick={chartCollapsed ? onChartToggle : undefined}
      onKeyDown={
        chartCollapsed
          ? (event) => {
              if (event.target === event.currentTarget) expandOnKey(event, onChartToggle)
            }
          : undefined
      }
    >
      <div className={chartCollapsed ? 'od-chart-head od-chart-head-slim' : 'od-chart-head'}>
        {chartCollapsed ? (
          <span className="od-icon-btn od-rail-icon" aria-hidden="true">
            <CandleIcon />
          </span>
        ) : null}
        {chartCollapsed ? (
          <span className="od-collapsed-label" aria-hidden="true">
            {t('collapsedChartLabel', { symbol })}
          </span>
        ) : null}
        {chartCollapsed ? null : <span className="od-symbol">{symbol}</span>}
        {chartCollapsed ? null : (
          <>
            <span className="od-meta-k">
              {issuerName} · {vcb.exchange}
            </span>
            <span className="od-num od-price">
              <PriceCell value={lastClose} reference={reference} ceiling={ceiling} floor={floor} />
            </span>
            <span className="od-pair">
              <span className="od-meta-k">{t('today')}</span>
              <span className="od-num">
                <Delta change={change} percent={percent} />
              </span>
            </span>
            <div role="group" aria-label={t('rangeGroup')} className="od-pills">
              {RANGES.map((item) => (
                <button key={item} type="button" aria-pressed={range === item} onClick={() => setRange(item)}>
                  {t(RANGE_LABEL[item])}
                </button>
              ))}
            </div>
            <SampleTag />
            <div role="group" aria-label={t('chartTypeGroup')} className="od-chart-toggle">
              <button type="button" aria-pressed={mode === 'candle'} onClick={() => setMode('candle')}>
                {t('chartCandle')}
              </button>
              <button type="button" aria-pressed={mode === 'line'} onClick={() => setMode('line')}>
                {t('chartLine')}
              </button>
            </div>
          </>
        )}
        {chartCollapsed ? null : (
          <button
            type="button"
            className="od-icon-btn od-chart-collapse"
            aria-label={t('collapseChart')}
            aria-disabled={chartLocked ? 'true' : undefined}
            title={chartLocked ? t('keepPanelOpen') : t('collapseChart')}
            onClick={() => {
              if (!chartLocked) onChartToggle()
            }}
          >
            <ChevronDownIcon />
          </button>
        )}
      </div>
      {chartCollapsed ? null : (
        <div className="od-chart-body">
          <div className="od-ohlc">
            <span className="od-num">{symbol}</span>
            <span className="od-meta-k">· {vcb.interval}</span>
            <Ohlc label={t('ohlcO')} value={shown.o} />
            <Ohlc label={t('ohlcH')} value={shown.h} />
            <Ohlc label={t('ohlcL')} value={shown.l} />
            <Ohlc label={t('ohlcC')} value={shown.c} />
            <span className="od-pair">
              <span className="od-meta-k">{t('candleAt', { time: formatBarClock(shown.t) })}</span>
              <span className="od-num">
                <Delta change={shownChange} percent={shownPercent} />
              </span>
            </span>
          </div>
          <DockChart mode={mode} range={range} onCursor={setCursorBar} />
        </div>
      )}
    </section>
  )
}

function Ohlc({ label, value }: { label: string; value: number }) {
  return (
    <span className="od-ohlc-item">
      <span className="od-meta-k">{label}</span>
      <span className="od-num">
        <PriceCell value={value} reference={reference} ceiling={ceiling} floor={floor} />
      </span>
    </span>
  )
}

function InsightPane({
  stage,
  collapsed,
  locked,
  maximized,
  maximizeRef,
  onToggle,
  onToggleMaximize,
  onOpenSources,
  insightHead,
  insightBody,
}: {
  stage: StageId
  collapsed: boolean
  locked: boolean
  maximized: boolean
  maximizeRef: RefObject<HTMLButtonElement>
  onToggle: () => void
  onToggleMaximize: () => void
  onOpenSources: () => void
  insightHead?: ReactNode
  insightBody?: ReactNode
}) {
  const headingId = useId()
  const title = stage === 'insights' ? t('insightName') : stageName(stage)
  const className = [
    'od-insight',
    collapsed ? 'od-insight-rail' : '',
    maximized ? 'od-insight-max' : '',
    stage !== 'insights' && !collapsed && !maximized ? 'od-insight-span' : '',
  ]
    .filter(Boolean)
    .join(' ')

  if (collapsed) {
    return (
      <section
        role="button"
        tabIndex={0}
        aria-expanded="false"
        aria-label={t('restoreInsight')}
        title={t('restoreInsight')}
        className={className + ' od-zone-collapsed'}
        onClick={onToggle}
        onKeyDown={(event) => {
          if (event.target === event.currentTarget) expandOnKey(event, onToggle)
        }}
      >
        <span className="od-rail-btn" aria-hidden="true">
          <SparkleIcon />
        </span>
      </section>
    )
  }

  const maxLabel = maximized ? t('restoreView') : t('maximize')

  return (
    <section aria-labelledby={headingId} className={className}>
      <div className="od-insight-head">
        {insightHead ?? (
          <>
            <h2 id={headingId} className="od-title">
              {title}
            </h2>
            <SampleTag />
          </>
        )}
        {stage === 'insights' && insightHead === undefined ? (
          <button type="button" className="od-ghost" onClick={onOpenSources}>
            {t('dataSources')}
          </button>
        ) : null}
        <button
          type="button"
          className="od-icon-btn"
          aria-label={t('collapseInsight')}
          aria-disabled={locked ? 'true' : undefined}
          title={locked ? t('keepPanelOpen') : t('collapseInsight')}
          onClick={() => {
            if (!locked) onToggle()
          }}
        >
          <ChevronDownIcon />
        </button>
        <button
          ref={maximizeRef}
          type="button"
          className="od-icon-btn od-max"
          aria-pressed={maximized}
          aria-label={maxLabel}
          title={maxLabel}
          onClick={onToggleMaximize}
        >
          {maximized ? <CompressIcon /> : <ExpandIcon />}
        </button>
      </div>
      {stage === 'insights' ? (
        <div className="od-insight-scroll od-scrollable" tabIndex={0} aria-label={t('insightContent')}>
          {insightBody ?? (
            <>
              <KpiStrip />
          <p className="od-lead">{insightLead}</p>
              <EvidenceGrid maximized={maximized} />
            </>
          )}
        </div>
      ) : (
        <div className="od-insight-scroll">
          <p className="od-empty">{emptyCopy(stage)}</p>
        </div>
      )}
    </section>
  )
}

function KpiStrip() {
  return (
    <ul className="od-kpis">
      <li>
        <span className="od-section">{t('kpiPrice')}</span>
        <span className="od-num od-kpi-value" title={fmt.price(lastClose)}>
          <PriceCell value={lastClose} reference={reference} ceiling={ceiling} floor={floor} />
        </span>
      </li>
      <li>
        <span className="od-section">{t('kpiDay')}</span>
        <span className="od-num od-kpi-value" title={`${fmt.price(change)} ${fmt.pct(percent)}`}>
          <Delta change={change} percent={percent} />
        </span>
      </li>
      <li>
        <span className="od-section">{t('kpiVolume')}</span>
        <span className="od-num od-kpi-value" title={`${fmt.volume(lastVolume)} / ${fmt.volume(Math.round(avgVolume20))}`}>
          {fmt.volume(lastVolume)} / {fmt.volume(Math.round(avgVolume20))}
        </span>
      </li>
      <li>
        <span className="od-section">{t('kpiForeign')}</span>
        <span className="od-num od-kpi-value" title={signedVolume(SAMPLE_FOREIGN_NET)}>
          {signedVolume(SAMPLE_FOREIGN_NET)}
        </span>
      </li>
      <li>
        <span className="od-section">{t('kpiRoom')}</span>
        <span className="od-num od-kpi-value" title={unsignedPct(SAMPLE_ROOM_LEFT)}>
          {unsignedPct(SAMPLE_ROOM_LEFT)}
        </span>
      </li>
      <li>
        <span className="od-section">{t('kpiPe')}</span>
        <span className="od-num od-kpi-value" title={boardDecimal(SAMPLE_PE, 2)}>
          {boardDecimal(SAMPLE_PE, 2)}
        </span>
      </li>
      <li>
        <span className="od-section">{t('kpiPb')}</span>
        <span className="od-num od-kpi-value" title={boardDecimal(SAMPLE_PB, 2)}>
          {boardDecimal(SAMPLE_PB, 2)}
        </span>
      </li>
    </ul>
  )
}
