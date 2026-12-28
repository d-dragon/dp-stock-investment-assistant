import { useEffect, useId, useLayoutEffect, useRef, useState, type ReactNode } from 'react'
import './optionD.css'
import { DataSourcesDialog } from './DataSourcesDialog'
import { DialogShell } from './dialog'
import { SampleTag } from './chrome'
import { STAGES, isTrackB, needsGate, needsReturn, type StageId } from './model'
import { Splitter } from './Splitter'
import { t } from './strings.en'
import { Z1Rail } from './Z1Rail'
import { Z2Bar, type StudioTab } from './Z2Bar'
import { Z3Studio } from './Z3Studio'
import { Z4Chat } from './Z4Chat'
import {
  CHART_DEFAULT_RATIO,
  RAIL,
  SPLIT,
  Z1_DEFAULT,
  Z4_DEFAULT,
  chartBounds,
  clampPx,
  layoutPanes,
  useElementBox,
  useInert,
} from './useResizable'

function workspaceRows(stage: StageId, chartCollapsed: boolean, chartPx: number, insightCollapsed: boolean): string {
  // Chart sits on row 1 and insight on row 3 while the chart splitter occupies row 2.
  // Collapsing insight unmounts that splitter, so the template drops to two rows
  // (or one, when the chart is not on this stage) and the rail takes the last row.
  if (insightCollapsed) {
    if (stage !== 'insights') return `${RAIL}px`
    if (chartCollapsed) return `36px ${RAIL}px minmax(0, 1fr)`
    return `minmax(0, 1fr) ${RAIL}px`
  }
  if (stage !== 'insights') return 'minmax(0, 1fr)'
  return `${chartCollapsed ? 36 : chartPx}px ${SPLIT}px minmax(0, 1fr)`
}

export type AccentChoice = 'bone' | 'cool'

export function OptionDLayout({ accent = 'cool', symbolPicker, insightHead, insightBody, overlay }: { accent?: AccentChoice; symbolPicker?: ReactNode; insightHead?: ReactNode; insightBody?: ReactNode; overlay?: ReactNode }) {
  const baseId = useId()
  const z1Id = `${baseId}-z1`
  const workspaceTabId = `${baseId}-tab-workspace`
  const marketTabId = `${baseId}-tab-market`
  const workspacePanelId = `${baseId}-panel-workspace`
  const marketPanelId = `${baseId}-panel-market`
  const z4Id = `${baseId}-z4`

  const workspaceRef = useRef<HTMLDivElement>(null)
  const z1Ref = useRef<HTMLElement>(null)
  const z4Ref = useRef<HTMLElement>(null)
  const chartRef = useRef<HTMLElement>(null)
  const z1SplitRef = useRef<HTMLDivElement>(null)
  const z4SplitRef = useRef<HTMLDivElement>(null)
  const chartSplitRef = useRef<HTMLDivElement>(null)
  const maximizeRef = useRef<HTMLButtonElement>(null)
  const z1HideRef = useRef<HTMLButtonElement>(null)
  const z4HideRef = useRef<HTMLButtonElement>(null)
  const z1FocusPending = useRef(false)
  const z4FocusPending = useRef(false)

  const box = useElementBox(workspaceRef)
  const [tab, setTab] = useState<StudioTab>('workspace')
  const [z1Pref, setZ1Pref] = useState(Z1_DEFAULT)
  const [z4Pref, setZ4Pref] = useState(Z4_DEFAULT)
  const [z1Collapsed, setZ1Collapsed] = useState(false)
  const [z4Collapsed, setZ4Collapsed] = useState(false)
  const [chartRatio, setChartRatio] = useState(CHART_DEFAULT_RATIO)
  const [chartCollapsed, setChartCollapsed] = useState(false)
  const [insightCollapsed, setInsightCollapsed] = useState(false)
  const [maximized, setMaximized] = useState(false)
  const [stage, setStage] = useState<StageId>('insights')
  const [gateTarget, setGateTarget] = useState<StageId | null>(null)
  const [returnTarget, setReturnTarget] = useState<StageId | null>(null)
  const [sourcesOpen, setSourcesOpen] = useState(false)

  useLayoutEffect(() => {
    if (!z1FocusPending.current) return
    z1FocusPending.current = false
    const target = z1Collapsed
      ? z1Ref.current
      : z1HideRef.current
    target?.focus()
  }, [z1Collapsed])

  useLayoutEffect(() => {
    if (!z4FocusPending.current) return
    z4FocusPending.current = false
    const target = z4Collapsed
      ? z4Ref.current
      : z4HideRef.current
    target?.focus()
  }, [z4Collapsed])

  function hideZ1() {
    z1FocusPending.current = true
    setZ1Collapsed(true)
  }

  function restoreZ1() {
    z1FocusPending.current = true
    setZ1Collapsed(false)
  }

  function hideZ4() {
    z4FocusPending.current = true
    setZ4Collapsed(true)
  }

  function restoreZ4() {
    z4FocusPending.current = true
    setZ4Collapsed(false)
  }

  const stageRef = useRef(stage)
  stageRef.current = stage
  const requestRef = useRef<(target: StageId) => void>(() => {})

  const panes = layoutPanes(box.width, z1Pref, z4Pref, z1Collapsed, z4Collapsed)
  const bounds = chartBounds(box.height)
  const chartPx = clampPx(chartRatio * bounds.inner, bounds.min, bounds.max)

  const cover = maximized && tab === 'workspace'
  useInert(z1Ref, cover)
  useInert(z4Ref, cover)
  useInert(chartRef, cover)
  useInert(z1SplitRef, cover)
  useInert(z4SplitRef, cover)
  useInert(chartSplitRef, cover)

  function requestStage(target: StageId) {
    const current = stageRef.current
    if (current === target) return
    if (needsGate(current, target)) {
      setGateTarget(target)
      return
    }
    if (needsReturn(current, target)) {
      setReturnTarget(target)
      return
    }
    setInsightCollapsed(false)
    setMaximized(false)
    setStage(target)
  }
  requestRef.current = requestStage

  function confirmGate() {
    if (gateTarget === null) return
    setStage(gateTarget)
    setInsightCollapsed(false)
    setMaximized(false)
    setGateTarget(null)
  }

  function confirmReturn() {
    if (returnTarget === null) return
    setStage(returnTarget)
    setInsightCollapsed(false)
    setMaximized(false)
    setReturnTarget(null)
  }

  useEffect(() => {
    function onKey(event: KeyboardEvent) {
      if (event.repeat) return
      if (!event.ctrlKey || event.metaKey || event.altKey || event.shiftKey) return
      if (event.key.toLowerCase() !== 'b') return
      event.preventDefault()
      const active = document.activeElement
      z1FocusPending.current =
        active instanceof HTMLElement &&
        (active === z1HideRef.current || (z1Ref.current?.contains(active) ?? false) || active === document.body)
      setZ1Collapsed((value) => !value)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  useEffect(() => {
    function onKey(event: KeyboardEvent) {
      if (event.repeat) return
      if (!event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return
      if (event.key !== 'ArrowUp' && event.key !== 'ArrowDown') return
      event.preventDefault()
      if (gateTarget !== null || returnTarget !== null || sourcesOpen) return
      if (document.querySelector('.od-root [role="dialog"]:not([hidden])')) return
      const index = STAGES.indexOf(stageRef.current)
      const target = STAGES[event.key === 'ArrowDown' ? index + 1 : index - 1]
      if (target === undefined) return
      requestRef.current(target)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [gateTarget, returnTarget, sourcesOpen])

  useEffect(() => {
    if (!maximized) return
    function onKey(event: KeyboardEvent) {
      if (event.key !== 'Escape') return
      if (document.querySelector('.od-root [role="dialog"]:not([hidden])')) return
      event.preventDefault()
      setMaximized(false)
      maximizeRef.current?.focus()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [maximized])

  function setChartPx(next: number) {
    const basis = Math.max(1, bounds.inner)
    const px = clampPx(next, bounds.min, bounds.max)
    setChartRatio(px / basis)
    setChartCollapsed(false)
  }

  const rows = workspaceRows(stage, chartCollapsed, chartPx, insightCollapsed)
  const trackB = isTrackB(stage)
  // The centre column keeps at least one zone open: the chart only exists on Insights,
  // so on other stages Insight is the only centre zone.
  const chartShown = stage === 'insights'

  return (
    <div className="od-root" data-accent={accent}>
      <Z2Bar
        tab={tab}
        stage={stage}
        trackB={trackB}
        workspaceTabId={workspaceTabId}
        marketTabId={marketTabId}
        workspacePanelId={workspacePanelId}
        marketPanelId={marketPanelId}
        onTab={setTab}
        symbolPicker={symbolPicker}
      />
      <div
        ref={workspaceRef}
        id={workspacePanelId}
        role="tabpanel"
        aria-labelledby={workspaceTabId}
        hidden={tab !== 'workspace'}
        className={insightCollapsed && stage !== 'insights' ? 'od-workspace od-insight-only' : 'od-workspace'}
        style={{
          gridTemplateColumns: `${panes.z1Shown}px ${SPLIT}px ${panes.centerTrack} ${SPLIT}px ${panes.z4Shown}px`,
          gridTemplateRows: rows,
        }}
      >
        <Z1Rail
          railRef={z1Ref}
          collapsed={z1Collapsed}
          labelledBy={z1Id}
          stage={stage}
          trackB={trackB}
          onRestore={restoreZ1}
          onHide={hideZ1}
          hideRef={z1HideRef}
          onRequestStage={requestStage}
        />
        <Splitter
          orientation="vertical"
          className="od-split-z1"
          label={t('resizeTracks')}
          value={panes.z1}
          min={200}
          max={panes.z1Max}
          collapsed={z1Collapsed}
          controls={z1Id}
          splitRef={z1SplitRef}
          onChange={(next) => {
            setZ1Collapsed(false)
            setZ1Pref(next)
          }}
          onToggle={() => {
            z1FocusPending.current = true
            setZ1Collapsed((value) => !value)
          }}
        />
        <Z3Studio
          stage={stage}
          chartPx={chartPx}
          chartCollapsed={chartCollapsed}
          insightCollapsed={insightCollapsed}
          chartMin={bounds.min}
          chartMax={bounds.max}
          onChartPx={setChartPx}
          chartLocked={insightCollapsed}
          insightLocked={!chartShown || chartCollapsed}
          onChartToggle={() => {
            if (!chartCollapsed && insightCollapsed) return
            setChartCollapsed((value) => !value)
          }}
          onInsightToggle={() => {
            if (!insightCollapsed && (!chartShown || chartCollapsed)) return
            setInsightCollapsed((value) => !value)
            setMaximized(false)
          }}
          onOpenSources={() => setSourcesOpen(true)}
          maximized={maximized}
          onToggleMaximize={() => {
            setInsightCollapsed(false)
            setMaximized((value) => !value)
          }}
          maximizeRef={maximizeRef}
          chartRef={chartRef}
          chartSplitRef={chartSplitRef}
          insightHead={insightHead}
          insightBody={insightBody}
        />
        <Splitter
          orientation="vertical"
          className="od-split-z4"
          label={t('resizeAssistant')}
          value={panes.z4}
          min={320}
          max={panes.z4Max}
          collapsed={z4Collapsed}
          invert
          controls={z4Id}
          splitRef={z4SplitRef}
          onChange={(next) => {
            setZ4Collapsed(false)
            setZ4Pref(next)
          }}
          onToggle={() => {
            z4FocusPending.current = true
            setZ4Collapsed((value) => !value)
          }}
        />
        <Z4Chat
          paneRef={z4Ref}
          paneId={z4Id}
          collapsed={z4Collapsed}
          suspended={cover || tab !== 'workspace' || z4Collapsed}
          stage={stage}
          trackB={trackB}
          onRestore={restoreZ4}
          onHide={hideZ4}
          hideRef={z4HideRef}
        />
      </div>
      <div id={marketPanelId} role="tabpanel" aria-labelledby={marketTabId} hidden={tab !== 'market'} className="od-market">
        <p>{t('marketSoon')}</p>
        <SampleTag />
      </div>
      <DialogShell open={returnTarget !== null} title={t('returnTitle')} description={t('returnBody')} onDismiss={() => setReturnTarget(null)}>
        {({ dismiss, restoreFocus }) => (
          <div className="od-dialog-actions">
            <button type="button" className="od-ghost" onClick={dismiss}>
              {t('gateCancel')}
            </button>
            <button
              type="button"
              className="od-primary"
              onClick={() => {
                confirmReturn()
                restoreFocus()
              }}
            >
              {t('returnConfirm')}
            </button>
          </div>
        )}
      </DialogShell>
      <DialogShell open={gateTarget !== null} title={t('gateTitle')} description={t('gateBody')} onDismiss={() => setGateTarget(null)}>
        {({ dismiss, restoreFocus }) => (
          <div className="od-dialog-actions">
            <button type="button" className="od-ghost" onClick={dismiss}>
              {t('gateCancel')}
            </button>
            <button
              type="button"
              className="od-primary"
              onClick={() => {
                confirmGate()
                restoreFocus()
              }}
            >
              {t('gateConfirm')}
            </button>
          </div>
        )}
      </DialogShell>
      <DataSourcesDialog open={sourcesOpen} onDismiss={() => setSourcesOpen(false)} />
      {overlay}
    </div>
  )
}
