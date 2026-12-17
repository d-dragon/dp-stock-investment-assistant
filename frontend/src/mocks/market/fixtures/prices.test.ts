/**
 * Validates every PriceSeries fixture against TD §6.3a and the
 * Researcher spec (tick alignment, OHLC consistency, bands, lunch
 * gap, auction bars, and the R7 edge cases).
 */
import { describe, expect, it } from 'vitest'
import { computeBands, isTickAligned } from '../vnRules'
import { fixtures, getPriceFixture, listSymbols } from './prices'

function hcmParts(unix: number) {
  // Asia/Ho_Chi_Minh is UTC+7 year-round (no DST).
  const d = new Date(unix * 1000 + 7 * 3600 * 1000)
  return {
    h: d.getUTCHours(),
    m: d.getUTCMinutes(),
    dow: d.getUTCDay(),
    iso: `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, '0')}-${String(d.getUTCDate()).padStart(2, '0')}`,
    hm: d.getUTCHours() * 60 + d.getUTCMinutes(),
  }
}

const symbols = listSymbols()

describe('fixture registry', () => {
  it('exposes one JSON fixture per listed symbol', () => {
    expect(symbols.length).toBeGreaterThanOrEqual(13)
    for (const s of symbols) {
      expect(getPriceFixture(s)).toBe(fixtures[s])
      expect(fixtures[s]?.symbol).toBe(s)
    }
  })

  it('lookup is case-insensitive and unknown symbols return null', () => {
    expect(getPriceFixture('vcb')!.symbol).toBe('VCB')
    expect(getPriceFixture('NoSuch')).toBeNull()
  })
})

describe.each(symbols)('PriceSeries %s', (symbol) => {
  const s = fixtures[symbol]!
  const isIndex = !!(s.flags && s.flags.index)

  it('TD §6.3a shape and source === "mock"', () => {
    expect(s.source).toBe('mock')
    expect(['HOSE', 'HNX', 'UPCOM']).toContain(s.exchange)
    expect(typeof s.interval).toBe('string')
    expect(typeof s.asOf).toBe('string')
    expect(s.asOf).toMatch(/\+07:00$/)
    expect(Array.isArray(s.bars)).toBe(true)
    expect(typeof s.symbol).toBe('string')
    expect(typeof s.reference).toBe('number')
  })

  it('precomputed bands match the rules module (frontend never computes them at runtime)', () => {
    if (isIndex) {
      expect(s.ceiling).toBeNull()
      expect(s.floor).toBeNull()
      expect(s.tick).toBeNull()
      return
    }
    const bands = computeBands(s.exchange, s.reference, {
      special: !!(s.flags && s.flags.firstDay),
    })
    expect(s.ceiling).toBe(bands.ceiling)
    expect(s.floor).toBe(bands.floor)
    expect(s.tick).toBe(bands.tick)
    expect(isTickAligned(s.reference, s.exchange)).toBe(true)
    expect(isTickAligned(s.ceiling as number, s.exchange)).toBe(true)
    expect(isTickAligned(s.floor as number, s.exchange)).toBe(true)
  })

  it('every bar is tick-aligned, OHLC-consistent, and inside [floor, ceiling]', () => {
    s.bars.forEach((b, i) => {
      expect(b.l).toBeLessThanOrEqual(b.o)
      expect(b.o).toBeLessThanOrEqual(b.h)
      expect(b.l).toBeLessThanOrEqual(b.c)
      expect(b.c).toBeLessThanOrEqual(b.h)
      expect(Number.isFinite(b.t)).toBe(true)
      if (!isIndex) {
        expect(b.h).toBeLessThanOrEqual(s.ceiling as number)
        expect(b.l).toBeGreaterThanOrEqual(s.floor as number)
        expect(isTickAligned(b.o, s.exchange)).toBe(true)
        expect(isTickAligned(b.h, s.exchange)).toBe(true)
        expect(isTickAligned(b.l, s.exchange)).toBe(true)
        expect(isTickAligned(b.c, s.exchange)).toBe(true)
        expect(b.v % 100).toBe(0)
      }
      expect(i).toBeGreaterThanOrEqual(0)
    })
  })

  it('1m series has a lunch gap (no bars between 11:30 and 13:00) and no weekend bars', () => {
    if (s.interval !== '1m' || s.bars.length === 0) return
    const lunch = s.bars.filter((b) => {
      const p = hcmParts(b.t)
      return p.hm > 11 * 60 + 30 && p.hm < 13 * 60
    })
    expect(lunch).toHaveLength(0)
    const weekend = s.bars.filter((b) => {
      const p = hcmParts(b.t)
      return p.dow === 0 || p.dow === 6
    })
    expect(weekend).toHaveLength(0)
  })
})

describe('session shape', () => {
  it('HOSE 1m (VCB): ATO at 09:15, ATC at 14:45, nothing between 14:30 and 14:45', () => {
    const s = fixtures.VCB!
    const parts = s.bars.map((b) => hcmParts(b.t))
    expect(parts.filter((p) => p.h === 9 && p.m === 15)).toHaveLength(1)
    expect(parts.filter((p) => p.h === 14 && p.m === 45)).toHaveLength(1)
    expect(parts.filter((p) => p.h === 14 && p.m > 30 && p.m < 45)).toHaveLength(0)
    const firstPm = parts.find((p) => p.hm >= 13 * 60)
    const lastAm = [...parts].reverse().find((p) => p.hm <= 11 * 60 + 30)
    expect(lastAm && lastAm.h === 11 && lastAm.m === 30).toBe(true)
    expect(firstPm && firstPm.h === 13 && firstPm.m === 0).toBe(true)
    // ATO volume spike: 09:15 volume is above the median continuous bar.
    const ato = s.bars.find((b) => {
      const p = hcmParts(b.t)
      return p.h === 9 && p.m === 15
    })
    const cont = s.bars.filter((b) => {
      const p = hcmParts(b.t)
      return !(p.h === 9 && p.m === 15) && !(p.h === 14 && p.m === 45)
    })
    const median = [...cont.map((b) => b.v)].sort((a, b) => a - b)[Math.floor(cont.length / 2)]
    expect(ato!.v).toBeGreaterThan(median!)
  })

  it('HNX 1m (SHS): continuous from 09:00, ATC at 14:45, lunch gap', () => {
    const s = fixtures.SHS!
    const first = hcmParts(s.bars[0]!.t)
    expect(first.h).toBe(9)
    expect(first.m).toBe(0)
    expect(s.bars.map((b) => hcmParts(b.t)).filter((p) => p.h === 14 && p.m === 45)).toHaveLength(1)
  })

  it('UPCoM 1m (DST): last bar 15:00, no auction-only gap before close, ref is VWAP ≠ previous close', () => {
    const s = fixtures.DST!
    const last = hcmParts(s.bars[s.bars.length - 1]!.t)
    expect(last.h).toBe(15)
    expect(last.m).toBe(0)
    expect(s.reference).toBe(12100)
    expect(s.previousClose).toBe(12300)
    expect(s.reference).not.toBe(s.previousClose)
    expect(s.exchange).toBe('UPCOM')
  })
})

describe('edge-case fixtures (R7)', () => {
  it('CEIL: last close equals the ceiling', () => {
    const s = fixtures.CEIL!
    expect(s.bars[s.bars.length - 1]!.c).toBe(s.ceiling)
    expect(s.flags.atCeiling).toBe(true)
  })

  it('FLOOR: last close equals the floor', () => {
    const s = fixtures.FLOOR!
    expect(s.bars[s.bars.length - 1]!.c).toBe(s.floor)
    expect(s.flags.atFloor).toBe(true)
  })

  it('FLAT: last close equals the reference', () => {
    const s = fixtures.FLAT!
    expect(s.bars[s.bars.length - 1]!.c).toBe(s.reference)
    expect(s.flags.unchanged).toBe(true)
  })

  it('NOTRD (HOSE): no bars, noTrades, close displays as the reference', () => {
    const s = fixtures.NOTRD!
    expect(s.bars).toHaveLength(0)
    expect(s.flags.noTrades).toBe(true)
    expect(s.exchange).toBe('HOSE')
    expect(s.reference).toBe(23450)
  })

  it('NOTRU (UPCoM no trades): no bars, previous reference kept, assumption labelled', () => {
    const s = fixtures.NOTRU!
    expect(s.bars).toHaveLength(0)
    expect(s.flags.noTrades).toBe(true)
    expect(s.exchange).toBe('UPCOM')
    expect(s.reference).toBe(12100)
    expect(typeof s.assumption).toBe('string')
    expect(s.assumption).toMatch(/unverified/i)
  })

  it('CROSS: ref 9,950, prices both below and above 10,000, all tick-aligned', () => {
    const s = fixtures.CROSS!
    expect(s.reference).toBe(9950)
    expect(s.ceiling).toBe(10600)
    expect(s.floor).toBe(9260)
    const prices = s.bars.flatMap((b) => [b.o, b.h, b.l, b.c])
    expect(prices.some((p) => p < 10000)).toBe(true)
    expect(prices.some((p) => p > 10000)).toBe(true)
    prices.forEach((p) => expect(isTickAligned(p, 'HOSE')).toBe(true))
  })

  it('PENNY: ref 100, ceiling 110, floor 90 (rule R3.2)', () => {
    const s = fixtures.PENNY!
    expect(s.reference).toBe(100)
    expect(s.ceiling).toBe(110)
    expect(s.floor).toBe(90)
  })

  it('IPO: firstDay, HOSE ±20% band, no previous-day history', () => {
    const s = fixtures.IPO!
    expect(s.flags.firstDay).toBe(true)
    expect(s.ceiling).toBe(60000)
    expect(s.floor).toBe(40000)
    expect(s.previousClose).toBeUndefined()
    const days = new Set(s.bars.map((b) => hcmParts(b.t).iso))
    expect(days.size).toBe(1)
  })

  it('EXR: exRights flag, reference drops versus previous close', () => {
    const s = fixtures.EXR!
    expect(s.flags.exRights).toBe(true)
    expect(s.reference).toBe(24000)
    expect(s.previousClose).toBe(25000)
    expect(s.reference).toBeLessThan(s.previousClose!)
    expect(s.interval).toBe('1d')
    expect(s.bars.length).toBeGreaterThan(1)
  })

  it('VNINDEX: no band or tick, daily series with a Tết holiday gap', () => {
    const s = fixtures.VNINDEX!
    expect(s.flags.index).toBe(true)
    expect(s.flags.holidayGap).toBe(true)
    expect(s.ceiling).toBeNull()
    expect(s.floor).toBeNull()
    expect(s.tick).toBeNull()
    expect(s.interval).toBe('1d')
    const days = s.bars.map((b) => hcmParts(b.t).iso)
    expect(days).not.toContain('2026-02-16')
    expect(days).not.toContain('2026-02-17')
    expect(days).not.toContain('2026-02-20')
    expect(days.some((d) => d < '2026-02-16')).toBe(true)
    expect(days.some((d) => d > '2026-02-20')).toBe(true)
    let maxGap = 0
    for (let i = 1; i < s.bars.length; i += 1) {
      maxGap = Math.max(maxGap, s.bars[i]!.t - s.bars[i - 1]!.t)
    }
    expect(maxGap).toBeGreaterThanOrEqual(8 * 86400)
  })
})
