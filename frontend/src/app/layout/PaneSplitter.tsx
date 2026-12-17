import { useRef, type KeyboardEvent as ReactKeyboardEvent, type PointerEvent as ReactPointerEvent } from 'react'
import { STEP, STEP_LARGE, clampPx } from '../../features/canvas'
import { t } from '../../platform/i18n/t'
import styles from './dockedWorkbench.module.css'

export function PaneSplitter({
  orientation,
  label,
  value,
  min,
  max,
  collapsed,
  invert = false,
  controls,
  onChange,
  onToggle,
  onDragChange,
}: {
  orientation: 'vertical' | 'horizontal'
  label: string
  value: number
  min: number
  max: number
  collapsed: boolean
  invert?: boolean
  controls?: string
  onChange: (next: number) => void
  onToggle: () => void
  onDragChange?: (dragging: boolean) => void
}) {
  const drag = useRef<{ id: number; start: number; value: number } | null>(null)
  const lo = Math.min(min, max)
  const hi = Math.max(min, max)
  const now = clampPx(value, lo, hi)

  function apply(next: number) {
    onChange(clampPx(next, lo, hi))
  }

  function onPointerDown(event: ReactPointerEvent<HTMLDivElement>) {
    if (event.button !== 0) return
    event.preventDefault()
    event.currentTarget.focus()
    drag.current = { id: event.pointerId, start: axisOf(event, orientation), value: now }
    onDragChange?.(true)
    try {
      event.currentTarget.setPointerCapture(event.pointerId)
    } catch {
      // jsdom has no pointer capture.
    }
  }

  function onPointerMove(event: ReactPointerEvent<HTMLDivElement>) {
    const state = drag.current
    if (state === null || state.id !== event.pointerId) return
    const delta = axisOf(event, orientation) - state.start
    if (delta === 0) return
    apply(state.value + (invert ? -delta : delta))
  }

  function endDrag(event: ReactPointerEvent<HTMLDivElement>) {
    if (drag.current?.id !== event.pointerId) return
    drag.current = null
    onDragChange?.(false)
    try {
      if (event.currentTarget.hasPointerCapture(event.pointerId)) {
        event.currentTarget.releasePointerCapture(event.pointerId)
      }
    } catch {
      // jsdom has no pointer capture.
    }
  }

  function onKeyDown(event: ReactKeyboardEvent<HTMLDivElement>) {
    if (event.key === 'Enter') {
      if (event.repeat) return
      event.preventDefault()
      onToggle()
      return
    }
    if (event.key === 'Home') {
      event.preventDefault()
      apply(lo)
      return
    }
    if (event.key === 'End') {
      event.preventDefault()
      apply(hi)
      return
    }
    const step = event.shiftKey ? STEP_LARGE : STEP
    let direction = 0
    if (orientation === 'vertical') {
      if (event.key === 'ArrowRight' || event.key === 'ArrowUp') direction = invert ? -1 : 1
      if (event.key === 'ArrowLeft' || event.key === 'ArrowDown') direction = invert ? 1 : -1
    } else if (event.key === 'ArrowDown' || event.key === 'ArrowRight') direction = invert ? -1 : 1
    else if (event.key === 'ArrowUp' || event.key === 'ArrowLeft') direction = invert ? 1 : -1
    if (direction === 0) return
    event.preventDefault()
    apply(now + direction * step)
  }

  const open = collapsed ? t('shell.resize.collapsed') : t('shell.resize.open')

  return (
    <div
      role="separator"
      className={orientation === 'vertical' ? styles.splitter : styles.splitterH}
      tabIndex={0}
      aria-orientation={orientation}
      aria-valuenow={now}
      aria-valuemin={lo}
      aria-valuemax={hi}
      aria-valuetext={`${open} ${now}`}
      aria-label={label}
      aria-controls={controls}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={endDrag}
      onPointerCancel={endDrag}
      onDoubleClick={onToggle}
      onKeyDown={onKeyDown}
    />
  )
}

function axisOf(event: ReactPointerEvent<HTMLDivElement>, orientation: 'vertical' | 'horizontal'): number {
  return orientation === 'vertical' ? event.clientX : event.clientY
}
