/**
 * MSW handlers for mock PriceSeries fixtures (TD §6.3a).
 *
 * Intercepts the planned real Backend path:
 *   GET /api/market/prices/{symbol}
 *
 * The word "mock" is kept out of the URL. This module only exports the
 * handler array. It is not registered on the shared server in
 * src/mocks/handlers.ts (that list must not contain /api/market/prices)
 * `src/app` and `src/main.tsx` must not import it. Tests opt in with server.use.
 * The Vite dev server reads the fixture files, and the browser worker
 * registers this array only when VITE_USE_MOCKS is true.
 *
 * The production build must never bundle src/mocks/.
 */
import { http, HttpResponse } from 'msw'
import { getPriceFixture } from './fixtures/prices'

/** Planned Backend path. Features call this same path in mock and live modes. */
export const MARKET_PRICES_PATH = '/api/market/prices/:symbol'

export const priceHandlers = [
  http.get(MARKET_PRICES_PATH, ({ params }) => {
    const symbol = String(params.symbol ?? '').toUpperCase()
    const fixture = getPriceFixture(symbol)
    if (!fixture) {
      // ApiError-like body. Today's client type is `{ error: string }`;
      // `code` is included so a later typed contract can keep it.
      return HttpResponse.json(
        { error: `Unknown symbol: ${symbol}`, code: 'NOT_FOUND' },
        { status: 404 },
      )
    }
    return HttpResponse.json(fixture)
  }),
]
