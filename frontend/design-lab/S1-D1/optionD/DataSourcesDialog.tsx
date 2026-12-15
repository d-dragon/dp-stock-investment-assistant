import { useEffect, useId, useRef, useState, type ChangeEvent, type DragEvent, type FormEvent, type KeyboardEvent } from 'react'
import { fmt } from '../../../src/platform/format/format'
import { symbol } from '../shared'
import { DialogShell } from './dialog'
import {
  MAP_FIELDS,
  MAPPING_ROWS,
  SEED_QUEUE,
  fieldLabel,
  sourceLabel,
  statusLabel,
  type FetchKind,
  type MapField,
  type QueueItem,
  type QueueSource,
  type QueueStatus,
} from './model'
import { t, type EnKey } from './strings.en'

type Method = 'upload' | 'paste' | 'connect' | 'ask'

const METHODS: readonly { id: Method; label: EnKey }[] = [
  { id: 'upload', label: 'methodUpload' },
  { id: 'paste', label: 'methodPaste' },
  { id: 'connect', label: 'methodConnect' },
  { id: 'ask', label: 'methodAsk' },
]

/** A required field that the sample mapping leaves without a source column, to show the validation message. */
const UNMAPPED_REQUIRED: MapField = 'symbol'

export function DataSourcesDialog({ open, onDismiss }: { open: boolean; onDismiss: () => void }) {
  const baseId = useId()
  const pasteId = useId()
  const urlId = useId()
  const symbolId = useId()
  const typeId = useId()
  const errorId = useId()
  const nextId = useRef(SEED_QUEUE.length)
  const tabRefs = useRef<Partial<Record<Method, HTMLButtonElement | null>>>({})
  const [method, setMethod] = useState<Method>('upload')
  const [items, setItems] = useState<QueueItem[]>(() => [...SEED_QUEUE])
  const [selected, setSelected] = useState<string | null>(null)
  const [paste, setPaste] = useState('')
  const [url, setUrl] = useState('')
  const [askSymbol, setAskSymbol] = useState(symbol)
  const [askKind, setAskKind] = useState<FetchKind>('prices')
  const [fields, setFields] = useState<Record<string, MapField>>(() =>
    Object.fromEntries(MAPPING_ROWS.map((row) => [row.id, row.field])),
  )
  const [triedApply, setTriedApply] = useState(false)

  function add(source: QueueSource, itemSymbol: string, rows: number) {
    nextId.current += 1
    const id = 'q' + nextId.current
    setItems((current) => [{ id, status: 'queued', source, symbol: itemSymbol.trim() || symbol, rows }, ...current])
  }

  function setStatus(id: string, status: QueueStatus) {
    setItems((current) => current.map((item) => (item.id === id ? { ...item, status } : item)))
  }

  function onFile(event: ChangeEvent<HTMLInputElement>) {
    const files = event.target.files
    if (files === null || files.length === 0) return
    add('user', symbol, 48)
    event.target.value = ''
  }

  function onDrop(event: DragEvent<HTMLLabelElement>) {
    event.preventDefault()
    add('user', symbol, 48)
  }

  function onPaste(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (paste.trim().length === 0) return
    add('user', symbol, 12)
    setPaste('')
  }

  function onConnect(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (url.trim().length === 0) return
    add('user', symbol, 100)
    setUrl('')
  }

  function onAsk(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (askSymbol.trim().length === 0) return
    add('agent', askSymbol, 24)
  }

  function onTabKey(event: KeyboardEvent<HTMLDivElement>) {
    const index = METHODS.findIndex((item) => item.id === method)
    let next = index
    if (event.key === 'ArrowRight') next = (index + 1) % METHODS.length
    else if (event.key === 'ArrowLeft') next = (index - 1 + METHODS.length) % METHODS.length
    else if (event.key === 'Home') next = 0
    else if (event.key === 'End') next = METHODS.length - 1
    else return
    event.preventDefault()
    const target = METHODS[next]
    if (target === undefined) return
    setMethod(target.id)
    tabRefs.current[target.id]?.focus()
  }

  useEffect(() => {
    if (!open) {
      setSelected(null)
      setTriedApply(false)
    }
  }, [open])

  const mappingOpen = items.some((item) => item.id === selected && item.status === 'mapping')
  const requiredMapped = Object.values(fields).includes(UNMAPPED_REQUIRED)
  const showError = mappingOpen && !requiredMapped

  function applyMapping() {
    if (!requiredMapped) {
      setTriedApply(true)
      return
    }
    if (selected !== null) setStatus(selected, 'ready')
    setSelected(null)
    setTriedApply(false)
  }

  const panelId = baseId + '-panel'

  return (
    <DialogShell open={open} sheet title={t('dataSources')} onDismiss={onDismiss}>
      {() => (
        <div className="od-sources">
          <h3 className="od-section">{t('addData')}</h3>
          <div role="tablist" aria-label={t('methodGroup')} className="od-seg" onKeyDown={onTabKey}>
            {METHODS.map((item) => (
              <button
                key={item.id}
                ref={(node) => {
                  tabRefs.current[item.id] = node
                }}
                type="button"
                role="tab"
                id={baseId + '-tab-' + item.id}
                aria-selected={method === item.id}
                aria-controls={panelId}
                tabIndex={method === item.id ? 0 : -1}
                onClick={() => setMethod(item.id)}
              >
                {t(item.label)}
              </button>
            ))}
          </div>
          <div
            role="tabpanel"
            id={panelId}
            aria-labelledby={baseId + '-tab-' + method}
            className="od-method-panel"
          >
            {method === 'upload' ? (
              <section className="od-source-block">
                <h4>{t('uploadTitle')}</h4>
                <label className="od-drop" onDragOver={(event) => event.preventDefault()} onDrop={onDrop}>
                  <span>{t('uploadDrop')}</span>
                  <input
                    type="file"
                    accept=".csv,.xlsx,text/csv,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
                    onChange={onFile}
                  />
                </label>
              </section>
            ) : null}
            {method === 'paste' ? (
              <form className="od-source-block" onSubmit={onPaste}>
                <label htmlFor={pasteId}>{t('pasteTitle')}</label>
                <textarea id={pasteId} rows={3} value={paste} placeholder={t('pastePlaceholder')} onChange={(event) => setPaste(event.target.value)} />
                <button type="submit" className="od-primary" disabled={paste.trim().length === 0}>
                  {t('pasteAction')}
                </button>
              </form>
            ) : null}
            {method === 'connect' ? (
              <form className="od-source-block" onSubmit={onConnect}>
                <label htmlFor={urlId}>{t('connectTitle')}</label>
                <input id={urlId} type="url" value={url} placeholder={t('connectPlaceholder')} autoComplete="off" onChange={(event) => setUrl(event.target.value)} />
                <button type="submit" className="od-primary" disabled={url.trim().length === 0}>
                  {t('connectAction')}
                </button>
              </form>
            ) : null}
            {method === 'ask' ? (
              <form className="od-source-block" onSubmit={onAsk}>
                <h4>{t('askTitle')}</h4>
                <label htmlFor={symbolId}>{t('askSymbol')}</label>
                <input id={symbolId} value={askSymbol} autoComplete="off" onChange={(event) => setAskSymbol(event.target.value)} />
                <label htmlFor={typeId}>{t('askType')}</label>
                <select id={typeId} value={askKind} onChange={(event) => setAskKind(event.target.value as FetchKind)}>
                  <option value="prices">{t('typePrices')}</option>
                  <option value="financials">{t('typeFinancials')}</option>
                  <option value="foreign">{t('typeForeign')}</option>
                  <option value="news">{t('typeNews')}</option>
                </select>
                <button type="submit" className="od-primary" disabled={askSymbol.trim().length === 0}>
                  {t('askAction')}
                </button>
              </form>
            ) : null}
          </div>
          <section className="od-source-block od-queue">
            <h4>{t('queueTitle')}</h4>
            <table className="od-table">
              <thead>
                <tr>
                  <th scope="col">{t('colStatus')}</th>
                  <th scope="col">{t('colSource')}</th>
                  <th scope="col">{t('colSymbol')}</th>
                  <th scope="col">{t('colRows')}</th>
                </tr>
              </thead>
              <tbody>
                {items.map((item) => (
                  <tr key={item.id}>
                    <td>
                      <span className="od-status-cell">
                        <span className={'od-status od-status-' + item.status}>
                          {item.status === 'parsing' ? <span className="od-spinner" aria-hidden="true" /> : null}
                          {statusLabel(item.status)}
                        </span>
                        {item.status === 'mapping' ? (
                          <button
                            type="button"
                            className="od-link"
                            aria-expanded={selected === item.id}
                            onClick={() => {
                              setTriedApply(false)
                              setSelected((current) => (current === item.id ? null : item.id))
                            }}
                          >
                            {t('mapColumns')}
                          </button>
                        ) : null}
                        {item.status === 'failed' ? (
                          <button type="button" className="od-link" onClick={() => setStatus(item.id, 'queued')}>
                            {t('retry')}
                          </button>
                        ) : null}
                      </span>
                    </td>
                    <td>{sourceLabel(item.source)}</td>
                    <td className="od-num">{item.symbol}</td>
                    <td className="od-num">{fmt.volume(item.rows)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            {mappingOpen ? (
              <div className="od-mapping">
                <table className="od-table">
                  <caption>{t('mappingTitle')}</caption>
                  <thead>
                    <tr>
                      <th scope="col">{t('mapSource')}</th>
                      <th scope="col">{t('mapSample')}</th>
                      <th scope="col">{t('mapTarget')}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {MAPPING_ROWS.map((row) => {
                      const selectId = row.id + '-field'
                      return (
                        <tr key={row.id}>
                          <td>{row.source}</td>
                          <td className="od-num">{row.sample}</td>
                          <td>
                            <label className="od-sr" htmlFor={selectId}>
                              {t('mapTargetFor', { column: row.source })}
                            </label>
                            <select
                              id={selectId}
                              value={fields[row.id] ?? row.field}
                              aria-invalid={showError && triedApply ? 'true' : undefined}
                              aria-describedby={showError ? errorId : undefined}
                              onChange={(event) =>
                                setFields((current) => ({ ...current, [row.id]: event.target.value as MapField }))
                              }
                            >
                              {MAP_FIELDS.map((field) => (
                                <option key={field} value={field}>
                                  {fieldLabel(field)}
                                </option>
                              ))}
                            </select>
                          </td>
                        </tr>
                      )
                    })}
                  </tbody>
                </table>
                {showError ? (
                  <p id={errorId} role="alert" className="od-field-error">
                    {t('mappingUnmapped', { field: fieldLabel(UNMAPPED_REQUIRED) })}
                  </p>
                ) : null}
                <div className="od-dialog-actions od-mapping-actions">
                  <button
                    type="button"
                    className="od-ghost"
                    onClick={() => {
                      setSelected(null)
                      setTriedApply(false)
                    }}
                  >
                    {t('mappingCancel')}
                  </button>
                  <button type="button" className="od-primary" onClick={applyMapping}>
                    {t('mappingApply')}
                  </button>
                </div>
              </div>
            ) : null}
          </section>
        </div>
      )}
    </DialogShell>
  )
}
