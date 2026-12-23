import { useId, useRef, useState, type DragEvent } from 'react'
import { DialogShell } from '../S1-D1/optionD/dialog'
import { EvidenceGrid } from '../S1-D1/optionD/EvidenceGrid'
import { CheckIcon, DocIcon } from '../S1-D1/optionD/icons'
import { OptionDLayout } from '../S1-D1/optionD/OptionD'
import './w2.css'

export type W2State = 'W2c' | 'W2d' | 'W2e' | 'W2f' | 'W2g' | 'Processing' | 'NeedsAttention' | 'Rejected' | 'Unresolved' | 'Degraded'

const rows = [
  ['vietstock-vcb-export.xlsx', 'Vietstock', '22 Dec 09:30', '09:42', 'Pre-defined'],
  ['HOSE daily VCB prices.csv', 'HOSE', '22 Dec 09:30', '09:30', 'Pre-defined'],
  ['VCB foreign flow Q3.xlsx', 'Vietstock', '22 Dec 09:30', '09:30', 'Pre-defined'],
  ['VCB proprietary trading.csv', 'HOSE', '22 Dec 09:30', '09:31', 'Pre-defined'],
  ['VCB quarterly report Q3-2025.json', 'VCB IR', '22 Dec 09:30', '09:41', 'User-approved'],
  ['VCB price history (EODHD).csv', 'EODHD', '22 Dec 09:30', '09:33', 'Pre-defined'],
  ['VCB foreign flow (Q3).csv', 'EODHD', '22 Dec 09:30', '09:30', 'Pre-defined'],
  ['HOSE market snapshot.csv', 'CafeF', '22 Dec 09:30', '09:30', 'Pre-defined'],
  ['VCB price by treprof.csv', 'CafeF', '22 Dec 09:30', '09:31', 'User-approved'],
] as const
const suggestions = [
  ['VCB', 'Vietcombank', 'HOSE'],
  ['VCG', 'Vinaconex', 'HOSE'],
  ['VNINDEX', 'Index', ''],
] as const
type Method = 'manual' | 'file' | 'link'

type UploadedFile = { name: string; sizeLabel: string }
const defaultFile: UploadedFile = { name: 'vietstock-vcb-export.xlsx', sizeLabel: '1.2 MB' }
function formatSize(bytes: number) {
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
}
function FileCard({ file = defaultFile, onReplace, onRemove }: {
  file?: UploadedFile; onReplace?: () => void; onRemove?: () => void
}) {
  return (
    <div className="w2-file-card">
      <span className="w2-file-badge" aria-hidden="true">▦</span>
      <span className="w2-file-meta">
        <b>{file.name}</b>
        <span>{file.sizeLabel} · Uploaded just now</span>
      </span>
      <button type="button" className="od-icon-btn" aria-label="Replace file" onClick={onReplace}>⛓</button>
      <button type="button" className="od-icon-btn" aria-label="Remove file" onClick={onRemove}>🗑</button>
    </div>
  )
}

function DeclaredSource({ id, value, className }: { id: string; value?: string; className?: string }) {
  return (
    <div className={className ? `od-source-block ${className}` : 'od-source-block'}>
      <label htmlFor={id}>Declared source</label>
      <input id={id} key={value} defaultValue={value ?? 'vietstock-vcb-export.xlsx — User upload'} />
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
  const [uploadedFile, setUploadedFile] = useState<UploadedFile | null>(defaultFile)
  const [dragging, setDragging] = useState(false)
  const [linkUrl, setLinkUrl] = useState('')
  const fileInputRef = useRef<HTMLInputElement>(null)
  const acceptFile = (file: File | undefined) => {
    if (file) setUploadedFile({ name: file.name, sizeLabel: formatSize(file.size) })
  }
  const onDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault(); setDragging(false); acceptFile(e.dataTransfer.files[0])
  }
  const linkHost = (() => { try { return linkUrl ? new URL(linkUrl).host : '' } catch { return '' } })()
  const declaredValue = method === 'link'
    ? `${linkHost || 'Link'} — User link`
    : method === 'manual' ? 'Manual entry — User input'
    : `${uploadedFile?.name ?? 'No file selected'} — User upload`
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
          <DocIcon /> Evidence {state !== 'W2d' && <span className="w2-count">{rows.length}</span>}
        </button>
        <button type="button" role="tab" id={`${baseId}-tab-insights`} aria-selected={insights}
          aria-controls={`${baseId}-panel`} onClick={() => setTab('insights')}>
          <DocIcon /> Insights
        </button>
      </div>
      <button type="button" className="od-ghost w2-add" onClick={() => setDialogOpen(true)}>+ Add evidence</button>
    </>
  )

  const corner: Partial<Record<W2State, [string, string]>> = {
    Processing: ['Processing', 'Validating the one-shot submission. No evidence is stored yet.'],
    NeedsAttention: ['Needs attention', 'Readable submission is missing required fields. Nothing was stored; start a new submission to correct it.'],
    Rejected: ['Rejected', 'Source or format was not accepted. Nothing was stored.'],
    Unresolved: ['Symbol not resolved', 'No matching Vietnam-listed symbol. Nothing was attached.'],
    Degraded: ['Market data unavailable', 'Provider or quota unavailable — distinct from symbol not found. No stale numbers shown.'],
  }
  const evidenceBody = state === 'W2c' || corner[state] ? (
    <div className="w2-empty">
      <p className="od-empty"><b>{corner[state]?.[0] ?? 'Find a symbol to begin'}</b></p>
      <p className="w2-hint">{corner[state]?.[1] ?? 'Use the Z2 symbol picker above. Coverage: initial Vietnam-listed subset.'}</p>
    </div>
  ) : state === 'W2d' ? (
    <div className="w2-empty">
      <p className="od-empty"><b>No evidence yet</b></p>
      <p className="w2-hint">Add evidence to support this insight.</p>
    </div>
  ) : (
    <table className="od-table w2-evidence">
      <thead><tr><th scope="col">Evidence</th><th scope="col">Source</th><th scope="col">Observed</th><th scope="col">Added</th><th scope="col">Posture</th><th scope="col">Confidence</th><th scope="col"><span className="od-sr">Stored</span>✓</th></tr></thead>
      <tbody>
        {rows.map(([name, source, observed, added, posture]) => (
          <tr key={name}>
            <td><DocIcon /> {name}</td><td>{source}</td><td className="od-num">{observed}</td><td className="od-num">{added}</td><td>{posture}</td><td>Valid · machine-readable</td>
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
              <div className={dragging ? 'w2-drop w2-drop-dragging' : 'w2-drop'}
                onDragOver={(e) => { e.preventDefault(); setDragging(true) }}
                onDragLeave={() => setDragging(false)} onDrop={onDrop}>
                <div className="w2-drop-copy">
                  <p><b>JSON, CSV or XLSX - one file per submission</b></p>
                  <p className="w2-hint">Only one file is accepted per submission. The file will be stored as provided.</p>
                  <p className="w2-hint">{dragging ? 'Drop the file to upload it.' : 'Drag and drop a file here, or'}</p>
                  <button type="button" className="od-ghost w2-upload" onClick={() => fileInputRef.current?.click()}>
                    ⬆ Upload
                  </button>
                  <input ref={fileInputRef} className="od-sr" type="file" aria-label="Upload evidence file"
                    accept=".json,.csv,.xlsx,application/json,text/csv,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
                    onChange={(e) => { acceptFile(e.target.files?.[0]); e.target.value = '' }} />
                </div>
                {uploadedFile
                  ? <FileCard file={uploadedFile} onReplace={() => fileInputRef.current?.click()}
                      onRemove={() => setUploadedFile(null)} />
                  : <p className="w2-hint w2-no-file">No file selected yet.</p>}
              </div>
            )}
            {method === 'manual' && (
              <div className="od-source-block">
                <label htmlFor={`${baseId}-manual`}>Manual entry</label>
                <textarea id={`${baseId}-manual`} rows={4} placeholder="Structured values for VCB · HOSE" />
              </div>
            )}
            {method === 'link' && (
              <div className="od-source-block w2-link-block">
                <label htmlFor={`${baseId}-link`}>Link + metadata</label>
                <input id={`${baseId}-link`} type="url" placeholder="https://…" value={linkUrl}
                  onChange={(e) => setLinkUrl(e.target.value)} />
                <span className="w2-hint">Validated link with structured metadata. The page is not fetched.</span>
              </div>
            )}
          </div>
          <DeclaredSource id={`${baseId}-declared`} value={declaredValue} />
          <div className="w2-warn" role="note">
            <p><b>⚠ One-shot submission — cannot be edited, no resubmit or retry in this flow</b></p>
            <p>Once you submit, this submission becomes locked evidence for VCB · HOSE and cannot be changed, replaced, or resubmitted.</p>
          </div>
          <div className="w2-dialog-foot">
            <span className="w2-hint">Draft autosaved · Source: {method === 'link' ? 'User link' : method === 'manual' ? 'Manual entry' : 'Local file'}</span>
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
          <DeclaredSource id={`${baseId}-declared-f`} className="w2-declared-left" />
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
              <button type="button" className="od-ghost" onClick={dismiss}>Reject</button>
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
