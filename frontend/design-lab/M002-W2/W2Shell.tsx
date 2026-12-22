import { useId, useRef, useState } from 'react'
import '../S1-D1/optionD/optionD.css'
import './w2.css'
import { DialogShell } from '../S1-D1/optionD/dialog'
import { DockChart } from '../S1-D1/optionD/DockChart'
import { EvidenceGrid } from '../S1-D1/optionD/EvidenceGrid'
import { BellIcon, SearchIcon } from '../S1-D1/optionD/icons'
import { Z1Rail } from '../S1-D1/optionD/Z1Rail'
import { Z4Chat } from '../S1-D1/optionD/Z4Chat'

export type W2State = 'W2c' | 'W2d' | 'W2e' | 'W2f' | 'W2g'
const rows = [
  ['vietstock-vcb-export.xlsx', 'Vietstock', '09:42'],
  ['HOSE daily VCB prices.csv', 'HOSE', '09:30'],
  ['VCB foreign flow Q3.pdf', 'Vietstock', '09:30'],
] as const
const suggestions = [
  ['VCB', 'Vietcombank', 'HOSE'],
  ['VCG', 'Vinaconex', 'HOSE'],
  ['VNINDEX', 'Index', ''],
] as const

export function W2Shell({ state }: { state: W2State }) {
  const baseId = useId()
  const z1Ref = useRef<HTMLElement>(null)
  const z4Ref = useRef<HTMLElement>(null)
  const hideRef = useRef<HTMLButtonElement>(null)
  const [pickerOpen, setPickerOpen] = useState(state === 'W2c')
  const [query, setQuery] = useState(state === 'W2c' ? 'VC' : 'VCB · Vietcombank')
  const [dialogOpen, setDialogOpen] = useState(state === 'W2e' || state === 'W2f')
  const insights = state === 'W2g'
  return (
    <div className="od-root" data-accent="cool">
      <section aria-label="Top bar" className="od-z2">
        <span className="od-brand"><span className="od-logo">dp</span><span className="od-brand-name">Stock Assistant</span></span>
        <span className="od-meta w2-picker">
          <span className="od-meta-k">Symbol</span><span className="od-meta-sep" aria-hidden="true">|</span>
          <input aria-label="Symbol picker" role="combobox" aria-expanded={pickerOpen} aria-controls={`${baseId}-suggest`}
            value={query} onFocus={() => setPickerOpen(true)} onChange={(e) => { setQuery(e.target.value); setPickerOpen(true) }} />
          {pickerOpen && (
            <span className="w2-suggest" id={`${baseId}-suggest`} role="listbox" aria-label="Symbol suggestions">
              {suggestions.map(([ticker, name, exchange], i) => (
                <button key={ticker} type="button" role="option" aria-selected={i === 0} className="od-menu-item"
                  onClick={() => { setQuery(`${ticker} · ${name}`); setPickerOpen(false) }}>
                  <b className="od-num">{ticker}</b><span>{name}</span><span>{exchange}</span>
                </button>
              ))}
            </span>
          )}
        </span>
        <span className="od-meta od-meta-on"><span className="od-meta-k">Track</span><span className="od-meta-sep" aria-hidden="true">|</span><span className="od-track-mark" aria-hidden="true" /><span className="od-num od-meta-v">A</span><span className="od-meta-v">· Research Sandbox</span></span>
        <span className="od-meta"><span className="od-meta-k">Stage</span><span className="od-meta-sep" aria-hidden="true">|</span><span className="od-meta-v">Insights</span></span>
        <div role="tablist" aria-label="Studio">
          <button type="button" role="tab" aria-selected="true">Workspace</button>
          <button type="button" role="tab" aria-selected="false">Market Watch</button>
        </div>
        <div className="od-z2-right">
          <div className="od-search">
            <label htmlFor={`${baseId}-search`} className="od-sr">Search</label>
            <span className="od-search-icon"><SearchIcon /></span>
            <input id={`${baseId}-search`} type="search" placeholder="Search" autoComplete="off" />
            <span className="od-kbd" aria-hidden="true">⌘K</span>
          </div>
          <button type="button" className="od-icon-btn" aria-label="Notifications"><BellIcon /></button>
          <span className="od-avatar">PD</span>
        </div>
      </section>
      <div className="od-workspace" style={{ gridTemplateColumns: '260px 6px minmax(0,1fr) 6px 400px', gridTemplateRows: '300px 6px minmax(0,1fr)' }}>
        <Z1Rail railRef={z1Ref} collapsed={false} labelledBy={`${baseId}-z1`} stage="insights" trackB={false}
          onRestore={() => {}} onHide={() => {}} hideRef={hideRef} onRequestStage={() => {}} />
        <section aria-label="VCB chart" className="od-chart">
          <div className="od-chart-head"><span className="od-symbol">VCB</span><span className="od-meta-k">Vietcombank · HOSE</span>
            <span className="od-num od-price">24.10</span><span className="od-meta-k">Tham chiếu / Trần / Sàn: not available</span></div>
          <div className="od-chart-body"><DockChart mode="candle" range="3M" /></div>
        </section>
        <section aria-label="Evidence and insights" className="od-insight">
          <div className="od-insight-head">
            <div role="tablist" aria-label="Evidence and insights">
              <button type="button" role="tab" id={`${baseId}-tab-evidence`} aria-selected={!insights} aria-controls={`${baseId}-panel`}>Evidence</button>
              <button type="button" role="tab" id={`${baseId}-tab-insights`} aria-selected={insights} aria-controls={`${baseId}-panel`}>Insights</button>
            </div>
            <button type="button" className="od-ghost" onClick={() => setDialogOpen(true)}>+ Add evidence</button>
          </div>
          <div className="od-insight-scroll od-scrollable" role="tabpanel" id={`${baseId}-panel`}
            aria-labelledby={insights ? `${baseId}-tab-insights` : `${baseId}-tab-evidence`} tabIndex={0}>
            {state === 'W2d' && <p className="od-empty">No evidence yet for VCB · HOSE</p>}
            {(state === 'W2c' || state === 'W2e' || state === 'W2f') && (
              <table className="od-table w2-evidence"><tbody>
                {rows.map(([name, source, added]) => <tr key={name}><td>{name}</td><td>{source}</td><td>{added}</td><td aria-label="stored">✓</td></tr>)}
              </tbody></table>
            )}
            {insights && <>
              <ul className="od-kpis">
                <li><span className="od-section">Price</span><span className="od-num od-kpi-value">24.10 +2.77%</span></li>
                <li><span className="od-section">Foreign flow</span><span className="od-num od-kpi-value">+48.2B VND</span></li>
                <li><span className="od-section">Room ngoại còn lại</span><span className="od-num od-kpi-value">45.28%</span></li>
              </ul>
              <p className="od-lead">Khối ngoại mua ròng VCB trong phiên mẫu. Nguồn: bằng chứng đã lưu, quan sát 22/12/2026.</p>
              <EvidenceGrid />
            </>}
          </div>
        </section>
        <Z4Chat paneRef={z4Ref} paneId={`${baseId}-z4`} collapsed={false} suspended={false} stage="insights" trackB={false}
          onRestore={() => {}} onHide={() => {}} hideRef={hideRef} />
      </div>
      {state === 'W2e' && (
        <DialogShell open={dialogOpen} title="Add evidence · VCB · HOSE"
          description="Manual · File · Link + metadata. JSON, CSV or XLSX, one file per submission: vietstock-vcb-export.xlsx. Declared source: User upload. One-shot submission — cannot be edited, no resubmit or retry in this flow."
          onDismiss={() => setDialogOpen(false)}>
          {({ dismiss }) => <div className="od-dialog-actions"><button type="button" className="od-ghost" onClick={dismiss}>Back</button><button type="button" className="od-primary w2-primary" onClick={dismiss}>Submit evidence</button></div>}
        </DialogShell>
      )}
      {state === 'W2f' && (
        <DialogShell open={dialogOpen} title="Approve source · VCB · HOSE"
          description="Source outside approved list. This submission only. Validation has not run yet."
          onDismiss={() => setDialogOpen(false)}>
          {({ dismiss }) => <div className="od-dialog-actions"><button type="button" className="od-ghost" onClick={dismiss}>Reject</button><button type="button" className="od-primary w2-primary" onClick={dismiss}>Approve source</button></div>}
        </DialogShell>
      )}
    </div>
  )
}
