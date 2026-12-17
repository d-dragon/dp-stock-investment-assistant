import { readFileSync, readdirSync, statSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { describe, expect, it } from 'vitest'
import { priceHandlers } from '../../mocks/market/prices'
import { server } from '../../test/msw/handlers'
import { loadPriceSeries } from './marketPrices'

const src = join(dirname(fileURLToPath(import.meta.url)), '../..')
const pricePath = '/api/market/' + 'prices'

function productionSources(path: string): string[] {
  if (!statSync(path, { throwIfNoEntry: false })) return []
  if (statSync(path).isFile()) return [path]
  const found: string[] = []
  for (const entry of readdirSync(path)) {
    const child = join(path, entry)
    if (statSync(child).isDirectory()) found.push(...productionSources(child))
    else if (/\.(ts|tsx)$/.test(entry) && !entry.endsWith('.test.ts') && !entry.endsWith('.test.tsx')) found.push(child)
  }
  return found
}

describe('loadPriceSeries', () => {
  it('returns the stored mock series for any letter case', async () => {
    server.use(...priceHandlers)
    const upper = await loadPriceSeries('VCB')
    expect(upper.source).toBe('mock')
    expect(upper.reference).toBe(23450)
    expect(upper.ceiling).toBe(25050)
    expect(upper.floor).toBe(21850)
    const lower = await loadPriceSeries('vcb')
    expect(lower.source).toBe('mock')
    expect(lower.reference).toBe(upper.reference)
    expect(lower.ceiling).toBe(upper.ceiling)
    expect(lower.floor).toBe(upper.floor)
  })

  it('rejects an unknown symbol with 404', async () => {
    server.use(...priceHandlers)
    await expect(loadPriceSeries('NOPE')).rejects.toMatchObject({ status: 404 })
  })

  it('keeps the price path off the shared client and the app runtime', () => {
    expect(readFileSync(join(src, 'platform/api/client.ts'), 'utf8')).not.toContain(pricePath)
    expect(readFileSync(join(src, 'mocks/handlers.ts'), 'utf8')).not.toContain(pricePath)
    expect(readFileSync(join(src, 'mocks/browser.ts'), 'utf8')).toContain('priceHandlers')
    expect(readFileSync(join(src, '../vite.config.ts'), 'utf8')).toContain(pricePath)
    for (const file of productionSources(join(src, 'app')).concat(productionSources(join(src, 'main.tsx')))) {
      const text = readFileSync(file, 'utf8')
      expect(text).not.toMatch(/from\s+['"][^'"]*mocks\/market/)
      expect(text).not.toMatch(/import\(\s*['"][^'"]*mocks\/market/)
    }
  })
})
