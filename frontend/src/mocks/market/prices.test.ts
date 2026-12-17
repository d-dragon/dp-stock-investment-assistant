/**
 * Handler test against the planned real path GET /api/market/prices/{symbol}.
 *
 * Uses the shared Vitest MSW server (src/test/setup.ts). priceHandlers are
 * applied inside each test and are not part of src/mocks/handlers.ts.
 */
import { describe, expect, it } from 'vitest'
import { server } from '../../test/msw/handlers'
import { priceHandlers } from './prices'

describe('GET /api/market/prices/{symbol}', () => {
  it('known symbol returns the fixture (source === "mock")', async () => {
    server.use(...priceHandlers)
    // Path-only: jsdom's origin is not http://localhost (port 80), and MSW
    // resolves a relative handler against location. The path is unchanged.
    const res = await fetch('/api/market/prices/VCB')
    expect(res.status).toBe(200)
    const body = await res.json()
    expect(body.symbol).toBe('VCB')
    expect(body.exchange).toBe('HOSE')
    expect(body.source).toBe('mock')
    expect(body.reference).toBe(23450)
    expect(Array.isArray(body.bars)).toBe(true)
    expect(body.bars.length).toBeGreaterThan(0)
  })

  it('lookup is case-insensitive', async () => {
    server.use(...priceHandlers)
    const res = await fetch('/api/market/prices/vcb')
    expect(res.status).toBe(200)
    const body = await res.json()
    expect(body.symbol).toBe('VCB')
  })

  it('unknown symbol returns 404 with an ApiError-like body', async () => {
    server.use(...priceHandlers)
    const res = await fetch('/api/market/prices/NOPE')
    expect(res.status).toBe(404)
    const body = await res.json()
    expect(body.error).toMatch(/NOPE/)
    expect(body.code).toBe('NOT_FOUND')
  })

  it('the intercepted path is /api/market/prices, never a /api/mock URL', async () => {
    server.use(...priceHandlers)
    const res = await fetch('/api/market/prices/DST')
    expect(res.status).toBe(200)
    // A request to a "mock" path must not be handled as a successful fixture.
    // (Unhandled requests throw because onUnhandledRequest is "error".)
    await expect(fetch('/api/mock/prices/VCB')).rejects.toThrow()
  })
})
