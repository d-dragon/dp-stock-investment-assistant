/**
 * Dev-only generator for M-001 S3 mock PriceSeries fixtures.
 *
 *   node scripts/mocks/generate-price-fixtures.mjs
 *
 * Implements Researcher spec R1–R7 (daily limits, tick sizes, ceiling/floor
 * rounding, sessions, lunch gaps, auction bars, UPCoM VWAP reference, edge
 * cases) and writes TD §6.3a PriceSeries JSON:
 *   { symbol, exchange, interval, bars:[{t,o,h,l,c,v}], reference, ceiling,
 *     floor, asOf, source:'mock' }
 *
 * Extra fields beyond the TD draft (documented, passed through by MSW):
 *   tick, tradingDate, flags, previousClose, assumption.
 *
 * Deterministic: every symbol has a fixed seed. Re-running this script must
 * overwrite the JSON with identical bytes.
 *
 * Not imported by the app. Production builds must never bundle src/mocks/.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import vnRules from '../../src/mocks/market/vnRules.ts';

const {
  computeBands,
  tickSize,
  alignToTick,
  isTickAligned,
  nextValidPrice,
} = vnRules;

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const OUT_DIR = path.resolve(__dirname, '../../src/mocks/market/fixtures/prices');

const TRADING_DATE = '2026-11-12'; // Thursday, a full VN session
const AS_OF = `${TRADING_DATE}T15:00:00+07:00`;

// Tết Ất Tỵ 2026: 17 Feb. Official holiday window used here: Mon 16–Fri 20 Feb.
const TET_HOLIDAYS = new Set([
  '2026-02-16',
  '2026-02-17',
  '2026-02-18',
  '2026-02-19',
  '2026-02-20',
]);

function mulberry32(seed) {
  let a = seed >>> 0;
  return function rng() {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function seedFrom(str) {
  let h = 2166136261;
  for (let i = 0; i < str.length; i += 1) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function unixHCM(date, hh, mm) {
  const iso = `${date}T${String(hh).padStart(2, '0')}:${String(mm).padStart(2, '0')}:00+07:00`;
  return Math.floor(Date.parse(iso) / 1000);
}

function minutesInclusive(date, startH, startM, endH, endM) {
  const out = [];
  let h = startH;
  let m = startM;
  for (let i = 0; i < 2000; i += 1) {
    if (h > endH || (h === endH && m > endM)) break;
    out.push(unixHCM(date, h, m));
    m += 1;
    if (m === 60) {
      m = 0;
      h += 1;
    }
  }
  return out;
}

function dateISO(d) {
  const y = d.getUTCFullYear();
  const mo = String(d.getUTCMonth() + 1).padStart(2, '0');
  const da = String(d.getUTCDate()).padStart(2, '0');
  return `${y}-${mo}-${da}`;
}

/** Weekdays in [from, to] (inclusive, YYYY-MM-DD as UTC calendar dates), minus holidays. */
function tradingDays(from, to, holidays = new Set()) {
  const out = [];
  let t = Date.parse(`${from}T00:00:00Z`);
  const end = Date.parse(`${to}T00:00:00Z`);
  while (t <= end) {
    const d = new Date(t);
    const iso = dateISO(d);
    const dow = d.getUTCDay(); // 0 Sun .. 6 Sat; these ISO dates are calendar days
    if (dow !== 0 && dow !== 6 && !holidays.has(iso)) out.push(iso);
    t += 86400000;
  }
  return out;
}

function clamp(n, lo, hi) {
  return Math.min(hi, Math.max(lo, n));
}

function lotVolume(rng, lotsMin, lotsMax, spikeLots = 0) {
  const lots = lotsMin + Math.floor(rng() * (lotsMax - lotsMin + 1));
  return (lots + spikeLots) * 100;
}

/**
 * Build one OHLC bar, tick-aligned, o/c in [l,h], h ≤ ceiling, l ≥ floor.
 */
function makeBar({ t, open, close, exchange, floor, ceiling, rng, volume, wickTicks = 2 }) {
  const o = clamp(alignToTick(open, exchange), floor, ceiling);
  const c = clamp(alignToTick(close, exchange), floor, ceiling);
  let h = Math.max(o, c);
  let l = Math.min(o, c);
  const wick = Math.floor(rng() * (wickTicks + 1));
  for (let i = 0; i < wick; i += 1) {
    const up = nextValidPrice(h, 1, exchange);
    if (up <= ceiling) h = up;
  }
  const wickL = Math.floor(rng() * (wickTicks + 1));
  for (let i = 0; i < wickL; i += 1) {
    const dn = nextValidPrice(l, -1, exchange);
    if (dn >= floor) l = dn;
  }
  h = Math.max(h, o, c);
  l = Math.min(l, o, c);
  if (h > ceiling) h = ceiling;
  if (l < floor) l = floor;
  if (!isTickAligned(h, exchange)) h = clamp(alignToTick(h, exchange), floor, ceiling);
  if (!isTickAligned(l, exchange)) l = clamp(alignToTick(l, exchange), floor, ceiling);
  h = Math.max(h, o, c);
  l = Math.min(l, o, c);
  return { t, o, h, l, c, v: volume };
}

function walkClose(prev, exchange, floor, ceiling, rng, maxSteps) {
  const steps = Math.floor(rng() * (maxSteps + 1));
  const dir = rng() < 0.48 ? -1 : 1;
  let p = prev;
  for (let i = 0; i < steps; i += 1) {
    const n = nextValidPrice(p, dir, exchange);
    if (n < floor || n > ceiling) break;
    p = n;
  }
  return p;
}

/** HOSE 1m: ATO 09:15, continuous 09:16–11:30, lunch, continuous 13:00–14:30, ATC 14:45. */
function hose1mTimes(date) {
  const ato = [unixHCM(date, 9, 15)];
  const am = minutesInclusive(date, 9, 16, 11, 30);
  const pm = minutesInclusive(date, 13, 0, 14, 30);
  const atc = [unixHCM(date, 14, 45)];
  return { ato, am, pm, atc, all: [...ato, ...am, ...pm, ...atc] };
}

/** HNX 1m: continuous 09:00–11:30, lunch, continuous 13:00–14:30, ATC 14:45. No PLO. */
function hnx1mTimes(date) {
  const am = minutesInclusive(date, 9, 0, 11, 30);
  const pm = minutesInclusive(date, 13, 0, 14, 30);
  const atc = [unixHCM(date, 14, 45)];
  return { am, pm, atc, all: [...am, ...pm, ...atc] };
}

/** UPCoM 1m: continuous 09:00–11:30, lunch, continuous 13:00–15:00. No ATO/ATC. Last bar 15:00. */
function upcom1mTimes(date) {
  const am = minutesInclusive(date, 9, 0, 11, 30);
  const pm = minutesInclusive(date, 13, 0, 15, 0);
  return { am, pm, all: [...am, ...pm] };
}

function generateIntraday({
  symbol,
  exchange,
  date,
  ref,
  special = false,
  seed,
  style = 'normal', // normal | ceiling | floor | flat | cross | penny | ipo
  previousClose,
  flags = {},
  assumption,
}) {
  const rng = mulberry32(seed);
  const bands = computeBands(exchange, ref, { special });
  const { ceiling, floor, tick } = bands;
  if (ceiling == null || floor == null) {
    throw new Error(`No bands for ${symbol} ${exchange}`);
  }

  let times;
  if (exchange === 'HOSE') times = hose1mTimes(date);
  else if (exchange === 'HNX') times = hnx1mTimes(date);
  else times = upcom1mTimes(date);

  const stamps = times.all;
  const atoSet = new Set(times.ato || []);
  const atcSet = new Set(times.atc || []);

  let price = ref;
  if (style === 'cross') {
    // Start just below the 10k band so the walk can cross it.
    price = 9950;
  } else if (style === 'ceiling') {
    price = ref;
  } else if (style === 'floor') {
    price = ref;
  }

  const bars = [];
  const lastIdx = stamps.length - 1;
  for (let i = 0; i < stamps.length; i += 1) {
    const t = stamps[i];
    const isAto = atoSet.has(t);
    const isAtc = atcSet.has(t);
    const frac = lastIdx === 0 ? 1 : i / lastIdx;

    let target;
    if (style === 'ceiling') {
      // Walk toward the ceiling and lock the close on it.
      const steps = Math.max(1, Math.round((ceiling - ref) / (tick || 50) ));
      const along = Math.min(1, frac * 1.15);
      target = ref + (ceiling - ref) * along;
      if (i === lastIdx) target = ceiling;
    } else if (style === 'floor') {
      const along = Math.min(1, frac * 1.15);
      target = ref - (ref - floor) * along;
      if (i === lastIdx) target = floor;
    } else if (style === 'flat') {
      target = walkClose(price, exchange, floor, ceiling, rng, 2);
      if (i === lastIdx) target = ref;
    } else if (style === 'cross') {
      // Force a stretch above 10,000 in the middle of the day.
      if (frac < 0.25) target = walkClose(price, exchange, floor, Math.min(ceiling, 9990), rng, 4);
      else if (frac < 0.75) {
        const above = Math.max(price, 10000);
        target = walkClose(above, exchange, 10000, ceiling, rng, 4);
      } else {
        target = walkClose(price, exchange, floor, ceiling, rng, 4);
      }
    } else {
      target = walkClose(price, exchange, floor, ceiling, rng, style === 'penny' ? 1 : 4);
    }

    target = clamp(alignToTick(target, exchange), floor, ceiling);
    // For cross, ensure we actually print a >10000 price if this is the mid session
    // and alignment dropped us. walkClose should handle it.

    const volume = lotVolume(
      rng,
      isAto || isAtc ? 80 : 1,
      isAto || isAtc ? 200 : 40,
      isAto || isAtc ? 200 : 0,
    );

    const bar = makeBar({
      t,
      open: price,
      close: target,
      exchange,
      floor,
      ceiling,
      rng,
      volume,
      wickTicks: style === 'penny' ? 1 : 2,
    });
    if (style === 'ceiling' && i === lastIdx) {
      bar.c = ceiling;
      bar.h = Math.max(bar.h, bar.c);
      bar.o = clamp(bar.o, floor, ceiling);
      bar.l = Math.min(bar.l, bar.o, bar.c);
    }
    if (style === 'floor' && i === lastIdx) {
      bar.c = floor;
      bar.l = Math.min(bar.l, bar.c);
      bar.o = clamp(bar.o, floor, ceiling);
      bar.h = Math.max(bar.h, bar.o, bar.c);
    }
    if (style === 'flat' && i === lastIdx) {
      bar.c = ref;
      bar.h = Math.max(bar.h, bar.c, bar.o);
      bar.l = Math.min(bar.l, bar.c, bar.o);
    }
    bars.push(bar);
    price = bar.c;
  }

  // Guarantee CROSS has prices both below and above 10,000.
  if (style === 'cross') {
    const below = bars.some((b) => [b.o, b.h, b.l, b.c].some((p) => p < 10000));
    const above = bars.some((b) => [b.o, b.h, b.l, b.c].some((p) => p > 10000));
    if (!below || !above) {
      const mid = Math.floor(bars.length / 2);
      // Inject a below-10k open and an above-10k close on a mid-morning bar.
      const b = bars[mid];
      b.l = 9990;
      b.o = 9990;
      b.h = 10050;
      b.c = 10050;
    }
  }

  const series = {
    symbol,
    exchange,
    interval: '1m',
    tradingDate: date,
    bars,
    reference: ref,
    ceiling,
    floor,
    tick,
    asOf: `${date}T15:00:00+07:00`,
    source: 'mock',
    flags: { ...flags },
  };
  if (previousClose != null) series.previousClose = previousClose;
  if (assumption) series.assumption = assumption;
  return series;
}

function emptyDay({
  symbol,
  exchange,
  date,
  ref,
  special = false,
  flags = {},
  previousClose,
  assumption,
}) {
  const bands = computeBands(exchange, ref, { special });
  const series = {
    symbol,
    exchange,
    interval: '1m',
    tradingDate: date,
    bars: [],
    reference: ref,
    ceiling: bands.ceiling,
    floor: bands.floor,
    tick: bands.tick,
    asOf: `${date}T15:00:00+07:00`,
    source: 'mock',
    flags: { noTrades: true, ...flags },
  };
  if (previousClose != null) series.previousClose = previousClose;
  if (assumption) series.assumption = assumption;
  return series;
}

function generateDaily({
  symbol,
  exchange,
  days,
  startRef,
  seed,
  specialDays = new Set(),
  flags = {},
  isIndex = false,
  exRightsDay,
  exRightsNewRef,
  previousClose,
}) {
  const rng = mulberry32(seed);
  const bars = [];
  let ref = startRef;
  let todayBands = isIndex ? { ceiling: null, floor: null, tick: null } : computeBands(exchange, ref);
  let lastClose = startRef;

  for (const day of days) {
    const special = specialDays.has(day);
    const isEx = exRightsDay && day === exRightsDay;
    if (isEx && exRightsNewRef != null) {
      ref = exRightsNewRef;
    } else if (!isIndex && bars.length > 0) {
      // HOSE/HNX: next day's ref = previous close (last board-lot match).
      // UPCoM is handled by the caller for the dedicated VWAP fixture.
      ref = lastClose;
    }
    const bands = isIndex
      ? { ceiling: null, floor: null, tick: null }
      : computeBands(exchange, ref, { special });
    todayBands = bands;

    let o;
    let c;
    let h;
    let l;
    let v;
    if (isIndex) {
      const drift = (rng() - 0.48) * 8;
      o = round2(lastClose + (rng() - 0.5) * 3);
      c = round2(o + drift);
      h = round2(Math.max(o, c) + rng() * 4);
      l = round2(Math.min(o, c) - rng() * 4);
      v = Math.floor(200_000_000 + rng() * 400_000_000);
    } else {
      const { ceiling, floor } = bands;
      o = walkClose(ref, exchange, floor, ceiling, rng, 3);
      c = walkClose(o, exchange, floor, ceiling, rng, 6);
      if (isEx) {
        // Open near the adjusted reference so the chart shows a gap, not a move.
        o = ref;
        c = walkClose(ref, exchange, floor, ceiling, rng, 3);
      }
      const bar = makeBar({
        t: unixHCM(day, 15, 0),
        open: o,
        close: c,
        exchange,
        floor,
        ceiling,
        rng,
        volume: lotVolume(rng, 500, 8000),
        wickTicks: 4,
      });
      bars.push(bar);
      lastClose = bar.c;
      continue;
    }
    bars.push({ t: unixHCM(day, 15, 0), o, h, l, c, v });
    lastClose = c;
  }

  const lastDay = days[days.length - 1];
  const series = {
    symbol,
    exchange,
    interval: '1d',
    tradingDate: lastDay,
    bars,
    reference: isIndex ? startRef : todayBands && ref,
    ceiling: todayBands.ceiling,
    floor: todayBands.floor,
    tick: todayBands.tick,
    asOf: `${lastDay}T15:00:00+07:00`,
    source: 'mock',
    flags: { ...flags },
  };
  if (isIndex) {
    // Index: no band or tick. Fields are present and null so the type stays honest.
    series.reference = bars.length ? bars[bars.length - 1].c : startRef;
    series.ceiling = null;
    series.floor = null;
    series.tick = null;
  }
  if (previousClose != null) series.previousClose = previousClose;
  return series;
}

function round2(n) {
  return Math.round(n * 100) / 100;
}

function generateUpcomVwap({ symbol, date, previousClose, vwap, seed }) {
  // Today's reference is yesterday's board-lot continuous VWAP, rounded to the tick
  // (R4). previousClose ≠ reference is the point of this fixture.
  const ref = vwap;
  const series = generateIntraday({
    symbol,
    exchange: 'UPCOM',
    date,
    ref,
    seed,
    style: 'normal',
    previousClose,
    flags: { upcomVwapRef: true },
  });
  return series;
}

function generateExRights({ symbol, exchange, days, previousClose, newRef, seed }) {
  const exDay = days[days.length - 1];
  const priorDays = days.slice(0, -1);
  // Build a short daily history whose last pre-ex close is previousClose,
  // then the ex-day uses the adjusted reference.
  const rng = mulberry32(seed);
  const bars = [];
  let px = previousClose;
  for (const day of priorDays) {
    const bands = computeBands(exchange, px);
    const bar = makeBar({
      t: unixHCM(day, 15, 0),
      open: px,
      close: day === priorDays[priorDays.length - 1] ? previousClose : walkClose(px, exchange, bands.floor, bands.ceiling, rng, 3),
      exchange,
      floor: bands.floor,
      ceiling: bands.ceiling,
      rng,
      volume: lotVolume(rng, 800, 4000),
      wickTicks: 3,
    });
    if (day === priorDays[priorDays.length - 1]) {
      bar.c = previousClose;
      bar.h = Math.max(bar.h, bar.c, bar.o);
      bar.l = Math.min(bar.l, bar.c, bar.o);
    }
    bars.push(bar);
    px = bar.c;
  }
  const bands = computeBands(exchange, newRef);
  const exBar = makeBar({
    t: unixHCM(exDay, 15, 0),
    open: newRef,
    close: walkClose(newRef, exchange, bands.floor, bands.ceiling, rng, 3),
    exchange,
    floor: bands.floor,
    ceiling: bands.ceiling,
    rng,
    volume: lotVolume(rng, 800, 4000),
    wickTicks: 3,
  });
  bars.push(exBar);
  return {
    symbol,
    exchange,
    interval: '1d',
    tradingDate: exDay,
    bars,
    reference: newRef,
    ceiling: bands.ceiling,
    floor: bands.floor,
    tick: bands.tick,
    asOf: `${exDay}T15:00:00+07:00`,
    source: 'mock',
    flags: { exRights: true },
    previousClose,
  };
}

function writeSeries(series) {
  const name = `${series.symbol}.json`;
  const dest = path.join(OUT_DIR, name);
  fs.writeFileSync(dest, `${JSON.stringify(series, null, 2)}\n`, 'utf8');
  return dest;
}

function writeIndex(symbols) {
  const lines = [
    '/**',
    ' * Registry of mock PriceSeries fixtures. Generated by',
    ' * scripts/mocks/generate-price-fixtures.mjs — re-run the generator; do not edit by hand.',
    ' * Dev-only. The app runtime must not import this module (production must not bundle src/mocks/).',
    ' */',
    '',
    ...symbols.map((s) => `import ${s} from './${s}.json'`),
    '',
    'interface PriceBar {',
    '  t: number',
    '  o: number',
    '  h: number',
    '  l: number',
    '  c: number',
    '  v: number',
    '}',
    '',
    'interface PriceFlags {',
    '  lunchGap?: boolean',
    '  atCeiling?: boolean',
    '  atFloor?: boolean',
    '  unchanged?: boolean',
    '  noTrades?: boolean',
    '  tickBandCrossing?: boolean',
    '  penny?: boolean',
    '  firstDay?: boolean',
    '  exRights?: boolean',
    '  index?: boolean',
    '  holidayGap?: boolean',
    '  upcomVwapRef?: boolean',
    '}',
    '',
    'interface PriceSeries {',
    '  symbol: string',
    '  exchange: string',
    '  interval: string',
    '  tradingDate: string',
    '  bars: PriceBar[]',
    '  reference: number',
    '  ceiling: number | null',
    '  floor: number | null',
    '  tick: number | null',
    '  asOf: string',
    '  source: string',
    '  flags: PriceFlags',
    '  previousClose?: number',
    '  assumption?: string',
    '}',
    '',
    'const fixtures: { [symbol: string]: PriceSeries } = {',
    ...symbols.map((s) => `  ${s},`),
    '}',
    '',
    'function getPriceFixture(symbol: string | null | undefined): PriceSeries | null {',
    "  if (symbol == null || symbol === '') return null",
    '  return fixtures[String(symbol).toUpperCase()] || null',
    '}',
    '',
    'function listSymbols(): string[] {',
    '  return Object.keys(fixtures)',
    '}',
    '',
    'export type { PriceBar, PriceFlags, PriceSeries }',
    'export { fixtures, getPriceFixture, listSymbols }',
    '',
  ];
  const dest = path.join(OUT_DIR, 'index.ts');
  fs.writeFileSync(dest, lines.join('\n'), 'utf8');
  return dest;
}

function main() {
  fs.mkdirSync(OUT_DIR, { recursive: true });

  const series = [];

  // 1. VCB — normal HOSE, 1m, lunch gap, ATO + ATC. Ref is the 50-tick worked example.
  series.push(
    generateIntraday({
      symbol: 'VCB',
      exchange: 'HOSE',
      date: TRADING_DATE,
      ref: 23450,
      seed: seedFrom('VCB'),
      style: 'normal',
      previousClose: 23450,
      flags: { lunchGap: true },
    }),
  );

  // 2. SHS — normal HNX, 1m, lunch gap, ATC, ref is the HNX worked example.
  series.push(
    generateIntraday({
      symbol: 'SHS',
      exchange: 'HNX',
      date: TRADING_DATE,
      ref: 20000,
      seed: seedFrom('SHS'),
      style: 'normal',
      previousClose: 20000,
      flags: { lunchGap: true },
    }),
  );

  // 3. DST — UPCoM, 1m, no auction, last bar 15:00, reference = previous VWAP ≠ previous close (R4, R7.9).
  series.push(
    generateUpcomVwap({
      symbol: 'DST',
      date: TRADING_DATE,
      previousClose: 12300,
      vwap: 12100,
      seed: seedFrom('DST'),
    }),
  );

  // 4. VNINDEX — daily, no band or tick, holiday gap around Tết 2026.
  const indexDays = tradingDays('2026-01-15', '2026-03-13', TET_HOLIDAYS);
  series.push(
    generateDaily({
      symbol: 'VNINDEX',
      exchange: 'HOSE',
      days: indexDays,
      startRef: 1245.67,
      seed: seedFrom('VNINDEX'),
      flags: { index: true, holidayGap: true },
      isIndex: true,
    }),
  );

  // 5. CEIL — ceiling-locked (trần): last close = ceiling. Ref is the 16,900 worked example.
  series.push(
    generateIntraday({
      symbol: 'CEIL',
      exchange: 'HOSE',
      date: TRADING_DATE,
      ref: 16900,
      seed: seedFrom('CEIL'),
      style: 'ceiling',
      flags: { atCeiling: true },
    }),
  );

  // 6. FLOOR — floor-locked (sàn).
  series.push(
    generateIntraday({
      symbol: 'FLOOR',
      exchange: 'HOSE',
      date: TRADING_DATE,
      ref: 16900,
      seed: seedFrom('FLOOR'),
      style: 'floor',
      flags: { atFloor: true },
    }),
  );

  // 7. FLAT — unchanged: last close = reference.
  series.push(
    generateIntraday({
      symbol: 'FLAT',
      exchange: 'HOSE',
      date: TRADING_DATE,
      ref: 16900,
      seed: seedFrom('FLAT'),
      style: 'flat',
      flags: { unchanged: true },
    }),
  );

  // 8. NOTRD — HOSE, no trades all day: no bars, close displays as the reference (R7.4).
  series.push(
    emptyDay({
      symbol: 'NOTRD',
      exchange: 'HOSE',
      date: TRADING_DATE,
      ref: 23450,
      flags: { noTrades: true },
    }),
  );

  // 9. NOTRU — UPCoM, no trades. Next-day reference rule is unverified; we assume
  // the previous reference is kept (R7.4) and label that as an assumption.
  series.push(
    emptyDay({
      symbol: 'NOTRU',
      exchange: 'UPCOM',
      date: TRADING_DATE,
      ref: 12100,
      previousClose: 12300,
      flags: { noTrades: true },
      assumption:
        'UPCoM with no trades: the next day\'s reference rule is unverified; this fixture assumes the previous reference is kept (Researcher spec R7.4).',
    }),
  );

  // 10. CROSS — HOSE tick-band crossing: ref 9,950, trades above 10,000 (R7.5).
  series.push(
    generateIntraday({
      symbol: 'CROSS',
      exchange: 'HOSE',
      date: TRADING_DATE,
      ref: 9950,
      seed: seedFrom('CROSS'),
      style: 'cross',
      flags: { tickBandCrossing: true },
    }),
  );

  // 11. PENNY — HOSE ref 100, ceiling 110, floor 90 (R3.2 / R7.6).
  series.push(
    generateIntraday({
      symbol: 'PENNY',
      exchange: 'HOSE',
      date: TRADING_DATE,
      ref: 100,
      seed: seedFrom('PENNY'),
      style: 'penny',
      flags: { penny: true },
    }),
  );

  // 12. IPO — first listing day, HOSE ±20% band, no previous-day history (R7.7).
  series.push(
    generateIntraday({
      symbol: 'IPO',
      exchange: 'HOSE',
      date: TRADING_DATE,
      ref: 50000,
      special: true,
      seed: seedFrom('IPO'),
      style: 'normal',
      flags: { firstDay: true },
    }),
  );

  // 13. EXR — ex-rights: reference drops versus previous close; the daily series
  // shows a gap that is not a price move (R7.8).
  const exDays = tradingDays('2026-11-05', '2026-11-12');
  series.push(
    generateExRights({
      symbol: 'EXR',
      exchange: 'HOSE',
      days: exDays,
      previousClose: 25000,
      newRef: 24000,
      seed: seedFrom('EXR'),
    }),
  );

  const written = series.map(writeSeries);
  writeIndex(series.map((s) => s.symbol));

  for (const s of series) {
    const n = s.bars.length;
    const last = n ? s.bars[n - 1].c : '(no bars)';
    console.log(
      `${s.symbol.padEnd(8)} ${s.exchange.padEnd(6)} ${s.interval}  bars=${String(n).padStart(4)}  ref=${s.reference}  ceil=${s.ceiling}  floor=${s.floor}  lastC=${last}`,
    );
  }
  console.log(`Wrote ${written.length} fixtures + index.ts to ${OUT_DIR}`);
}

main();
