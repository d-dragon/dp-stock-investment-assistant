import { fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import { RouterProvider } from 'react-router-dom'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { priceHandlers } from '../../mocks/market/prices'
import { t } from '../../platform/i18n/t'
import { server } from '../../test/msw/handlers'
import { AppProviders } from '../providers'
import { createTestRouter } from '../routes'

vi.mock('../../platform/chart', () => ({
  loadChartEngine: async () => ({
    mount() {},
    setSeries() {},
    setRange() {},
    resize() {},
    destroy() {},
  }),
}))

const lead = 'Khối ngoại mua ròng VCB trong phiên mẫu.'
const cards = [
  'Giá đóng cửa',
  'Khối lượng khớp',
  'Cơ cấu dòng tiền',
  'Nhóm cổ phiếu cùng ngành',
  'Lợi nhuận bốn quý',
]
const kpis = ['Price', 'Day %', 'Vol / 20D avg', 'Foreign net', 'Foreign room left', 'P/E', 'P/B']

function renderShell() {
  return render(
    <AppProviders>
      <RouterProvider router={createTestRouter('/sandbox/VCB')} />
    </AppProviders>,
  )
}

describe('insight studio', () => {
  beforeEach(() => {
    Object.defineProperty(window, 'innerWidth', { configurable: true, value: 1920 })
    sessionStorage.clear()
    server.use(...priceHandlers)
  })

  it('shows the sample studio landmarks on the insights workspace', async () => {
    renderShell()
    const insight = await screen.findByRole('region', { name: t('shell.insight') })
    expect(within(insight).getByText(t('shell.sample'))).toBeTruthy()
    for (const label of kpis) expect(within(insight).getByText(label)).toBeTruthy()
    expect(within(insight).getByText(lead)).toBeTruthy()
    for (const title of cards) expect(within(insight).getByRole('heading', { name: title })).toBeTruthy()

    fireEvent.click(within(insight).getByRole('button', { name: 'Data sources' }))
    expect(screen.getByRole('dialog', { name: 'Data sources' })).toBeTruthy()

    const maximize = within(insight).getByRole('button', { name: 'Maximize' })
    fireEvent.click(maximize)
    expect(maximize.getAttribute('aria-pressed')).toBe('true')
    fireEvent.keyDown(window, { key: 'Escape' })
    expect(document.activeElement).toBe(maximize)
    expect(document.body.textContent).not.toContain('TradingView')
  })

  it('shows the Final1920 drawings, top bar, and assistant sample', async () => {
    renderShell()
    const insight = await screen.findByRole('region', { name: t('shell.insight') })
    expect(within(insight).getAllByRole('img').length).toBeGreaterThanOrEqual(5)
    expect(within(insight).getAllByText('Verified').length).toBeGreaterThanOrEqual(2)
    expect(within(insight).getAllByText('AI').length).toBeGreaterThanOrEqual(3)

    fireEvent.click(within(insight).getByRole('button', { name: 'Data sources' }))
    const dialog = screen.getByRole('dialog', { name: 'Data sources' })
    expect(within(dialog).getByRole('tab', { name: 'Upload' })).toBeTruthy()
    expect(within(dialog).getByText('Needs mapping')).toBeTruthy()
    expect(within(dialog).getByText('Column mapping')).toBeTruthy()

    const banner = screen.getByRole('banner', { name: t('shell.zone.z2') })
    expect(within(banner).getByRole('searchbox', { name: 'Search symbols or names' })).toBeTruthy()
    expect(within(banner).getByRole('tab', { name: 'Workspace' })).toBeTruthy()
    expect(within(banner).getByRole('tab', { name: 'Market Watch' })).toBeTruthy()

    expect(within(insight).getByText('Ngoại')).toBeTruthy()
    expect(within(insight).getByText('Tự doanh')).toBeTruthy()
    expect(within(insight).getByText('Cá nhân')).toBeTruthy()
    expect(within(insight).getByText('Up')).toBeTruthy()
    expect(within(insight).getByText('Unchanged')).toBeTruthy()
    expect(within(insight).getByText('Down')).toBeTruthy()
    const earnings = within(insight).getByRole('heading', { name: 'Lợi nhuận bốn quý' }).closest('article')
    expect(earnings?.getAttribute('data-span')).toBe('wide')

    const aside = screen.getByRole('complementary', { name: t('shell.zone.z4') })
    const follows = (earlier: Node, later: Node) => (earlier.compareDocumentPosition(later) & Node.DOCUMENT_POSITION_FOLLOWING) !== 0
    const model = await within(aside).findByRole('combobox', { name: t('models.select') })
    const sentence = within(aside).getByText('VCB phiên mẫu đang quanh giá tham chiếu.')
    const tools = within(aside).getByRole('button', { name: 'Tools' })
    const send = within(aside).getByRole('button', { name: t('app.send') })
    expect(within(aside).getByRole('heading', { name: 'AI companion' })).toBeTruthy()
    expect(follows(model, sentence)).toBe(true)
    expect(follows(sentence, tools)).toBe(true)
    expect(follows(tools, send)).toBe(true)
    expect(within(aside).getByRole('button', { name: 'Context' })).toBeTruthy()
    expect(document.body.textContent).not.toContain('TradingView')
  })

  it('opens the sample symbol from /sandbox and search opens another symbol', async () => {
    render(
      <AppProviders>
        <RouterProvider router={createTestRouter('/sandbox')} />
      </AppProviders>,
    )
    const insight = await screen.findByRole('region', { name: t('shell.insight') })
    await within(insight).findByRole('img', { name: 'Đường giá đóng cửa' })
    expect(within(insight).getAllByRole('img').length).toBeGreaterThanOrEqual(5)
    expect(screen.queryByText(t('shell.z3.emptyInvitation'))).toBeNull()

    const banner = screen.getByRole('banner', { name: t('shell.zone.z2') })
    const search = within(banner).getByRole('searchbox', { name: 'Search symbols or names' })
    fireEvent.change(search, { target: { value: 'shs' } })
    fireEvent.submit(search.closest('form') as HTMLFormElement)
    await waitFor(() => {
      expect(screen.getByRole('banner', { name: t('shell.zone.z2') }).textContent).toContain('SHS')
    })
    expect(screen.queryByText(t('shell.z3.emptyInvitation'))).toBeNull()
  })
})
