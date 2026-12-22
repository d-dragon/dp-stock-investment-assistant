import { useCallback, useEffect, useId, useRef, type MouseEvent as ReactMouseEvent, type ReactNode, type RefObject } from 'react'
import { CloseIcon } from './icons'
import { t } from './strings.en'

export interface DialogApi {
  dismiss: () => void
  restoreFocus: () => void
}

function focusable(node: HTMLElement): HTMLElement[] {
  return [...node.querySelectorAll<HTMLElement>(
    'button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled])',
  )].filter((el) => el.closest('[hidden]') === null)
}

function trapTab(event: KeyboardEvent, node: HTMLElement) {
  const items = focusable(node)
  if (items.length === 0) {
    event.preventDefault()
    node.focus()
    return
  }
  const first = items[0]
  const last = items[items.length - 1]
  if (first === undefined || last === undefined) return
  const active = document.activeElement
  const inside = active instanceof Node && node.contains(active)
  if (event.shiftKey && (!inside || active === first)) {
    event.preventDefault()
    last.focus()
    return
  }
  if (!event.shiftKey && (!inside || active === last)) {
    event.preventDefault()
    first.focus()
  }
}

function useDialog(open: boolean, onDismiss: () => void): DialogApi & { ref: RefObject<HTMLDivElement> } {
  const ref = useRef<HTMLDivElement>(null)
  const previous = useRef<HTMLElement | null>(null)
  const onDismissRef = useRef(onDismiss)
  onDismissRef.current = onDismiss

  const restoreFocus = useCallback(() => {
    previous.current?.focus()
  }, [])

  const dismiss = useCallback(() => {
    const target = previous.current
    onDismissRef.current()
    target?.focus()
  }, [])

  useEffect(() => {
    if (!open) return
    const node = ref.current
    if (node === null) return
    const active = document.activeElement
    if (!(active instanceof HTMLElement && node.contains(active))) {
      previous.current = active instanceof HTMLElement ? active : null
    }
    node.focus()

    function onKey(event: KeyboardEvent) {
      if (node === null) return
      if (event.key === 'Escape') {
        event.preventDefault()
        event.stopPropagation()
        dismiss()
        return
      }
      if (event.key === 'Tab') trapTab(event, node)
    }

    window.addEventListener('keydown', onKey, true)
    return () => window.removeEventListener('keydown', onKey, true)
  }, [open, dismiss])

  return { ref, dismiss, restoreFocus }
}

export function DialogShell({
  open,
  title,
  description,
  sheet = false,
  className,
  onDismiss,
  children,
}: {
  open: boolean
  title: string
  description?: string
  sheet?: boolean
  className?: string
  onDismiss: () => void
  children: (api: DialogApi) => ReactNode
}) {
  const titleId = useId()
  const descriptionId = useId()
  const api = useDialog(open, onDismiss)

  function onBackdropMouseDown(event: ReactMouseEvent<HTMLDivElement>) {
    if (event.target === event.currentTarget) event.preventDefault()
  }

  if (!open) return null

  return (
    <div className={sheet ? 'od-backdrop od-backdrop-sheet' : 'od-backdrop'} onMouseDown={onBackdropMouseDown}>
      <div
        ref={api.ref}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        aria-describedby={description !== undefined ? descriptionId : undefined}
        tabIndex={-1}
        className={(sheet ? 'od-dialog od-dialog-sheet' : 'od-dialog') + (className ? ' ' + className : '')}
      >
        <header className="od-dialog-head">
          <h2 id={titleId} className="od-title">
            {title}
          </h2>
          <button type="button" className="od-icon-btn" aria-label={t('close')} title={t('close')} onClick={api.dismiss}>
            <CloseIcon />
          </button>
        </header>
        <div className="od-dialog-body od-scrollable" tabIndex={0} aria-labelledby={titleId}>
          {description !== undefined ? <p id={descriptionId}>{description}</p> : null}
          {children(api)}
        </div>
      </div>
    </div>
  )
}
