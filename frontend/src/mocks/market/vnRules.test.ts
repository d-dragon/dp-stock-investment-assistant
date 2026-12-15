/**
 * Unit tests for Vietnam band/tick rules.
 * Asserts all seven worked ceiling/floor examples from the Researcher
 * spec (M-001_S3_MOCK_DATA_RULES_VN.md R3) exactly.
 */
import { describe, expect, it } from 'vitest'
import { computeBands, isTickAligned, tickSize, WORKED_EXAMPLES } from './vnRules'

describe('computeBands — seven worked examples (R3)', () => {
  it.each(WORKED_EXAMPLES)(
    '$name: ref $ref → ceiling $ceiling, floor $floor',
    ({ exchange, ref, ceiling, floor }) => {
      const got = computeBands(exchange, ref)
      expect(got.ceiling).toBe(ceiling)
      expect(got.floor).toBe(floor)
    },
  )

  it('there are exactly seven worked examples', () => {
    expect(WORKED_EXAMPLES).toHaveLength(7)
  })
})

describe('tickSize (R2)', () => {
  it('HOSE bands', () => {
    expect(tickSize('HOSE', 6800)).toBe(10)
    expect(tickSize('HOSE', 9990)).toBe(10)
    expect(tickSize('HOSE', 10000)).toBe(50)
    expect(tickSize('HOSE', 23450)).toBe(50)
    expect(tickSize('HOSE', 49950)).toBe(50)
    expect(tickSize('HOSE', 50000)).toBe(100)
    expect(tickSize('HOSE', 69600)).toBe(100)
  })

  it('HNX and UPCoM are 100 at every price', () => {
    expect(tickSize('HNX', 100)).toBe(100)
    expect(tickSize('HNX', 20000)).toBe(100)
    expect(tickSize('UPCOM', 8500)).toBe(100)
    expect(tickSize('UPCOM', 12100)).toBe(100)
  })
})

describe('computeBands — additional edge rules', () => {
  it('tick-band crossing ref 9,950 (R7.5)', () => {
    const got = computeBands('HOSE', 9950)
    expect(got.ceiling).toBe(10600)
    expect(got.floor).toBe(9260)
    expect(got.tick).toBe(10)
  })

  it('first listing day uses the ±20% HOSE special limit (R7.7)', () => {
    const got = computeBands('HOSE', 50000, { special: true })
    expect(got.limitPct).toBe(20)
    expect(got.ceiling).toBe(60000)
    expect(got.floor).toBe(40000)
  })

  it('rule 4: reference equals one tick', () => {
    const got = computeBands('HOSE', 10)
    expect(got.ceiling).toBe(20)
    expect(got.floor).toBe(10)
  })

  it('produced bands are tick-aligned', () => {
    for (const ex of WORKED_EXAMPLES) {
      const got = computeBands(ex.exchange, ex.ref)
      expect(isTickAligned(got.ceiling as number, ex.exchange)).toBe(true)
      expect(isTickAligned(got.floor as number, ex.exchange)).toBe(true)
    }
  })
})
