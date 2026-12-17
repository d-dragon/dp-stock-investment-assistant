import { readFileSync, readdirSync, statSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { describe, expect, it } from 'vitest'
import * as chart from './index'

const libName = 'lightweight-' + 'charts'
const otherLib = 'chart' + '.js'
const priceLine = 'createPrice' + 'Line'
const src = join(dirname(fileURLToPath(import.meta.url)), '../..')

function sourceFiles(dir: string): string[] {
  if (!statSync(dir, { throwIfNoEntry: false })?.isDirectory()) return []
  const found: string[] = []
  for (const entry of readdirSync(dir)) {
    const path = join(dir, entry)
    if (statSync(path).isDirectory()) found.push(...sourceFiles(path))
    else if (/\.(ts|tsx|js|jsx)$/.test(entry)) found.push(path)
  }
  return found
}

describe('chart engine seam', () => {
  it('loads the price engine through one dynamic import', () => {
    expect(typeof chart.loadChartEngine).toBe('function')
    const engineFile = join(src, 'platform/chart/lightweightEngine.ts')
    const engineSrc = readFileSync(engineFile, 'utf8')
    expect(engineSrc).toContain('import(')
    expect(engineSrc).toContain(libName)
    expect(engineSrc).not.toContain(priceLine)

    const mentions = sourceFiles(src).filter((file) => readFileSync(file, 'utf8').includes(libName))
    expect(mentions).toEqual([engineFile])

    for (const file of sourceFiles(join(src, 'features')).concat(sourceFiles(join(src, 'app')))) {
      const text = readFileSync(file, 'utf8')
      expect(text).not.toContain(libName)
      expect(text).not.toContain(otherLib)
    }
  })
})
