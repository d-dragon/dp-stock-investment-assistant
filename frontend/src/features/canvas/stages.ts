/**
 * Lifecycle stage mark for S1-D5.
 * The mark is not a Decision record. Nothing here writes storage or calls the network.
 */

export type StageId = 'insights' | 'thesis' | 'decision' | 'portfolio'
export type TrackSide = 'sandbox' | 'portfolio'

export const STAGES: readonly StageId[] = ['insights', 'thesis', 'decision', 'portfolio']

export function trackForStage(stage: StageId): TrackSide {
  return stage === 'decision' || stage === 'portfolio' ? 'portfolio' : 'sandbox'
}

export function stageForTrack(track: TrackSide, current: StageId): StageId {
  return trackForStage(current) === track ? current : track === 'portfolio' ? 'decision' : 'insights'
}

/** Entering Track B from Track A asks before the mark moves. */
export function needsGate(from: StageId, to: StageId): boolean {
  return trackForStage(to) === 'portfolio' && trackForStage(from) === 'sandbox'
}

/** Leaving Track B asks before the mark moves back. */
export function needsReturn(from: StageId, to: StageId): boolean {
  return trackForStage(from) === 'portfolio' && trackForStage(to) === 'sandbox'
}

export function stepStage(current: StageId, direction: -1 | 1): StageId {
  const index = STAGES.indexOf(current)
  const next = Math.min(STAGES.length - 1, Math.max(0, index + direction))
  return STAGES[next] ?? current
}
