import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { describe, expect, it } from 'vitest'

const src = join(dirname(fileURLToPath(import.meta.url)), '..')
const frontend = join(src, '..')

function storyFiles(dir: string): string[] {
  if (!existsSync(dir)) return []
  const found: string[] = []
  for (const entry of readdirSync(dir)) {
    const path = join(dir, entry)
    if (statSync(path).isDirectory()) found.push(...storyFiles(path))
    else if (entry.endsWith('.stories.tsx')) found.push(path)
  }
  return found
}

describe('design-lab catalogue', () => {
  it('keeps the locked layout story in the live catalogue', () => {
    const story = join(frontend, 'design-lab/S1-D1/OptionD.stories.tsx')
    expect(existsSync(story)).toBe(true)
    const text = readFileSync(story, 'utf8')
    expect(text).toContain('ZoneLayout/S1-D1')
    expect(text).toMatch(/export const Final1920\b/)
    expect(text).toMatch(/export const Final1440x768\b/)
    expect(text).toMatch(/export const Final1920Bone\b/)
    expect(existsSync(join(frontend, 'design-lab/S1-D1/shared.tsx'))).toBe(true)
    expect(existsSync(join(frontend, 'design-lab/S1-D1/optionD'))).toBe(true)

    expect(existsSync(join(frontend, 'design-lab/figma/locked/S1-D1.r1.lock.json'))).toBe(true)
    expect(existsSync(join(frontend, 'design-lab/figma/s1d1-optionD.final.hifi.json'))).toBe(true)
    expect(readFileSync(join(frontend, '.storybook/main.ts'), 'utf8')).toContain('design-lab/**/*.stories.tsx')

    for (const file of storyFiles(src)) {
      expect(readFileSync(file, 'utf8')).not.toContain('ZoneLayout/S1-D1')
    }
  })
})
