/**
 * Mock price loader for the docked chart.
 * Uses fetch directly so the shared API client can keep rejecting this path.
 * The shared handler list stays unregistered. The dev server and the mock
 * worker answer this path. Tests still opt in with server.use.
 */

export interface PriceBar {
  t: number
  o: number
  h: number
  l: number
  c: number
  v: number
}

export interface PriceSeries {
  symbol: string
  exchange: string
  interval: string
  tradingDate: string
  bars: PriceBar[]
  reference: number
  ceiling: number | null
  floor: number | null
  source: string
  previousClose?: number
  tick?: number | null
  asOf?: string
  flags?: unknown
  assumption?: string
}

export class PriceSeriesError extends Error {
  readonly status: number

  constructor(status: number, message: string) {
    super(message)
    this.name = 'PriceSeriesError'
    this.status = status
  }
}

export async function loadPriceSeries(symbol: string): Promise<PriceSeries> {
  const response = await fetch(`/api/market/prices/${encodeURIComponent(symbol)}`)
  if (response.status === 404) {
    throw new PriceSeriesError(404, 'Unknown symbol')
  }
  if (!response.ok) {
    throw new PriceSeriesError(response.status, 'Price request failed')
  }
  return (await response.json()) as PriceSeries
}
