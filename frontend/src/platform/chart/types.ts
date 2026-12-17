export interface OhlcBar {
  t: number
  o: number
  h: number
  l: number
  c: number
  v?: number
}

export interface VolumeBar {
  t: number
  v: number
}

export type SeriesKind = 'candle' | 'line'

export type TimeRange = '1d' | '1w' | '1m' | '3m' | '1y'

export interface ChartTheme {
  up: string
  down: string
}

/**
 * Price-chart seam. Band lines, markers, and named levels stay out of this
 * delivery: the readout rows are still proposed, and markers belong to a later milestone.
 */
export interface ChartEngine {
  mount(el: HTMLElement, theme: ChartTheme): void
  setSeries(price: OhlcBar[], volume?: VolumeBar[], kind?: SeriesKind): void
  setRange(range: TimeRange): void
  resize(): void
  destroy(): void
}
