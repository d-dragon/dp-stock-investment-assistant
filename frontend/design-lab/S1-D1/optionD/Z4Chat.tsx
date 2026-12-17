import { Fragment, useEffect, useId, useRef, useState, type FormEvent, type KeyboardEvent as ReactKeyboardEvent, type RefObject } from 'react'
import { StatusBadge } from '../../../src/design-system/patterns/StatusBadge/StatusBadge'
import { symbol } from '../shared'
import { OriginBadge, SampleTag } from './chrome'
import { chatSeed } from './copy.vi'
import { ChatIcon, DocIcon, NewsIcon, PanelIcon, PriceIcon, SendIcon, SlidersIcon } from './icons'
import { stageName, type StageId } from './model'
import { t } from './strings.en'

type Origin = 'ai' | 'investor'
type PopoverName = 'tools' | 'context'

interface ChatMessage {
  id: string
  origin: Origin
  body: string
}

export function Z4Chat({
  paneRef,
  paneId,
  collapsed,
  suspended,
  stage,
  trackB,
  onRestore,
  onHide,
  hideRef,
}: {
  paneRef: RefObject<HTMLElement>
  paneId: string
  collapsed: boolean
  suspended: boolean
  stage: StageId
  trackB: boolean
  onRestore: () => void
  onHide: () => void
  hideRef: RefObject<HTMLButtonElement>
}) {
  const baseId = useId()
  const toolsId = `${baseId}-tools`
  const contextId = `${baseId}-context`
  const inputId = `${baseId}-input`
  const modelId = `${baseId}-model`
  const toolsRef = useRef<HTMLButtonElement>(null)
  const contextRef = useRef<HTMLButtonElement>(null)
  const popoverRef = useRef<HTMLDivElement>(null)
  const threadRef = useRef<HTMLDivElement>(null)
  const [popover, setPopover] = useState<PopoverName | null>(null)
  const [messages, setMessages] = useState<ChatMessage[]>(() => [...chatSeed])
  const [draft, setDraft] = useState('')
  const [model, setModel] = useState('default')
  const [answering, setAnswering] = useState(true)
  const nextId = useRef(chatSeed.length)
  const ask = t('askPlaceholder', { symbol })

  const tools = [
    { id: 'prices', label: t('toolPrices'), icon: <PriceIcon /> },
    { id: 'news', label: t('toolNews'), icon: <NewsIcon /> },
    { id: 'technicals', label: t('toolTechnicals'), icon: <SlidersIcon /> },
    { id: 'financials', label: t('toolFinancials'), icon: <DocIcon /> },
  ]

  useEffect(() => {
    if (suspended) setPopover(null)
  }, [suspended])

  useEffect(() => {
    const node = threadRef.current
    if (node === null) return
    node.scrollTop = node.scrollHeight
  }, [messages.length, collapsed])

  useEffect(() => {
    if (popover === null) return
    const button = popover === 'tools' ? toolsRef.current : contextRef.current

    function onKey(event: KeyboardEvent) {
      if (event.key !== 'Escape') return
      event.preventDefault()
      event.stopPropagation()
      setPopover(null)
      button?.focus()
    }

    function onPointerDown(event: PointerEvent) {
      const target = event.target
      if (!(target instanceof Node)) return
      if (popoverRef.current?.contains(target)) return
      if (toolsRef.current?.contains(target)) return
      if (contextRef.current?.contains(target)) return
      setPopover(null)
      button?.focus()
    }

    document.addEventListener('keydown', onKey)
    document.addEventListener('pointerdown', onPointerDown)
    return () => {
      document.removeEventListener('keydown', onKey)
      document.removeEventListener('pointerdown', onPointerDown)
    }
  }, [popover])

  function togglePopover(name: PopoverName) {
    setPopover((current) => (current === name ? null : name))
  }

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const body = draft.trim()
    if (body.length === 0) return
    nextId.current += 1
    const id = `m${nextId.current}`
    setMessages((current) => [...current, { id, origin: 'investor', body }])
    setDraft('')
  }

  const lastAi = messages.reduce((found, item, index) => (item.origin === 'ai' ? index : found), -1)

  if (collapsed) {
    return (
      <aside
        ref={paneRef}
        id={paneId}
        role="button"
        tabIndex={0}
        aria-expanded="false"
        aria-label={t('restoreAssistant')}
        title={t('restoreAssistant')}
        className="od-z4 od-z4-rail od-zone-collapsed"
        onClick={onRestore}
        onKeyDown={(event) => {
          if (event.target !== event.currentTarget) return
          if (event.key !== 'Enter' && event.key !== ' ') return
          event.preventDefault()
          onRestore()
        }}
      >
        <span className="od-rail-btn" aria-hidden="true">
          <ChatIcon />
        </span>
      </aside>
    )
  }

  return (
    <aside ref={paneRef} id={paneId} aria-label={t('assistantName')} className="od-z4">
      <header className="od-z4-head">
        <span className="od-z4-title">
          <h2 className="od-title">{t('companionTitle')}</h2>
          <SampleTag />
        </span>
        <button
          ref={hideRef}
          type="button"
          className="od-icon-btn"
          aria-label={t('hideAssistant')}
          aria-expanded="true"
          aria-controls={paneId}
          title={t('hideAssistant')}
          onClick={onHide}
        >
          <PanelIcon />
        </button>
      </header>
      <div className="od-model-row">
        <label htmlFor={modelId}>{t('modelLabel')}</label>
        <select id={modelId} value={model} onChange={(event) => setModel(event.target.value)}>
          <option value="default">{t('modelDefault')}</option>
        </select>
        <span className="od-meta-k od-model-flow">{t('flowDirect')}</span>
      </div>
      <div ref={threadRef} className="od-thread od-scrollable" tabIndex={0} aria-label={t('threadLabel')}>
        {messages.map((message, index) => (
          <Fragment key={message.id}>
            <div className={message.origin === 'investor' ? 'od-msg od-msg-investor' : 'od-msg'}>
              <div
                data-origin={message.origin}
                className={message.origin === 'investor' ? 'od-bubble od-bubble-investor' : 'od-bubble od-bubble-ai'}
              >
                {message.origin === 'ai' ? <OriginBadge origin="ai" /> : null}
                <p>{message.body}</p>
              </div>
            </div>
            {answering && index === lastAi ? (
              <div className="od-answering">
                <StatusBadge status="streaming" label={t('answering')} />
                <button type="button" className="od-ghost" onClick={() => setAnswering(false)}>
                  {t('stop')}
                </button>
              </div>
            ) : null}
          </Fragment>
        ))}
      </div>
      <form className="od-composer" onSubmit={onSubmit}>
        <div className="od-toolrow">
          <button
            ref={toolsRef}
            type="button"
            className="od-ghost"
            aria-haspopup="dialog"
            aria-expanded={popover === 'tools'}
            aria-controls={toolsId}
            onClick={() => togglePopover('tools')}
          >
            {t('tools')}
          </button>
          <button
            ref={contextRef}
            type="button"
            className="od-ghost"
            aria-haspopup="dialog"
            aria-expanded={popover === 'context'}
            aria-controls={contextId}
            onClick={() => togglePopover('context')}
          >
            {t('context')}
          </button>
          <div
            ref={popover === 'tools' ? popoverRef : undefined}
            id={toolsId}
            role="dialog"
            aria-label={t('toolsTitle')}
            hidden={popover !== 'tools'}
            className="od-popover"
          >
            <ul className="od-menu">
              {tools.map((tool) => (
                <li key={tool.id} className="od-menu-item">
                  {tool.icon}
                  <span>{tool.label}</span>
                </li>
              ))}
            </ul>
          </div>
          <div
            ref={popover === 'context' ? popoverRef : undefined}
            id={contextId}
            role="dialog"
            aria-label={t('contextTitle')}
            hidden={popover !== 'context'}
            className="od-popover"
          >
            <ul className="od-chips">
              <li className="od-chip">
                <span>{t('symbolLabel')}</span>
                <span className="od-num">{symbol}</span>
              </li>
              <li className="od-chip">
                <span>{t('trackLabel')}</span>
                <span className="od-num">{trackB ? t('trackBLetter') : t('trackALetter')}</span>
              </li>
              <li className="od-chip">
                <span>{t('stageLabel')}</span>
                <span>{stageName(stage)}</span>
              </li>
            </ul>
          </div>
        </div>
        <label htmlFor={inputId} className="od-sr">
          {ask}
        </label>
        <div className="od-composer-row">
          <textarea id={inputId} value={draft} rows={2} placeholder={ask} autoComplete="off" onChange={(event) => setDraft(event.target.value)} />
          <button type="submit" className="od-icon-btn od-primary" aria-label={t('send')} title={t('send')}>
            <SendIcon />
          </button>
        </div>
        <p className="od-meta-k">{t('companionNote')}</p>
      </form>
    </aside>
  )
}
