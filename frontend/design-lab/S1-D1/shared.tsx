/**
 * Shared W2b sample for the S1-D1 zone layouts.
 * The price fixtures include VCB and do not include VNM. Every option uses VCB.json.
 * Fixture `source` is "mock". This lab does not add a fixture.
 */
import { useId, type CSSProperties, type ReactNode } from 'react'
import vcb from '../../src/mocks/market/fixtures/prices/VCB.json'
import { Delta } from '../../src/design-system/patterns/Delta/Delta'
import { PriceCell } from '../../src/design-system/patterns/PriceCell/PriceCell'
import type { ZoneState } from '../../src/design-system/patterns/ZoneFrame'
import { fmt } from '../../src/platform/format/format'
import { t } from '../../src/platform/i18n/t'

export interface LayoutProps {
  state: ZoneState
  /** Keeps region names unique when the compare story stacks every option. */
  scope: string
}

export interface PriceBar {
  t: number
  o: number
  h: number
  l: number
  c: number
  v: number
}

export const UI_FONT = '"Be Vietnam Pro", sans-serif'
export const MONO_FONT = '"IBM Plex Mono", ui-monospace, monospace'

const lastBar = vcb.bars.at(-1)
if (lastBar === undefined) {
  throw new Error('VCB fixture has no bars')
}

export const symbol = vcb.symbol
export const reference = vcb.reference
export const ceiling = vcb.ceiling
export const floor = vcb.floor
/** Last bar close. Change is close minus the fixture reference. */
export const lastClose = lastBar.c
export const change = lastClose - reference
export const percent = reference === 0 ? 0 : change / reference
/** Last 60 session bars. The chart placeholder draws only this window. */
export const chartBars = vcb.bars.slice(-60) as PriceBar[]

export const INSIGHT_COPY =
  'Phiên mẫu đóng cửa trên giá tham chiếu. Đoạn này minh hoạ bố cục, chưa phải nhận định đã kiểm chứng.'

export const EVIDENCE: readonly { title: string; body: string }[] = [
  { title: 'Bằng chứng 1', body: 'Khối lượng mẫu dồn về đầu phiên và ATC.' },
  { title: 'Bằng chứng 2', body: 'Giá trong ngày nằm giữa sàn và trần.' },
  { title: 'Bằng chứng 3', body: 'Chuỗi này chỉ để dựng khung bố cục.' },
  { title: 'Bằng chứng 4', body: 'Ô mẫu cho lưới hai cột của studio.' },
]

const shellFont: CSSProperties = {
  color: 'var(--surface-text)',
  fontFamily: UI_FONT,
  fontSize: 13,
  lineHeight: '20px',
}

export const captionStyle: CSSProperties = {
  color: 'var(--surface-text2)',
  fontSize: 11,
  lineHeight: '16px',
}

const tagStyle: CSSProperties = {
  border: '1px solid var(--surface-line)',
  color: 'var(--surface-text)',
  fontSize: 11,
  lineHeight: '16px',
  padding: '2px 6px',
  flexShrink: 0,
}

const headingStyle: CSSProperties = {
  color: 'var(--surface-text)',
  fontSize: 18,
  lineHeight: '26px',
  fontWeight: 400,
}

const cardTitleStyle: CSSProperties = {
  color: 'var(--surface-text)',
  fontSize: 13,
  lineHeight: '20px',
  fontWeight: 400,
}

export function FocusStyles() {
  return (
    <style>{`
      .s1d1, .s1d1 * { box-sizing: border-box; }
      .s1d1 p, .s1d1 h2, .s1d1 h3, .s1d1 ol { margin: 0; }
      .s1d1 button {
        font-family: "Be Vietnam Pro", sans-serif;
        font-size: 13px;
        line-height: 20px;
        color: var(--surface-text);
        background: var(--surface-card);
        border: 1px solid var(--surface-line);
        padding: 8px 12px;
      }
      .s1d1 button:focus-visible,
      .s1d1 summary:focus-visible {
        outline: 2px solid var(--accent);
        outline-offset: 2px;
      }
      .s1d1 button[aria-pressed='true'],
      .s1d1 button[aria-selected='true'] {
        border-color: var(--accent);
        box-shadow: inset 0 -2px 0 var(--accent);
      }
      .s1d1-chart-strip {
        border: 1px solid var(--surface-line);
        border-radius: 8px;
        background: var(--surface-bg);
      }
      .s1d1-chart-strip summary {
        color: var(--surface-text);
        font-family: "Be Vietnam Pro", sans-serif;
        font-size: 13px;
        line-height: 20px;
        padding: 8px 12px;
      }
      .s1d1-chart-strip[open] {
        height: 320px;
        display: flex;
        flex-direction: column;
      }
      .s1d1-chart-strip[open] .s1d1-chart-body {
        flex: 1 1 auto;
        min-height: 0;
      }
    `}</style>
  )
}

export function Tag({ children }: { children: string }) {
  return <span style={tagStyle}>{children}</span>
}

/** Dashed edge and visible label. There is no --ai-* token; the edge matches surface.text2. */
export function AiBlock({ children }: { children: ReactNode }) {
  return (
    <div
      data-origin="ai"
      style={{
        border: '1px dashed var(--surface-text2)',
        color: 'var(--surface-text)',
        display: 'flex',
        flexDirection: 'column',
        gap: 4,
        padding: 8,
      }}
    >
      <p style={captionStyle}>{t('ai.suggested')}</p>
      {children}
    </div>
  )
}

export function TrackMarker() {
  return (
    <span
      style={{
        alignItems: 'center',
        border: '2px solid var(--accent)',
        display: 'inline-flex',
        flexShrink: 0,
        gap: 8,
        padding: '4px 8px',
      }}
    >
      <span
        aria-hidden="true"
        style={{
          background: 'var(--accent)',
          borderRadius: 8,
          display: 'inline-block',
          height: 8,
          width: 8,
        }}
      />
      <span style={{ fontFamily: MONO_FONT }}>A</span>
      <span>Sandbox nghiên cứu</span>
    </span>
  )
}

export function ZoneLabel({ children }: { children: string }) {
  return <span style={{ color: 'var(--surface-text)' }}>{children}</span>
}

export function LifecycleFrame() {
  const captionId = useId()
  const stages = [1, 2, 3, 4]
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
      <p id={captionId} style={captionStyle}>
        Vòng đời: chưa có giai đoạn
      </p>
      <ol
        aria-labelledby={captionId}
        style={{ display: 'flex', flexDirection: 'column', gap: 8, listStyle: 'none', padding: 0 }}
      >
        {stages.map((stage) => (
          <li
            key={stage}
            style={{
              background: 'var(--surface-bg)',
              border: '1px solid var(--surface-line)',
              color: 'var(--surface-text2)',
              fontFamily: MONO_FONT,
              padding: '8px 12px',
            }}
          >
            {stage}
          </li>
        ))}
      </ol>
    </div>
  )
}

function BandChip({ label, value }: { label: string; value: number }) {
  return (
    <span style={{ alignItems: 'center', display: 'inline-flex', gap: 4 }}>
      <span style={captionStyle}>{label}</span>
      <span style={{ fontFamily: MONO_FONT }}>
        <PriceCell value={value} reference={reference} ceiling={ceiling} floor={floor} />
      </span>
    </span>
  )
}

export function Quote() {
  return (
    <div style={{ alignItems: 'center', display: 'flex', flexWrap: 'nowrap', gap: 12, minWidth: 0 }}>
      <span style={{ fontFamily: MONO_FONT }}>{symbol}</span>
      <span style={{ fontFamily: MONO_FONT }}>
        <PriceCell value={lastClose} reference={reference} ceiling={ceiling} floor={floor} />
      </span>
      <span style={{ fontFamily: MONO_FONT }}>
        <Delta change={change} percent={percent} />
      </span>
      <span style={{ alignItems: 'center', display: 'inline-flex', flexWrap: 'wrap', gap: 8 }}>
        <BandChip label="TC" value={reference} />
        <BandChip label="Trần" value={ceiling} />
        <BandChip label="Sàn" value={floor} />
      </span>
    </div>
  )
}

export function TopBar({ scope }: { scope: string }) {
  return (
    <section
      aria-label={`${scope}: Z2 Thanh trên`}
      style={{
        ...shellFont,
        alignItems: 'center',
        display: 'flex',
        flex: 1,
        gap: 12,
        minWidth: 0,
        padding: '0 12px',
        width: '100%',
      }}
    >
      <ZoneLabel>Z2 Thanh trên</ZoneLabel>
      <Quote />
      <span style={{ marginLeft: 'auto' }}>
        <TrackMarker />
      </span>
    </section>
  )
}

export function LifecycleZone({ scope, padding }: { scope: string; padding: number }) {
  return (
    <section
      aria-label={`${scope}: Z1 Vòng đời`}
      style={{ ...shellFont, display: 'flex', flexDirection: 'column', gap: 8, padding }}
    >
      <ZoneLabel>Z1 Vòng đời</ZoneLabel>
      <LifecycleFrame />
    </section>
  )
}

export function AssistantZone({ scope, padding }: { scope: string; padding: number }) {
  return (
    <section
      aria-label={`${scope}: Z4 Trợ lý`}
      style={{ ...shellFont, display: 'flex', flexDirection: 'column', gap: 8, padding }}
    >
      <ZoneLabel>Z4 Trợ lý</ZoneLabel>
      <p>Trợ lý giải thích và soạn thảo. Quyết định vẫn là của nhà đầu tư.</p>
      <AiBlock>
        <span style={{ alignItems: 'center', display: 'flex', flexWrap: 'wrap', gap: 8 }}>
          <span>Bạn có thể hỏi về phiên mẫu của VCB khi luồng thật được nối.</span>
          <Tag>Nội dung mẫu</Tag>
        </span>
      </AiBlock>
    </section>
  )
}

export function InsightBody() {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
      <div style={{ alignItems: 'center', display: 'flex', flexWrap: 'wrap', gap: 8 }}>
        <h2 style={headingStyle}>Nhận định</h2>
        <Tag>Nội dung mẫu</Tag>
      </div>
      <AiBlock>
        <p>{INSIGHT_COPY}</p>
      </AiBlock>
    </div>
  )
}

export function EvidenceList({ count, layout }: { count: 3 | 4; layout: 'cards' | 'rows' | 'tiles' }) {
  const items = EVIDENCE.slice(0, count)
  const grid: CSSProperties =
    layout === 'rows'
      ? { display: 'flex', flexDirection: 'column', gap: 8 }
      : {
          display: 'grid',
          gap: layout === 'cards' ? 8 : 12,
          gridTemplateColumns: layout === 'tiles' ? '1fr 1fr' : 'repeat(3, minmax(0, 1fr))',
        }
  return (
    <div style={grid}>
      {items.map((item) => (
        <AiBlock key={item.title}>
          <div style={{ alignItems: 'center', display: 'flex', flexWrap: 'wrap', gap: 8 }}>
            <h3 style={cardTitleStyle}>{item.title}</h3>
            <Tag>Nội dung mẫu</Tag>
          </div>
          <p>{item.body}</p>
        </AiBlock>
      ))}
    </div>
  )
}

/** Stage move sits in Z3. It has no handler: it is not a Decision gate and the chart does not yield. */
export function ContinueButton() {
  return (
    <button type="button" style={{ alignSelf: 'flex-start' }}>
      Tiếp tục tới Luận điểm
    </button>
  )
}

export const flushCell: CSSProperties = {
  background: 'var(--surface-card)',
  boxShadow: 'inset -1px -1px 0 var(--surface-line)',
  minHeight: 0,
  minWidth: 0,
}

export function flushShell(columns: string, rows: string): CSSProperties {
  return {
    ...shellFont,
    background: 'var(--surface-bg)',
    boxShadow: 'inset 1px 1px 0 var(--surface-line)',
    display: 'grid',
    gridTemplateColumns: columns,
    gridTemplateRows: rows,
    width: 1440,
  }
}

export const studioCard: CSSProperties = {
  background: 'var(--surface-card)',
  border: '1px solid var(--surface-line)',
  borderRadius: 12,
  minWidth: 0,
  padding: 16,
}
