import { useRef, type KeyboardEvent as ReactKeyboardEvent, type PointerEvent as ReactPointerEvent, type RefObject } from 'react'
import { t } from './strings.en'
import { STEP, STEP_LARGE, clampPx } from './useResizable'

interface SplitterProps {
  orientation: 'vertical' | 'horizontal'
  label: string
  value: number
  min: number
  max: number
  collapsed: boolean
  /** When true, a positive pointer delta shrinks the pane (Z4). */
  invert?: boolean
  controls: string
  className?: string
  splitRef?: RefObject<HTMLDivElement>
  onChange: (next: number) => void
  onToggle: () => void
}

function axisOf(event: ReactPointerEvent<HTMLDivElement>, orientation: 'vertical' | 'horizontal'): number {
  return orientation === 'vertical' ? event.clientX : event.clientY
}

export function Splitter({
  orientation,
  label,
  value,
  min,
  max,
  collapsed,
  invert = false,
  controls,
  className,
  splitRef,
  onChange,
  onToggle,
}: SplitterProps) {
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
    event.currentTarget.setPointerCapture(event.pointerId)
    drag.current = { id: event.pointerId, start: axisOf(event, orientation), value: now }
  }

  function onPointerMove(event: ReactPointerEvent<HTMLDivElement>) {
    const state = drag.current
    if (state === null || state.id !== event.pointerId) return
    const delta = axisOf(event, orientation) - state.start
    if (delta === 0) return
    const signed = invert ? -delta : delta
    apply(state.value + signed)
  }

  function endDrag(event: ReactPointerEvent<HTMLDivElement>) {
    if (drag.current?.id !== event.pointerId) return
    drag.current = null
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId)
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

  return (
    <div
      ref={splitRef}
      role="separator"
      className={['od-split', orientation === 'vertical' ? 'od-split-v' : 'od-split-h', className].filter(Boolean).join(' ')}
      tabIndex={0}
      aria-orientation={orientation}
      aria-valuenow={now}
      aria-valuemin={lo}
      aria-valuemax={hi}
      aria-valuetext={collapsed ? t('splitterCollapsed', { n: now }) : t('splitterOpen', { n: now })}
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
