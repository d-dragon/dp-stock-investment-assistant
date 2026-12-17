import { useEffect, useLayoutEffect, useRef, useState, type KeyboardEvent, type ReactNode } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  CHART_DEFAULT_RATIO,
  CHART_MIN,
  SPLIT,
  STAGES,
  Z1_DEFAULT,
  Z1_MIN,
  Z4_DEFAULT,
  Z4_MIN,
  AssistantSample,
  InsightStudio,
  chartBounds,
  clampPx,
  layoutPanes,
  needsGate,
  needsReturn,
  stageForTrack,
  stepStage,
  trackForStage,
  Mark,
  type StageId,
} from '../../features/canvas'
import { loadPriceSeries, type PriceSeries } from '../../platform/api/marketPrices'
import { loadChartEngine, type ChartEngine, type SeriesKind } from '../../platform/chart'
import { fmt } from '../../platform/format/format'
import { localeSettings } from '../../platform/format/localeSettings'
import { t } from '../../platform/i18n/t'
import { routeForTrack, type TrackId } from '../../platform/workspace'
import { parseSymbol } from '../../platform/workspace/routeParams'
import { PaneSplitter } from './PaneSplitter'
import { ZoneHost } from './ZoneHost'
import styles from './dockedWorkbench.module.css'

const TRACK_LETTER: Record<TrackId, string> = { sandbox: 'A', portfolio: 'B' }
const STAGE_NO: Record<StageId, string> = { insights: '1', thesis: '2', decision: '3', portfolio: '4' }
const SEARCH_HINT = '⌘K'

const RANGES = ['1d', '1w', '1m', '3m', '1y'] as const
type RangeId = (typeof RANGES)[number]

const STAGE_KEY: Record<StageId, 'shell.stage.insights' | 'shell.stage.thesis' | 'shell.stage.decision' | 'shell.stage.portfolio'> = {
  insights: 'shell.stage.insights',
  thesis: 'shell.stage.thesis',
  decision: 'shell.stage.decision',
  portfolio: 'shell.stage.portfolio',
}

const RANGE_KEY = {
  '1d': 'shell.range.1d',
  '1w': 'shell.range.1w',
  '1m': 'shell.range.1m',
  '3m': 'shell.range.3m',
  '1y': 'shell.range.1y',
} as const

function candleClock(unixSeconds: number): string {
  const parts = new Intl.DateTimeFormat(localeSettings.locale, {
    timeZone: localeSettings.timeZone,
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
  }).formatToParts(new Date(unixSeconds * 1000))
  const hour = parts.find((part) => part.type === 'hour')?.value ?? ''
  const minute = parts.find((part) => part.type === 'minute')?.value ?? ''
  return `${hour}:${minute}`
}

export function DockedWorkbench({
  symbol,
  track,
  width,
  denied,
  insight,
  companion,
  model,
  composer,
  chartEngine,
}: {
  symbol: string | null
  track: TrackId
  width: number
  denied: boolean
  insight: ReactNode
  companion?: ReactNode
  model?: ReactNode
  composer?: ReactNode
  chartEngine?: ChartEngine
}) {
  const navigate = useNavigate()
  const [z1Pref, setZ1Pref] = useState(Z1_DEFAULT)
  const [z4Pref, setZ4Pref] = useState(Z4_DEFAULT)
  const [z1Collapsed, setZ1Collapsed] = useState(false)
  const [z4Collapsed, setZ4Collapsed] = useState(false)
  const [chartCollapsed, setChartCollapsed] = useState(false)
  const [insightCollapsed, setInsightCollapsed] = useState(false)
  const [range, setRange] = useState<RangeId>('3m')
  const [kind, setKind] = useState<SeriesKind>('candle')
  const [series, setSeriesData] = useState<PriceSeries | null>(null)
  const [phase, setPhase] = useState<'empty' | 'loading' | 'ready' | 'error'>(symbol ? 'loading' : 'empty')
  const mountRef = useRef<HTMLDivElement>(null)
  const engineRef = useRef<ChartEngine | null>(null)
  const [stage, setStage] = useState<StageId>(() => (track === 'portfolio' ? 'decision' : 'insights'))
  const [pending, setPending] = useState<StageId | null>(null)
  const [z1Focus, setZ1Focus] = useState<'hide' | 'strip' | null>(null)
  const [z4Focus, setZ4Focus] = useState<'hide' | 'strip' | null>(null)
  const [insightFocus, setInsightFocus] = useState<'hide' | 'strip' | null>(null)
  const [studioTab, setStudioTab] = useState<'workspace' | 'market'>('workspace')
  const [chartRatio, setChartRatio] = useState(CHART_DEFAULT_RATIO)
  const [studioHeight, setStudioHeight] = useState(0)
  const [resizing, setResizing] = useState(false)
  const studioRef = useRef<HTMLDivElement>(null)
  const z1HideRef = useRef<HTMLButtonElement>(null)
  const z1StripRef = useRef<HTMLButtonElement>(null)
  const z4HideRef = useRef<HTMLButtonElement>(null)
  const z4StripRef = useRef<HTMLButtonElement>(null)
  const insightHideRef = useRef<HTMLButtonElement>(null)
  const insightStripRef = useRef<HTMLButtonElement>(null)

  useLayoutEffect(() => {
    if (z1Focus === 'hide') z1HideRef.current?.focus()
    if (z1Focus === 'strip') z1StripRef.current?.focus()
  }, [z1Focus, z1Collapsed])
  useLayoutEffect(() => {
    if (z4Focus === 'hide') z4HideRef.current?.focus()
    if (z4Focus === 'strip') z4StripRef.current?.focus()
  }, [z4Focus, z4Collapsed])
  useLayoutEffect(() => {
    if (insightFocus === 'hide') insightHideRef.current?.focus()
    if (insightFocus === 'strip') insightStripRef.current?.focus()
  }, [insightFocus, insightCollapsed])

  useEffect(() => {
    const node = studioRef.current
    if (node === null || typeof ResizeObserver === 'undefined') return
    const observer = new ResizeObserver((entries) => {
      const height = entries[0]?.contentRect.height ?? 0
      if (height < 1) return
      setStudioHeight((prev) => (Math.abs(prev - height) < 1 ? prev : height))
    })
    observer.observe(node)
    return () => observer.disconnect()
  }, [studioTab])

  const shownStage = stageForTrack(track, stage)
  const layout = layoutPanes(width, z1Pref, z4Pref, z1Collapsed, z4Collapsed)
  const bounds = studioHeight > 1 ? chartBounds(studioHeight) : null
  const chartPx = bounds === null ? CHART_MIN : clampPx(chartRatio * bounds.inner, bounds.min, bounds.max)
  const chartVisible = shownStage === 'insights'
  const chartOpen = chartVisible && !chartCollapsed
  const chartLive = chartOpen && width >= 1440 && Boolean(symbol)

  useEffect(() => {
    if (!chartLive || !symbol) {
      setSeriesData(null)
      setPhase('empty')
      return
    }
    let cancelled = false
    setPhase('loading')
    setSeriesData(null)
    loadPriceSeries(symbol)
      .then((next) => {
        if (cancelled) return
        setSeriesData(next)
        setPhase('ready')
      })
      .catch(() => {
        if (cancelled) return
        setSeriesData(null)
        setPhase('error')
      })
    return () => {
      cancelled = true
    }
  }, [chartLive, symbol])

  useEffect(() => {
    const el = mountRef.current
    if (!el || phase !== 'ready' || !series || !chartLive) return
    let stopped = false
    let local: ChartEngine | null = null
    const pending = chartEngine ? Promise.resolve(chartEngine) : loadChartEngine()
    pending
      .then((next) => {
        if (stopped) {
          next.setSeries([], [])
          next.destroy()
          return
        }
        local = next
        engineRef.current = next
        // The engine reads the market colour tokens. Naming them in this file is forbidden.
        next.mount(el, { up: '', down: '' })
        next.setSeries(
          series.bars,
          series.bars.map((bar) => ({ t: bar.t, v: bar.v })),
          kind,
        )
      })
      .catch(() => {
        if (!stopped) setPhase('error')
      })
    return () => {
      stopped = true
      if (local) {
        local.setSeries([], [])
        local.destroy()
      }
      if (engineRef.current === local) engineRef.current = null
    }
  }, [chartEngine, chartLive, kind, phase, series])
  const insightOpen = !insightCollapsed
  const insightLocked = !chartOpen
  const chartLocked = !insightOpen
  const chartFrameStyle = !insightOpen
    ? { flex: '1 1 auto', minHeight: CHART_MIN, maxHeight: 'none' }
    : bounds === null
      ? {
          flexBasis: `${CHART_DEFAULT_RATIO * 100}%`,
          flexGrow: 0,
          flexShrink: 0,
          minHeight: CHART_MIN,
          maxHeight: '70%',
        }
      : {
          flexBasis: `${chartPx}px`,
          flexGrow: 0,
          flexShrink: 0,
          minHeight: bounds.min,
          maxHeight: bounds.max,
        }

  function ask(next: StageId) {
    if (next === shownStage) return
    if (needsGate(shownStage, next) || needsReturn(shownStage, next)) {
      setPending(next)
      return
    }
    setStage(next)
  }

  function confirmPending() {
    if (!pending) return
    const next = pending
    setPending(null)
    setStage(next)
    const nextTrack = trackForStage(next)
    if (nextTrack !== track) navigate(routeForTrack(nextTrack))
  }

  function cancelPending() {
    setPending(null)
  }

  function onStageKey(event: KeyboardEvent) {
    if (!event.altKey || pending) return
    if (event.key === 'ArrowRight' || event.key === 'ArrowDown') {
      event.preventDefault()
      ask(stepStage(shownStage, 1))
    }
    if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') {
      event.preventDefault()
      ask(stepStage(shownStage, -1))
    }
  }

  const trackLink = (id: TrackId, label: string) => {
    const active = track === id
    return (
      <Link
        to={routeForTrack(id)}
        aria-current={active ? 'page' : undefined}
        data-mark={active ? 'dot-border' : undefined}
        className={styles.track}
      >
        <span className={styles.letter} aria-hidden="true">{TRACK_LETTER[id]}</span>
        <span className={styles.trackTitle}>{label}</span>
        {active ? <span className={styles.dot} data-track-dot="" aria-hidden="true" /> : null}
      </Link>
    )
  }

  const pendingIsReturn = pending ? needsReturn(shownStage, pending) : false
  const lastBar = series?.bars.at(-1)

  return (
    <div className={styles.workbench} data-layout="horizontal" data-resizing={resizing ? '' : undefined} onKeyDown={onStageKey}>
      <ZoneHost zone="z2">
        <header id="zone-z2" className={styles.top} role="banner" tabIndex={0} data-zone="z2" aria-label={t('shell.zone.z2')}>
          <span className={styles.brand}>
            <span className={styles.logo}>{t('shell.brand.mark')}</span>
            <span>{t('shell.brand.name')}</span>
          </span>
          <span className={styles.meta}>
            {t('shell.meta.symbol')} {'|'} {symbol ?? t('shell.z2.emptySymbol')}
          </span>
          <span className={styles.meta}>
            {t('shell.meta.track')} {'|'} {TRACK_LETTER[track]} ·{' '}
            {track === 'sandbox' ? t('shell.track.sandbox') : t('shell.track.portfolio')}
          </span>
          <span className={styles.meta}>
            {t('shell.meta.stage')} {'|'} {t(STAGE_KEY[shownStage])}
          </span>
          <div role="tablist" aria-label={t('shell.tab.list')}>
            <button type="button" role="tab" className={styles.tab} aria-selected={studioTab === 'workspace'} onClick={() => setStudioTab('workspace')}>
              {t('shell.tab.workspace')}
            </button>
            <button type="button" role="tab" className={styles.tab} aria-selected={studioTab === 'market'} onClick={() => setStudioTab('market')}>
              {t('shell.tab.market')}
            </button>
          </div>
          <form
            className={styles.search}
            role="search"
            onSubmit={(event) => {
              event.preventDefault()
              const raw = String(new FormData(event.currentTarget).get('q') ?? '').trim().toUpperCase()
              if (!parseSymbol(raw)) return
              navigate(`/${track}/${raw}`)
            }}
          >
            <label>
              <span className={styles.sr}>{t('shell.search.label')}</span>
              <span className={styles.searchIcon} aria-hidden="true">
                <Mark name="search" size={14} />
              </span>
              <input name="q" type="search" placeholder={t('shell.search.placeholder')} autoComplete="off" />
            </label>
            <span className={styles.searchHint} aria-hidden="true">{SEARCH_HINT}</span>
          </form>
          <button type="button" className={styles.iconBtn} aria-label={t('shell.notifications')} title={t('shell.notifications')}>
            <Mark name="bell" size={16} />
          </button>
          <span className={styles.avatar}>{t('shell.avatar')}</span>
        </header>
      </ZoneHost>
      <div
        className={styles.row}
        data-arrangement="side-by-side"
        style={{ gridTemplateColumns: `${layout.z1Shown}px ${SPLIT}px ${layout.centerTrack} ${SPLIT}px ${layout.z4Shown}px` }}
      >
        <ZoneHost zone="z1">
          {z1Collapsed ? (
            <button
              ref={z1StripRef}
              type="button"
              className={styles.strip}
              data-zone="z1"
              aria-expanded="false"
              aria-label={t('shell.showTracks')}
              onClick={() => {
                setZ1Focus('hide')
                setZ1Collapsed(false)
              }}
            >
              {t('shell.tracks')}
            </button>
          ) : (
            <nav id="zone-z1" className={styles.zone} role="navigation" tabIndex={0} data-zone="z1" aria-label={t('shell.zone.z1')}>
              <div className={styles.tracks}>
                <div className={styles.zoneHead}>
                  <p className={styles.sectionLabel}>{t('shell.zone.z1')}</p>
                  <button
                    ref={z1HideRef}
                    type="button"
                    className={styles.iconBtn}
                    aria-label={t('shell.hideTracks')}
                    title={t('shell.hideTracks')}
                    onClick={() => {
                      setZ1Focus('strip')
                      setZ1Collapsed(true)
                    }}
                  >
                    <Mark name="hide" size={16} />
                  </button>
                </div>
                {trackLink('sandbox', t('shell.track.sandbox'))}
                {trackLink('portfolio', t('shell.track.portfolio'))}
                <p className={styles.sectionLabel}>{t('shell.z1.lifecycle')}</p>
                <div role="group" aria-label={t('shell.z1.lifecycle')} data-lifecycle="" className={styles.stages}>
                  {STAGES.map((item) => (
                    <button
                      key={item}
                      type="button"
                      className={styles.stage}
                      aria-current={item === shownStage ? 'step' : undefined}
                      onClick={() => ask(item)}
                    >
                      <span className={styles.stepNo} aria-hidden="true">{STAGE_NO[item]}</span>
                      {t(STAGE_KEY[item])}
                    </button>
                  ))}
                </div>
                <div className={styles.stepNav}>
                  <button type="button" className={styles.navBtn} onClick={() => ask(stepStage(shownStage, -1))}>
                    {t('shell.stage.previous')}
                  </button>
                  <button type="button" className={styles.navBtn} onClick={() => ask(stepStage(shownStage, 1))}>
                    {t('shell.stage.next')}
                  </button>
                </div>
              </div>
            </nav>
          )}
        </ZoneHost>
        <PaneSplitter
          orientation="vertical"
          label={t('shell.resizeTracks')}
          value={layout.z1}
          min={Z1_MIN}
          max={layout.z1Max}
          collapsed={z1Collapsed}
          controls="zone-z1"
          onDragChange={setResizing}
          onChange={(next) => {
            setZ1Collapsed(false)
            setZ1Pref(next)
          }}
          onToggle={() => {
            setZ1Focus(z1Collapsed ? 'hide' : 'strip')
            setZ1Collapsed((current) => !current)
          }}
        />
        <ZoneHost zone="z3">
          <main id="zone-z3" className={styles.zone} role="main" tabIndex={0} data-zone="z3" aria-label={t('shell.zone.z3')}>
            <div className={styles.studio} ref={studioRef}>
              {studioTab === 'market' ? <p role="status">{t('shell.market.soon')}</p> : null}
              {studioTab === 'workspace' ? (
              <>
              {chartVisible && chartCollapsed ? (
                <button
                  type="button"
                  id="chart-strip"
                  className={`${styles.strip} ${styles.chartStrip}`}
                  aria-expanded="false"
                  aria-label={t('shell.showChart')}
                  onClick={() => setChartCollapsed(false)}
                >
                  <Mark name="hide" />
                  {t('shell.chart')}
                  {' · '}
                  {symbol ?? t('shell.z2.emptySymbol')}
                </button>
              ) : null}
              {chartOpen ? (
                <section
                  id="chart-frame"
                  className={styles.frame}
                  data-chart-frame=""
                  aria-label={t('shell.chart')}
                  style={chartFrameStyle}
                >
                  <div className={styles.frameHead}>
                    <p>{symbol ?? t('shell.z2.emptySymbol')}</p>
                    {series?.exchange ? <p>{series.exchange}</p> : null}
                    {series && series.bars.length > 0 ? <p>{fmt.price(series.bars[series.bars.length - 1]?.c)}</p> : null}
                    {series && series.bars.length > 0 ? (
                      <p>
                        {t('shell.chart.today')}{' '}
                        {fmt.change(
                          (series.bars[series.bars.length - 1]?.c ?? 0) -
                            (series.previousClose ?? series.bars[0]?.o ?? 0),
                        )}
                      </p>
                    ) : null}
                    <span className={styles.sample}>{t('shell.sample')}</span>
                    <div role="group" className={styles.seg} aria-label={t('shell.range.group')}>
                      {RANGES.map((item) => (
                        <button
                          key={item}
                          type="button"
                          className={styles.range}
                          aria-pressed={range === item}
                          onClick={() => {
                            setRange(item)
                            engineRef.current?.setRange(item)
                          }}
                        >
                          {t(RANGE_KEY[item])}
                        </button>
                      ))}
                    </div>
                    <div role="group" className={styles.seg} aria-label={t('shell.chart.candle')}>
                      <button type="button" className={styles.range} aria-pressed={kind === 'candle'} onClick={() => setKind('candle')}>
                        {t('shell.chart.candle')}
                      </button>
                      <button type="button" className={styles.range} aria-pressed={kind === 'line'} onClick={() => setKind('line')}>
                        {t('shell.chart.line')}
                      </button>
                    </div>
                    <button
                      type="button"
                      className={styles.iconBtn}
                      aria-label={t('shell.hideChart')}
                      aria-disabled={chartLocked || undefined}
                      disabled={chartLocked}
                      title={chartLocked ? t('shell.keepOpen') : t('shell.hideChart')}
                      onClick={() => {
                        if (chartLocked) return
                        setChartCollapsed(true)
                      }}
                    >
                      <Mark name="chevron" size={16} />
                    </button>
                  </div>
                  {phase === 'ready' && series && lastBar ? (
                    <p data-ohlc="">
                      {series.symbol} {series.interval} {'O'} {fmt.price(lastBar.o)} {'H'} {fmt.price(lastBar.h)} {'L'}{' '}
                      {fmt.price(lastBar.l)} {'C'} {fmt.price(lastBar.c)} {t('shell.chart.candle')} {candleClock(lastBar.t)}{' '}
                      {fmt.change(lastBar.c - lastBar.o)}
                    </p>
                  ) : null}
                  {phase === 'empty' || phase === 'loading' || phase === 'error' ? (
                    <p role="status">
                      <span data-icon="">
                        <Mark name="status" />
                      </span>
                      {phase === 'empty'
                        ? t('shell.chart.empty')
                        : phase === 'loading'
                          ? t('shell.chart.loading')
                          : t('shell.chart.error')}
                    </p>
                  ) : null}
                  {phase === 'ready' ? <div ref={mountRef} className={styles.mount} data-chart-mount="" /> : null}
                </section>
              ) : null}
              {chartVisible && insightOpen ? (
                <PaneSplitter
                  orientation="horizontal"
                  label={t('shell.resizeChart')}
                  value={chartPx}
                  min={bounds?.min ?? CHART_MIN}
                  max={bounds?.max ?? CHART_MIN}
                  collapsed={chartCollapsed}
                  controls={chartCollapsed ? 'chart-strip' : 'chart-frame'}
                  onDragChange={setResizing}
                  onChange={(next) => {
                    if (bounds === null) return
                    setChartRatio(clampPx(next, bounds.min, bounds.max) / Math.max(1, bounds.inner))
                    setChartCollapsed(false)
                  }}
                  onToggle={() => {
                    if (!chartCollapsed && chartLocked) return
                    setChartCollapsed((current) => !current)
                  }}
                />
              ) : null}
              {insightCollapsed ? (
                <button
                  ref={insightStripRef}
                  type="button"
                  className={`${styles.strip} ${styles.barStrip}`}
                  aria-expanded="false"
                  aria-label={t('shell.showInsight')}
                  onClick={() => {
                    setInsightFocus('hide')
                    setInsightCollapsed(false)
                  }}
                >
                  {t('shell.insight')}
                </button>
              ) : (
                <section className={styles.insight} aria-label={t('shell.insight')}>
                  {denied ? (
                    <p role="status">{t('shell.notFound')}</p>
                  ) : (
                    <>
                      {shownStage === 'insights' && width >= 1440 && symbol ? (
                        <InsightStudio
                          series={series}
                          hide={
                            <button
                              ref={insightHideRef}
                              type="button"
                              className={styles.iconBtn}
                              aria-label={t('shell.hideInsight')}
                              aria-disabled={insightLocked || undefined}
                              disabled={insightLocked}
                              title={insightLocked ? t('shell.keepOpen') : t('shell.hideInsight')}
                              onClick={() => {
                                if (insightLocked) return
                                setInsightFocus('strip')
                                setInsightCollapsed(true)
                              }}
                            >
                              <Mark name="chevron" size={16} />
                            </button>
                          }
                        />
                      ) : (
                        <div className={styles.zoneHead}>
                          <button
                            ref={insightHideRef}
                            type="button"
                            className={styles.iconBtn}
                            aria-label={t('shell.hideInsight')}
                            aria-disabled={insightLocked || undefined}
                            disabled={insightLocked}
                            title={insightLocked ? t('shell.keepOpen') : t('shell.hideInsight')}
                            onClick={() => {
                              if (insightLocked) return
                              setInsightFocus('strip')
                              setInsightCollapsed(true)
                            }}
                          >
                            <Mark name="chevron" size={16} />
                          </button>
                        </div>
                      )}
                      {insight}
                    </>
                  )}
                </section>
              )}
              </>
              ) : null}
            </div>
          </main>
        </ZoneHost>
        <PaneSplitter
          orientation="vertical"
          label={t('shell.resizeAssistant')}
          value={layout.z4}
          min={Z4_MIN}
          max={layout.z4Max}
          collapsed={z4Collapsed}
          invert
          controls="zone-z4"
          onDragChange={setResizing}
          onChange={(next) => {
            setZ4Collapsed(false)
            setZ4Pref(next)
          }}
          onToggle={() => {
            setZ4Focus(z4Collapsed ? 'hide' : 'strip')
            setZ4Collapsed((current) => !current)
          }}
        />
        <ZoneHost zone="z4">
          {z4Collapsed ? (
            <button
              ref={z4StripRef}
              type="button"
              className={styles.strip}
              data-zone="z4"
              aria-expanded="false"
              aria-label={t('shell.showAssistant')}
              onClick={() => {
                setZ4Focus('hide')
                setZ4Collapsed(false)
              }}
            >
              {t('shell.assistant')}
            </button>
          ) : (
            <aside id="zone-z4" className={`${styles.zone} ${styles.assistantCol}`} role="complementary" tabIndex={0} data-zone="z4" aria-label={t('shell.zone.z4')}>
              <div className={styles.assistantHead}>
                <h2>{t('shell.assistant.title')}</h2>
                <span className={styles.sample}>{t('shell.sample')}</span>
                <button
                  ref={z4HideRef}
                  type="button"
                  className={styles.iconBtn}
                  aria-label={t('shell.hideAssistant')}
                  title={t('shell.hideAssistant')}
                  onClick={() => {
                    setZ4Focus('strip')
                    setZ4Collapsed(true)
                  }}
                >
                  <Mark name="hide" size={16} />
                </button>
              </div>
              {model ? (
                <div className={styles.modelRow}>
                  <span>{t('shell.assistant.model')}</span>
                  {model}
                </div>
              ) : null}
              <AssistantSample />
              <div className={styles.composer}>{composer ?? companion}</div>
              <p className={styles.assistantNote}>{t('shell.assistant.note')}</p>
            </aside>
          )}
        </ZoneHost>
      </div>
      {pending ? (
        <dialog open className={styles.dialog} aria-labelledby="stage-dialog-title">
          <h2 id="stage-dialog-title">{pendingIsReturn ? t('shell.return.title') : t('shell.switch.title')}</h2>
          <p>{pendingIsReturn ? t('shell.return.body') : t('shell.switch.body')}</p>
          <div className={styles.dialogActions}>
            <button type="button" onClick={confirmPending}>
              {pendingIsReturn ? t('shell.return.confirm') : t('shell.switch.confirm')}
            </button>
            <button type="button" onClick={cancelPending}>
              {t('shell.switch.cancel')}
            </button>
          </div>
        </dialog>
      ) : null}
    </div>
  )
}
