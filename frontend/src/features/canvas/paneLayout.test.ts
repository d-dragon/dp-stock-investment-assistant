import { describe, expect, it } from 'vitest'
import { CHART_MIN, STEP, STEP_LARGE, Z1_DEFAULT, Z1_MAX, Z1_MIN, Z3_MIN, Z4_DEFAULT, chartBounds, layoutPanes, stepPref } from './paneLayout'

describe('S1-D4 pane bounds', () => {
  it('S1-D4 keeps Z1, Z4, and Z3 inside the locked bounds at 1920', () => {
    const layout = layoutPanes(1920, Z1_DEFAULT, Z4_DEFAULT, false, false)
    expect(layout.z1).toBeGreaterThanOrEqual(Z1_MIN)
    expect(layout.z1).toBeLessThanOrEqual(Z1_MAX)
    expect(layout.z4).toBeGreaterThanOrEqual(320)
    expect(layout.z4).toBeLessThanOrEqual(560)
    expect(layout.centerTrack).toContain(String(Z3_MIN))
  })

  it('S1-D4 steps Z1 by 16 px and by 64 px with shift', () => {
    expect(stepPref(260, 'ArrowRight', false, Z1_MIN, Z1_MAX)).toBe(260 + STEP)
    expect(stepPref(260, 'ArrowRight', true, Z1_MIN, Z1_MAX)).toBe(260 + STEP_LARGE)
    expect(stepPref(Z1_MAX, 'ArrowRight', false, Z1_MIN, Z1_MAX)).toBe(Z1_MAX)
  })

  it('keeps the chart dock inside 160 px and 70 percent of the studio', () => {
    const bounds = chartBounds(1000)
    expect(bounds.min).toBe(CHART_MIN)
    expect(bounds.max).toBe(Math.floor((1000 - 8) * 0.7))
    expect(bounds.inner).toBe(992)
  })
})
