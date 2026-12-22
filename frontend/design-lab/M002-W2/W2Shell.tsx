import { useId, useState } from 'react'
import { DialogShell } from '../S1-D1/optionD/dialog'
import { EvidenceGrid } from '../S1-D1/optionD/EvidenceGrid'
import { CheckIcon, DocIcon } from '../S1-D1/optionD/icons'
import { OptionDLayout } from '../S1-D1/optionD/OptionD'
import './w2.css'

export type W2State = 'W2c' | 'W2d' | 'W2e' | 'W2f' | 'W2g'

const rows = [
  ['vietstock-vcb-export.xlsx', 'Vietstock', '09:42'],
  ['HOSE daily VCB prices.csv', 'HOSE', '09:30'],
  ['VCB foreign flow Q3.pdf', 'Vietstock', '09:30'],
  ['VCB proprietary trading.csv', 'HOSE', '09:31'],
  ['VCB quarterly report Q3-2025.pdf', 'VCB IR', '09:41'],
  ['VCB price history (EODHD).csv', 'EODHD', '09:33'],
  ['VCB foreign flow (Q3).pdf', 'EODHD', '09:30'],
  ['HOSE market snapshot.csv', 'CafeF', '09:30'],
  ['VCB price by treprof.csv', 'CafeF', '09:31'],
] as const
const suggestions = [
  ['VCB', 'Vietcombank', 'HOSE'],
  ['VCG', 'Vinaconex', 'HOSE'],
  ['VNINDEX', 'Index', ''],
] as const
type Method = 'manual' | 'file' | 'link'

function FileCard() {
  return (
    <div className="w2-file-card">
      <span className="w2-file-badge" aria-hidden="true">▦</span>
      <span className="w2-file-meta">
        <b>vietstock-vcb-export.xlsx</b>
        <span>1.2 MB · Uploaded just now</span>
      </span>
      <button type="button" className="od-icon-btn" aria-label="Replace file">⛓</button>
      <button type="button" className="od-icon-btn" aria-label="Remove file">🗑</button>
    </div>
  )
}

function DeclaredSource({ id }: { id: string }) {
  return (
    <div className="od-source-block">
      <label htmlFor={id}>Declared source</label>
      <input id={id} defaultValue="vietstock-vcb-export.xlsx — User upload" />
      <span className="w2-hint">Shown in Evidence as the source for this submission.</span>
    </div>
  )
}

export function W2Shell({ state }: { state: W2State }) {
  const baseId = useId()
  const [pickerOpen, setPickerOpen] = useState(state === 'W2c')
  const [query, setQuery] = useState(state === 'W2c' ? 'VC' : 'VCB · Vietcombank')
  const [dialogOpen, setDialogOpen] = useState(state === 'W2e' || state === 'W2f')
  const [method, setMethod] = useState<Method>('file')
  const [tab, setTab] = useState<'evidence' | 'insights'>(state === 'W2g' ? 'insights' : 'evidence')
  const insights = tab === 'insights'

  const symbolPicker = (
    <span className="w2-picker">
      <input aria-label="Symbol picker" role="combobox" aria-expanded={pickerOpen} aria-controls={`${baseId}-suggest`}
        value={query} onFocus={() => setPickerOpen(true)}
        onChange={(e) => { setQuery(e.target.value); setPickerOpen(true) }} />
      {pickerOpen && (
        <span className="w2-suggest" id={`${baseId}-suggest`} role="listbox" aria-label="Symbol suggestions">
          {suggestions.map(([ticker, name, exchange], i) => (
            <button key={ticker} type="button" role="option" aria-selected={i === 0}
              className={i === 0 ? 'od-menu-item w2-suggest-on' : 'od-menu-item'}
              onClick={() => { setQuery(`${ticker} · ${name}`); setPickerOpen(false) }}>
              <b className="od-num">{ticker}</b><span>{name}</span><span className="w2-suggest-x">{exchange}</span>
            </button>
          ))}
        </span>
      )}
    </span>
  )

  const insightHead = (
    <>
      <div role="tablist" aria-label="Evidence and insights" className="w2-tabs">
        <button type="button" role="tab" id={`${baseId}-tab-evidence`} aria-selected={!insights}
          aria-controls={`${baseId}-panel`} onClick={() => setTab('evidence')}>
          <DocIcon /> Evidence {state !== 'W2d' && <span className="w2-count">14</span>}
        </button>
        <button type="button" role="tab" id={`${baseId}-tab-insights`} aria-selected={insights}
          aria-controls={`${baseId}-panel`} onClick={() => setTab('insights')}>
          <DocIcon /> Insights
        </button>
      </div>
      {state !== 'W2d' && <span className="w2-head-meta">· Evidence · 14 items · 0 need attention</span>}
      <button type="button" className="od-ghost w2-add" onClick={() => setDialogOpen(true)}>+ Add evidence</button>
    </>
  )

  const evidenceBody = state === 'W2d' ? (
    <div className="w2-empty">
      <p className="od-empty"><b>No evidence yet</b></p>
      <p className="w2-hint">Add evidence to support this insight.</p>
    </div>
  ) : (
    <table className="od-table w2-evidence">
      <thead><tr><th scope="col">Evidence</th><th scope="col">Source</th><th scope="col">Added</th><th scope="col"><span className="od-sr">Stored</span>✓</th></tr></thead>
      <tbody>
        {rows.map(([name, source, added]) => (
          <tr key={name}>
            <td><DocIcon /> {name}</td><td>{source}</td><td className="od-num">{added}</td>
            <td><span className="w2-check" role="img" aria-label="stored"><CheckIcon /></span></td>
          </tr>
        ))}
      </tbody>
    </table>
  )

  const insightsBody = (
    <>
      <div className="w2-kpi-cards">
        {[
          ['Price', '24.10 +2.77% (+0.65)', 'Close · 22 Dec 2026', 'Source: Market data HOSE feed · Observed 22 Dec 2026 09:30 · EODHD'],
          ['Liquidity', '18.6M +34% vs 20-session avg', 'Shares traded · 22 Dec', 'Source: Market data HOSE feed · Observed 22 Dec 2026 09:30'],
          ['Foreign flow', '+48.2B VND', 'Net buy · 30 sessions', 'Source: Derived Computation · Observed 22 Dec 2026 09:31'],
          ['Room ngoại còn lại', '45.28%', 'Foreign ownership limit', 'Source: Market data HOSE feed · Observed 22 Dec 2026 09:31'],
        ].map(([label, value, sub, prov]) => (
          <article key={label} className="w2-kpi-card">
            <span className="od-section">{label}</span>
            <strong className="od-num">{value}</strong>
            <span className="w2-hint">{sub}</span>
            <footer className="w2-hint">{prov}</footer>
          </article>
        ))}
      </div>
      <p className="od-lead">Tóm tắt · từ bằng chứng đã lưu: giá đóng cửa trên giá tham chiếu, thanh khoản cải thiện, khối ngoại mua ròng nhẹ. Nguồn: Báo cáo Q3 · Công bố HOSE · Dữ liệu HOSE.</p>
      <EvidenceGrid />
    </>
  )

  const insightBody = (
    <div role="tabpanel" id={`${baseId}-panel`} aria-labelledby={insights ? `${baseId}-tab-insights` : `${baseId}-tab-evidence`}>
      {insights ? insightsBody : evidenceBody}
    </div>
  )

  const addDialog = (
    <DialogShell open={dialogOpen} className="w2-dialog" title="Add evidence · VCB · HOSE"
      description="Attach data to the current Insight. It will be versioned and linked to this analysis."
      onDismiss={() => setDialogOpen(false)}>
      {({ dismiss }) => (
        <div className="od-sources">
          <div role="tablist" aria-label="Evidence method" className="od-seg w2-seg">
            {([['manual', '✎ Manual'], ['file', '⬆ File'], ['link', '⛓ Link']] as const).map(([id, label]) => (
              <button key={id} type="button" role="tab" id={`${baseId}-method-${id}`} aria-selected={method === id}
                aria-controls={`${baseId}-method-panel`} onClick={() => setMethod(id)}>{label}</button>
            ))}
          </div>
          <div role="tabpanel" id={`${baseId}-method-panel`} aria-labelledby={`${baseId}-method-${method}`} className="od-method-panel">
            {method === 'file' && (
              <div className="w2-drop">
                <div>
                  <p><b>JSON, CSV or XLSX - one file per submission</b></p>
                  <p className="w2-hint">Only one file is accepted per submission. The file will be stored as provided.</p>
                </div>
                <FileCard />
              </div>
            )}
            {method === 'manual' && (
              <div className="od-source-block">
                <label htmlFor={`${baseId}-manual`}>Manual entry</label>
                <textarea id={`${baseId}-manual`} rows={4} placeholder="Structured values for VCB · HOSE" />
              </div>
            )}
            {method === 'link' && (
              <div className="od-source-block">
                <label htmlFor={`${baseId}-link`}>Link + metadata</label>
                <input id={`${baseId}-link`} type="url" placeholder="https://…" />
                <span className="w2-hint">Validated link with structured metadata. The page is not fetched.</span>
              </div>
            )}
          </div>
          <DeclaredSource id={`${baseId}-declared`} />
          <div className="w2-warn" role="note">
            <p><b>⚠ One-shot submission — cannot be edited, no resubmit or retry in this flow</b></p>
            <p>Once you submit, this file becomes locked evidence for VCB · HOSE and cannot be changed, replaced, or resubmitted.</p>
          </div>
          <div className="w2-dialog-foot">
            <span className="w2-hint">Draft autosaved · Source: Local file</span>
            <span className="od-dialog-actions">
              <button type="button" className="od-ghost" onClick={dismiss}>Back</button>
              <button type="button" className="od-primary w2-primary" onClick={dismiss}>Submit evidence →</button>
            </span>
          </div>
        </div>
      )}
    </DialogShell>
  )

  const approveDialog = (
    <DialogShell open={dialogOpen} className="w2-dialog" title="Approve source · VCB · HOSE"
      description="Review this source before it can be used as evidence for this analysis."
      onDismiss={() => setDialogOpen(false)}>
      {({ dismiss }) => (
        <div className="od-sources">
          <FileCard />
          <DeclaredSource id={`${baseId}-declared-f`} />
          <ul className="w2-approve-points">
            <li><b>⚠ Outside approved list</b><span>This user-uploaded source is not on the approved source list for VCB · HOSE.</span></li>
            <li><b>▦ This submission only</b><span>Approval applies only to this one file for the current Insight. It does not add this source to the approved list.</span></li>
            <li><b>⌛ Validation has not run yet</b><span>Content, structure and format checks have not been performed on this file.</span></li>
          </ul>
          <div className="w2-warn" role="note">
            <p><b>⚠ One-time approval — limited to this submission</b></p>
            <p>Approving will allow this file to be used as evidence for VCB · HOSE in this analysis only. Validation will still run after approval.</p>
          </div>
          <div className="w2-dialog-foot">
            <span className="w2-hint">Draft autosaved · Source: Local file</span>
            <span className="od-dialog-actions">
              <button type="button" className="od-ghost" onClick={dismiss}>Back</button>
              <button type="button" className="od-primary w2-primary" onClick={dismiss}>Approve source →</button>
            </span>
          </div>
        </div>
      )}
    </DialogShell>
  )

  return (
    <OptionDLayout
      symbolPicker={symbolPicker}
      insightHead={insightHead}
      insightBody={insightBody}
      overlay={state === 'W2f' ? approveDialog : addDialog}
    />
  )
}
