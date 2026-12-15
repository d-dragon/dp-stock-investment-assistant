/**
 * Pane math for the Option D workbench.
 * Sizes stay in React state. localStorage is intentionally unused.
 */
import { useEffect, useState, type RefObject } from 'react'

export const SPLIT = 8
export const RAIL = 28
export const Z3_MIN = 480
export const Z1_MIN = 200
export const Z1_MAX = 360
export const Z1_DEFAULT = 260
export const Z4_MIN = 320
export const Z4_MAX = 560
export const Z4_DEFAULT = 400
export const CHART_MIN = 160
export const CHART_MAX_RATIO = 0.7
export const CHART_DEFAULT_RATIO = 0.45
export const STEP = 16
export const STEP_LARGE = 64

export function clampPx(value: number, min: number, max: number): number {
  const lo = Math.min(min, max)
  const hi = Math.max(min, max)
  return Math.round(Math.min(hi, Math.max(lo, value)))
}

export interface PaneLayout {
  z1: number
  z4: number
  z1Shown: number
  z4Shown: number
  z1Max: number
  z4Max: number
  centerTrack: string
}

/** Shrink expanded panes so the centre stays at least 480px when the root is wide enough. */
export function layoutPanes(
  width: number,
  z1Pref: number,
  z4Pref: number,
  z1Collapsed: boolean,
  z4Collapsed: boolean,
): PaneLayout {
  const chrome = SPLIT * 2
  let z1 = clampPx(z1Pref, Z1_MIN, Z1_MAX)
  let z4 = clampPx(z4Pref, Z4_MIN, Z4_MAX)
  let overflow = (z1Collapsed ? RAIL : z1) + (z4Collapsed ? RAIL : z4) + chrome + Z3_MIN - width
  if (overflow > 0 && !z4Collapsed) {
    const give = Math.min(overflow, z4 - Z4_MIN)
    z4 -= give
    overflow -= give
  }
  if (overflow > 0 && !z1Collapsed) {
    const give = Math.min(overflow, z1 - Z1_MIN)
    z1 -= give
    overflow -= give
  }
  const z1Shown = z1Collapsed ? RAIL : z1
  const z4Shown = z4Collapsed ? RAIL : z4
  const roomZ1 = width - chrome - z4Shown - Z3_MIN
  const roomZ4 = width - chrome - z1Shown - Z3_MIN
  const z1Max = clampPx(Math.max(z1, roomZ1), Z1_MIN, Z1_MAX)
  const z4Max = clampPx(Math.max(z4, roomZ4), Z4_MIN, Z4_MAX)
  const remainder = width - z1Shown - z4Shown - chrome
  return {
    z1,
    z4,
    z1Shown,
    z4Shown,
    z1Max,
    z4Max,
    centerTrack: remainder >= Z3_MIN ? `minmax(${Z3_MIN}px, 1fr)` : 'minmax(0, 1fr)',
  }
}

export function chartBounds(bodyHeight: number): { min: number; max: number; inner: number } {
  const inner = Math.max(1, bodyHeight - SPLIT)
  const max = Math.max(1, Math.floor(inner * CHART_MAX_RATIO))
  const min = Math.min(CHART_MIN, max)
  return { min, max, inner }
}

export function useElementBox(ref: RefObject<HTMLElement>): { width: number; height: number } {
  const [box, setBox] = useState({ width: 1440, height: 720 })
  useEffect(() => {
    const node = ref.current
    if (node === null || typeof ResizeObserver === 'undefined') return
    const observer = new ResizeObserver((entries) => {
      const entry = entries[0]
      if (entry === undefined) return
      const width = entry.contentRect.width
      const height = entry.contentRect.height
      if (width < 1 || height < 1) return
      setBox((prev) => {
        if (Math.abs(prev.width - width) < 1 && Math.abs(prev.height - height) < 1) return prev
        return { width, height }
      })
    })
    observer.observe(node)
    return () => observer.disconnect()
  }, [ref])
  return box
}

export function useInert(ref: { readonly current: HTMLElement | null }, inert: boolean) {
  useEffect(() => {
    const node = ref.current
    if (node === null) return
    if (inert) node.setAttribute('inert', '')
    else node.removeAttribute('inert')
  }, [ref, inert])
}
