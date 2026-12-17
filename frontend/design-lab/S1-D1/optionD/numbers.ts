import { fmt } from '../../../src/platform/format/format'

/** Board format: dot decimal, comma grouping. Sign uses the same minus as fmt. */
export function boardDecimal(value: number, digits: number): string {
  const negative = value < 0
  const factor = 10 ** digits
  const rounded = Math.round((Math.abs(value) + Number.EPSILON) * factor) / factor
  const [whole, fraction = ''] = rounded.toFixed(digits).split('.')
  const grouped = whole.replace(/\B(?=(\d{3})+(?!\d))/g, ',')
  const body = `${grouped}.${fraction}`
  return negative ? `−${body}` : body
}

export function unsignedPct(value: number): string {
  return fmt.pct(Math.abs(value)).replace(/^[+−-]/u, '')
}

export function signedVolume(value: number): string {
  const body = fmt.volume(Math.abs(value))
  if (value > 0) return `+${body}`
  if (value < 0) return `−${body}`
  return body
}
