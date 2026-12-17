import { fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import { delay, http, HttpResponse } from 'msw'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { MemoryRouter } from 'react-router-dom'
import { getPriceFixture } from '../../mocks/market/fixtures/prices'
import { priceHandlers } from '../../mocks/market/prices'
import { fmt } from '../../platform/format/format'
import { localeSettings } from '../../platform/format/localeSettings'
import { t } from '../../platform/i18n/t'
import { server } from '../../test/msw/handlers'
import { DockedWorkbench } from './DockedWorkbench'
import type { TrackId } from '../../platform/workspace'

const setSeries = vi.fn()
const mount = vi.fn()
const destroy = vi.fn()
const engine = {
  mount,
  setSeries,
  setRange: vi.fn(),
  resize: vi.fn(),
  destroy,
}

function candleClock(unixSeconds: number): string {
  const parts = new Intl.DateTimeFormat(localeSettings.locale, {
    timeZone: localeSettings.timeZone,
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
  }).formatToParts(new Date(unixSeconds * 1000))
  const hour = parts.find((part) => part.type === 'hour')?.value ?? ''
  const minute = parts.find((part) => part.type === 'minute')?.value ?? ''
  return `${hour}:${minute}`
}

function renderDock(overrides: { symbol?: string | null; track?: TrackId; width?: number } = {}) {
  const symbol = 'symbol' in overrides ? overrides.symbol ?? null : 'VCB'
  return render(
    <MemoryRouter>
      <DockedWorkbench
        symbol={symbol}
        track={overrides.track ?? 'sandbox'}
        width={overrides.width ?? 1920}
        denied={false}
        insight={<p>insight</p>}
        companion={<p>companion</p>}
        chartEngine={engine}
      />
    </MemoryRouter>,
  )
}

describe('docked chart', () => {
  beforeEach(() => {
    setSeries.mockClear()
    mount.mockClear()
    destroy.mockClear()
    engine.setRange.mockClear()
  })

  it('draws the mock series for the active symbol and leaves the bars alone when a pill is pressed', async () => {
    server.use(...priceHandlers)
    const fixture = getPriceFixture('VCB')
    if (!fixture) throw new Error('missing VCB fixture')
    const last = fixture.bars[fixture.bars.length - 1]
    if (!last) throw new Error('missing last bar')

    renderDock()
    const chart = screen.getByRole('region', { name: t('shell.chart') })
    expect(within(chart).getByText(t('shell.sample'))).toBeTruthy()
    expect(screen.getByRole('button', { name: t('shell.range.3m') }).getAttribute('aria-pressed')).toBe('true')

    await screen.findByText(fixture.exchange)
    expect(screen.getAllByText(fixture.symbol).length).toBeGreaterThan(0)
    expect(screen.getAllByText(fmt.price(last.c)).length).toBeGreaterThan(0)
    expect(document.body.textContent).toContain(t('shell.chart.today'))
    expect(document.body.textContent).toContain(fmt.change(last.c - (fixture.previousClose ?? last.o)))
    expect(screen.getByRole('button', { name: t('shell.chart.candle') })).toBeTruthy()
    expect(screen.getByRole('button', { name: t('shell.chart.line') })).toBeTruthy()

    const row = document.querySelector('[data-ohlc]')
    expect(row?.textContent).toContain(fixture.symbol)
    expect(row?.textContent).toContain(fixture.interval)
    expect(row?.textContent).toContain(fmt.price(last.o))
    expect(row?.textContent).toContain(fmt.price(last.h))
    expect(row?.textContent).toContain(fmt.price(last.l))
    expect(row?.textContent).toContain(fmt.price(last.c))
    expect(row?.textContent).toContain(`${t('shell.chart.candle')} ${candleClock(last.t)}`)
    expect(row?.textContent).toContain(fmt.change(last.c - last.o))
    expect(document.body.textContent ?? '').not.toMatch(/Trần|Sàn/)

    await waitFor(() => expect(setSeries).toHaveBeenCalled())
    const plotted = setSeries.mock.calls.at(-1)
    expect(plotted?.[0]).toEqual(fixture.bars)
    expect(plotted?.[1]).toEqual(fixture.bars.map((bar) => ({ t: bar.t, v: bar.v })))

    fireEvent.click(screen.getByRole('button', { name: t('shell.range.1d') }))
    expect(screen.getByRole('button', { name: t('shell.range.1d') }).getAttribute('aria-pressed')).toBe('true')
    const afterPill = setSeries.mock.calls.at(-1)
    expect(afterPill?.[0]).toEqual(fixture.bars)
    expect(afterPill?.[1]).toEqual(fixture.bars.map((bar) => ({ t: bar.t, v: bar.v })))

    fireEvent.click(screen.getByRole('button', { name: t('shell.hideChart') }))
    const restore = screen.getByRole('button', { name: t('shell.showChart') })
    expect(restore.textContent).toContain(fixture.symbol)
    fireEvent.click(restore)
    expect(screen.getByRole('button', { name: t('shell.hideChart') })).toBeTruthy()
  }, 15000)

  it('shows an icon and a label for an empty symbol and does not plot bars', async () => {
    renderDock({ symbol: null })
    const status = await screen.findByText(t('shell.chart.empty'))
    expect(status.closest('p')?.querySelector('[data-icon]')).toBeTruthy()
    expect(setSeries.mock.calls.every((call) => call[0].length === 0)).toBe(true)
  })

  it('shows an icon and a label while the series is loading and does not plot bars', async () => {
    server.use(
      http.get('/api/market/prices/:symbol', async () => {
        await delay('infinite')
        return HttpResponse.json({})
      }),
    )
    renderDock()
    const status = await screen.findByText(t('shell.chart.loading'))
    expect(status.closest('p')?.querySelector('[data-icon]')).toBeTruthy()
    expect(setSeries.mock.calls.every((call) => call[0].length === 0)).toBe(true)
  })

  it('clears a plotted series when the next symbol is unknown', async () => {
    server.use(...priceHandlers)
    const view = renderDock()
    await screen.findByText('HOSE')
    await waitFor(() => expect(setSeries.mock.calls.some((call) => call[0].length > 0)).toBe(true))

    view.rerender(
      <MemoryRouter>
        <DockedWorkbench
          symbol="NOPE"
          track="sandbox"
          width={1920}
          denied={false}
          insight={<p>insight</p>}
          companion={<p>companion</p>}
          chartEngine={engine}
        />
      </MemoryRouter>,
    )
    const status = await screen.findByText(t('shell.chart.error'))
    expect(status.closest('p')?.querySelector('[data-icon]')).toBeTruthy()
    await waitFor(() => {
      const last = setSeries.mock.calls.at(-1)
      expect(last?.[0]).toEqual([])
    })
  })

  it('shows an icon and a label for an unknown symbol and does not plot bars', async () => {
    server.use(...priceHandlers)
    renderDock({ symbol: 'NOPE' })
    const status = await screen.findByText(t('shell.chart.error'))
    expect(status.closest('p')?.querySelector('[data-icon]')).toBeTruthy()
    expect(setSeries.mock.calls.every((call) => call[0].length === 0)).toBe(true)
  })

  it('does not mount the engine on Track B', async () => {
    server.use(...priceHandlers)
    renderDock({ track: 'portfolio', symbol: 'VCB' })
    await waitFor(() => expect(screen.getByRole('main')).toBeTruthy())
    expect(mount).not.toHaveBeenCalled()
  })
})
