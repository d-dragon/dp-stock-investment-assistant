/**
 * Vietnam exchange band and tick rules for M-001 S3 mock price fixtures.
 * Dev-only: imported by the fixture generator and by tests. The app
 * runtime must never import this — the frontend does not compute bands
 * (SR-1.3.5 / TD §6.3a); fixtures carry precomputed reference, ceiling
 * and floor.
 *
 * Source: Researcher spec M-001_S3_MOCK_DATA_RULES_VN.md (R1–R3).
 * Units: integer VND.
 *
 * Erasable TypeScript only: the fixture generator imports this file
 * through Node's native type stripping.
 */

/** Daily limit as a whole percent. `special` = first listing / resumption / some ex-rights days. */
export const LIMITS = {
  HOSE: { normal: 7, special: 20 },
  HNX: { normal: 10, special: 30 },
  UPCOM: { normal: 15, special: 40 },
}

export interface BandResult {
  ceiling: number | null
  floor: number | null
  tick: number | null
  limitPct: number | null
}

export interface WorkedExample {
  name: string
  exchange: string
  ref: number
  ceiling: number
  floor: number
}

/**
 * Tick size in VND for a price on an exchange.
 * HOSE: <10,000 → 10; 10,000–49,950 → 50; ≥50,000 → 100.
 * HNX and UPCoM: 100 at every price.
 * Returns null when the instrument has no tick (e.g. VNINDEX).
 */
export function tickSize(exchange: string, price: number): number | null {
  if (exchange === 'HOSE') {
    if (price < 10000) return 10
    if (price < 50000) return 50
    return 100
  }
  if (exchange === 'HNX' || exchange === 'UPCOM') return 100
  return null
}

export function floorToTick(value: number, tick: number): number {
  return Math.floor((value + 1e-9) / tick) * tick
}

export function ceilToTick(value: number, tick: number): number {
  return Math.ceil((value - 1e-9) / tick) * tick
}

/**
 * Round down to a valid tick, re-evaluating the band if rounding
 * crosses a HOSE tick boundary.
 */
export function floorToExchangeTick(value: number, exchange: string): number {
  let tick = tickSize(exchange, value)
  if (!tick) return value
  let rounded = floorToTick(value, tick)
  for (let i = 0; i < 5; i += 1) {
    const nextTick = tickSize(exchange, rounded)
    if (!nextTick || nextTick === tick) return rounded
    tick = nextTick
    rounded = floorToTick(value, tick)
  }
  return rounded
}

/**
 * Round up to a valid tick, re-evaluating the band if rounding
 * crosses a HOSE tick boundary.
 */
export function ceilToExchangeTick(value: number, exchange: string): number {
  let tick = tickSize(exchange, value)
  if (!tick) return value
  let rounded = ceilToTick(value, tick)
  for (let i = 0; i < 5; i += 1) {
    const nextTick = tickSize(exchange, rounded)
    if (!nextTick || nextTick === tick) return rounded
    tick = nextTick
    rounded = ceilToTick(value, tick)
  }
  return rounded
}

/** Snap a price to a valid tick in its own band. */
export function alignToTick(price: number, exchange: string): number {
  const tick = tickSize(exchange, price)
  if (!tick) return price
  let aligned = Math.round(price / tick) * tick
  const tick2 = tickSize(exchange, aligned)
  if (tick2 && tick2 !== tick) {
    aligned = Math.round(price / tick2) * tick2
  }
  return aligned
}

export function isTickAligned(price: number, exchange: string): boolean {
  const tick = tickSize(exchange, price)
  if (tick == null) return true
  return price % tick === 0
}

/**
 * Next valid board price one step up (`dir` > 0) or down (`dir` < 0).
 * Walks by the finest HOSE tick so a 10→50 band crossing uses 9990, 10000, 10050
 * (not 10000 − 50 = 9950).
 */
export function nextValidPrice(price: number, dir: number, exchange: string): number {
  const step = exchange === 'HOSE' ? 10 : 100
  const sign = dir < 0 ? -1 : 1
  for (let i = 1; i <= 20; i += 1) {
    const aligned = alignToTick(price + sign * step * i, exchange)
    if (aligned !== price && isTickAligned(aligned, exchange)) return aligned
  }
  return price
}

/**
 * Precompute ceiling and floor (R3).
 * 1. Ceiling = ref × (1+limit), rounded down to the tick.
 *    Floor   = ref × (1−limit), rounded up to the tick.
 * 2. If rounding makes ceiling or floor equal the reference,
 *    ceiling = ref + 1 tick and floor = ref − 1 tick.
 * 3. If the adjusted floor is 0 or below, the floor equals the reference.
 * 4. If the reference equals one tick, ceiling = ref + 1 tick and floor = ref.
 */
export function computeBands(
  exchange: string,
  ref: number,
  options?: { special?: boolean },
): BandResult {
  const special = !!(options && options.special)
  const limits =
    exchange === 'HOSE' || exchange === 'HNX' || exchange === 'UPCOM' ? LIMITS[exchange] : undefined
  if (!limits) {
    return { ceiling: null, floor: null, tick: null, limitPct: null }
  }
  const limitPct = special ? limits.special : limits.normal
  // Known exchanges always have a tick. The assertion keeps the original
  // arithmetic (a null tick would still coerce in `+` / `-`) for Node's eraser.
  const refTick = tickSize(exchange, ref) as number

  let ceiling = floorToExchangeTick((ref * (100 + limitPct)) / 100, exchange)
  let fl = ceilToExchangeTick((ref * (100 - limitPct)) / 100, exchange)

  if (ceiling === ref) ceiling = ref + refTick
  if (fl === ref) fl = ref - refTick
  if (fl <= 0) fl = ref
  if (ref === refTick) {
    ceiling = ref + refTick
    fl = ref
  }

  return { ceiling, floor: fl, tick: refTick, limitPct }
}

/** The seven worked examples from the Researcher spec, used as test vectors. */
export const WORKED_EXAMPLES: WorkedExample[] = [
  { name: 'HOSE, 10 tick', exchange: 'HOSE', ref: 6800, ceiling: 7270, floor: 6330 },
  { name: 'HOSE, 50 tick', exchange: 'HOSE', ref: 23450, ceiling: 25050, floor: 21850 },
  { name: 'HOSE, 50 tick (16,900)', exchange: 'HOSE', ref: 16900, ceiling: 18050, floor: 15750 },
  { name: 'HOSE, 100 tick', exchange: 'HOSE', ref: 69600, ceiling: 74400, floor: 64800 },
  { name: 'HNX', exchange: 'HNX', ref: 20000, ceiling: 22000, floor: 18000 },
  { name: 'UPCoM', exchange: 'UPCOM', ref: 10000, ceiling: 11500, floor: 8500 },
  { name: 'HOSE penny (rule 2)', exchange: 'HOSE', ref: 100, ceiling: 110, floor: 90 },
]

const vnRules = {
  LIMITS,
  WORKED_EXAMPLES,
  tickSize,
  floorToTick,
  ceilToTick,
  floorToExchangeTick,
  ceilToExchangeTick,
  alignToTick,
  isTickAligned,
  nextValidPrice,
  computeBands,
}

export default vnRules
