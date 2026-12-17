import type { ChartEngine } from './types'

export type { ChartEngine, ChartTheme, OhlcBar, SeriesKind, TimeRange, VolumeBar } from './types'

export async function loadChartEngine(): Promise<ChartEngine> {
  const module = await import('./lightweightEngine')
  return module.createLightweightEngine()
}
