import { describe, expect, it } from 'vitest'
import { needsGate, needsReturn, stepStage, trackForStage } from './stages'

describe('S1-D5 stage mark', () => {
  it('S1-D5 moves inside Track A without a gate', () => {
    expect(needsGate('insights', 'thesis')).toBe(false)
    expect(trackForStage('thesis')).toBe('sandbox')
    expect(stepStage('insights', 1)).toBe('thesis')
  })

  it('S1-D5 asks before crossing into or out of Track B', () => {
    expect(needsGate('thesis', 'decision')).toBe(true)
    expect(needsReturn('decision', 'thesis')).toBe(true)
    expect(needsGate('decision', 'portfolio')).toBe(false)
  })
})
