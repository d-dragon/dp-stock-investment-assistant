/**
 * Stage order and mock figures for Option D.
 * Price, day change, and the volume comparison come from the VCB fixture.
 * Foreign flow, room, P/E, and P/B are fixed sample numbers.
 * The fixture is one session of 1-minute bars, so "20D avg" is the mean of the
 * last 20 bars in that session, not twenty daily sessions.
 */
import { chartBars, percent } from '../shared'
import { t, type EnKey } from './strings.en'

export type StageId = 'insights' | 'thesis' | 'decision' | 'portfolio'

export const STAGES: readonly StageId[] = ['insights', 'thesis', 'decision', 'portfolio']

const STAGE_KEY: Record<StageId, EnKey> = {
  insights: 'stageInsights',
  thesis: 'stageThesis',
  decision: 'stageDecision',
  portfolio: 'stagePortfolio',
}

export function stageName(stage: StageId): string {
  return t(STAGE_KEY[stage])
}

export function emptyCopy(stage: StageId): string {
  if (stage === 'thesis') return t('emptyThesis')
  if (stage === 'decision') return t('emptyDecision')
  if (stage === 'portfolio') return t('emptyPortfolio')
  return ''
}

/** The track follows the stage: Insights and Thesis are Track A, Decision and Portfolio are Track B. */
export function isTrackB(stage: StageId): boolean {
  return STAGES.indexOf(stage) >= 2
}

/** Entering Decision or Portfolio from Insights or Thesis needs the gate. */
export function needsGate(from: StageId, to: StageId): boolean {
  return isTrackB(to) && !isTrackB(from)
}

/** Moving back from Decision or Portfolio to Insights or Thesis asks for a light confirmation. */
export function needsReturn(from: StageId, to: StageId): boolean {
  return isTrackB(from) && !isTrackB(to)
}

const volumeWindow = chartBars.slice(-20)
const volumeSum = volumeWindow.reduce((sum, bar) => sum + bar.v, 0)

export const lastVolume = chartBars[chartBars.length - 1]?.v ?? 0
export const avgVolume20 = volumeWindow.length === 0 ? 0 : volumeSum / volumeWindow.length

/** Fixed sample, not derived from the fixture. */
export const SAMPLE_FOREIGN_NET = 128_500_000
export const SAMPLE_ROOM_LEFT = 0.452
export const SAMPLE_PE = 15.2
export const SAMPLE_PB = 2.4

export type ChartKind = 'close' | 'volume' | 'flow' | 'peers' | 'earnings'

export const CLOSE_COUNT = 30
export const VOLUME_COUNT = 30

export const FLOW = [
  { label: 'T2', foreign: 32, proprietary: 18, retail: 50 },
  { label: 'T3', foreign: 28, proprietary: 24, retail: 48 },
  { label: 'T4', foreign: 41, proprietary: 15, retail: 44 },
  { label: 'T5', foreign: 22, proprietary: 31, retail: 47 },
  { label: 'T6', foreign: 36, proprietary: 14, retail: 50 },
] as const

export const PEER_SAMPLES = [
  { symbol: 'BID', change: -0.0042 },
  { symbol: 'CTG', change: 0.0061 },
  { symbol: 'TCB', change: -0.0114 },
  { symbol: 'MBB', change: 0.0088 },
  { symbol: 'ACB', change: 0 },
] as const

export function peerBoard(symbol: string): readonly { symbol: string; change: number }[] {
  return [{ symbol, change: percent }, ...PEER_SAMPLES]
}

/** Last four quarters, tỷ đồng. Fixed sample. */
export const EARNINGS = [
  { quarter: 'Q4/2025', value: 8.2 },
  { quarter: 'Q1/2026', value: 7.9 },
  { quarter: 'Q2/2026', value: 8.6 },
  { quarter: 'Q3/2026', value: 9.1 },
] as const

export type QueueStatus = 'queued' | 'parsing' | 'mapping' | 'ready' | 'failed'
export type QueueSource = 'user' | 'agent'
export type FetchKind = 'prices' | 'financials' | 'foreign' | 'news'
export type MapField = 'time' | 'price' | 'volume' | 'symbol' | 'ignore'

export interface QueueItem {
  id: string
  status: QueueStatus
  source: QueueSource
  symbol: string
  rows: number
}

export const SEED_QUEUE: readonly QueueItem[] = [
  { id: 'q1', status: 'queued', source: 'user', symbol: 'VCB', rows: 240 },
  { id: 'q2', status: 'parsing', source: 'agent', symbol: 'VCB', rows: 1800 },
  { id: 'q3', status: 'mapping', source: 'user', symbol: 'FPT', rows: 64 },
  { id: 'q4', status: 'ready', source: 'user', symbol: 'BID', rows: 320 },
  { id: 'q5', status: 'failed', source: 'agent', symbol: 'HPG', rows: 0 },
]

// Sample values are raw user-file values as they appear in the source file, not formatted UI output.
export const MAPPING_ROWS: readonly { id: string; source: string; sample: string; field: MapField }[] = [
  { id: 'date', source: 'Ngày', sample: '12/11/2026, 11/11/2026', field: 'time' },
  { id: 'price', source: 'Giá', sample: '23.450, 23.700', field: 'price' },
  { id: 'volume', source: 'Khối lượng', sample: '1,284,000, 980,000', field: 'volume' },
]

const STATUS_KEY: Record<QueueStatus, EnKey> = {
  queued: 'statusQueued',
  parsing: 'statusParsing',
  mapping: 'statusMapping',
  ready: 'statusReady',
  failed: 'statusFailed',
}

const SOURCE_KEY: Record<QueueSource, EnKey> = {
  user: 'sourceUser',
  agent: 'sourceAi',
}

const FIELD_KEY: Record<MapField, EnKey> = {
  time: 'fieldTime',
  price: 'fieldPrice',
  volume: 'fieldVolume',
  symbol: 'fieldSymbol',
  ignore: 'fieldIgnore',
}

export const MAP_FIELDS: readonly MapField[] = ['time', 'price', 'volume', 'symbol', 'ignore']

export function statusLabel(status: QueueStatus): string {
  return t(STATUS_KEY[status])
}

export function sourceLabel(source: QueueSource): string {
  return t(SOURCE_KEY[source])
}

export function fieldLabel(field: MapField): string {
  return t(FIELD_KEY[field])
}
