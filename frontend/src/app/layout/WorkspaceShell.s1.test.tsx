import { fireEvent, render, screen, within } from '@testing-library/react'
import { RouterProvider } from 'react-router-dom'
import { beforeEach, describe, expect, it } from 'vitest'
import { priceHandlers } from '../../mocks/market/prices'
import { t } from '../../platform/i18n/t'
import { useWorkspaceStore } from '../../platform/workspace'
import { server } from '../../test/msw/handlers'
import { AppProviders } from '../providers'
import { createTestRouter } from '../routes'

function renderShell() {
  return render(
    <AppProviders>
      <RouterProvider router={createTestRouter('/sandbox')} />
    </AppProviders>,
  )
}

describe('S1 docked workbench', () => {
  beforeEach(() => {
    Object.defineProperty(window, 'innerWidth', { configurable: true, value: 1920 })
    sessionStorage.clear()
    server.use(...priceHandlers)
  })

  it('S1-D2 shows four zones, both tracks, and a dot-and-border mark', async () => {
    renderShell()
    expect(await screen.findByRole('banner', { name: t('shell.zone.z2') })).toBeTruthy()
    const nav = screen.getByRole('navigation', { name: t('shell.zone.z1') })
    const main = screen.getByRole('main', { name: t('shell.zone.z3') })
    const aside = screen.getByRole('complementary', { name: t('shell.zone.z4') })
    expect(nav.getAttribute('data-zone')).toBe('z1')
    expect(main.getAttribute('data-zone')).toBe('z3')
    expect(aside.getAttribute('data-zone')).toBe('z4')
    expect(document.querySelector('[data-arrangement="side-by-side"]')).toBeTruthy()
    const sandbox = within(nav).getByRole('link', { name: t('shell.track.sandbox') })
    const portfolio = within(nav).getByRole('link', { name: t('shell.track.portfolio') })
    expect(sandbox.getAttribute('data-mark')).toBe('dot-border')
    expect(sandbox.querySelector('[data-track-dot]')).toBeTruthy()
    expect(portfolio.getAttribute('data-mark')).toBeNull()
    expect(portfolio.querySelector('[data-track-dot]')).toBeNull()
  })

  it('S1-D3 expands a collapsed zone and keeps the last centre panel open', async () => {
    renderShell()
    const hideTracks = await screen.findByRole('button', { name: t('shell.hideTracks') })
    fireEvent.click(hideTracks)
    const strip = screen.getByRole('button', { name: t('shell.showTracks') })
    expect(strip.getAttribute('aria-expanded')).toBe('false')
    expect(document.activeElement).toBe(strip)
    fireEvent.click(strip)
    expect(document.activeElement).toBe(screen.getByRole('button', { name: t('shell.hideTracks') }))

    fireEvent.click(screen.getByRole('button', { name: t('shell.hideChart') }))
    const hideInsight = screen.getByRole('button', { name: t('shell.hideInsight') })
    expect(hideInsight.getAttribute('aria-disabled')).toBe('true')
    expect(hideInsight.hasAttribute('disabled')).toBe(true)
  })

  it('S1-D5 changes the stage mark without storing a decision', async () => {
    renderShell()
    await screen.findByRole('navigation', { name: t('shell.zone.z1') })
    const before = JSON.stringify(useWorkspaceStore.getState().context)
    fireEvent.click(screen.getByRole('button', { name: t('shell.stage.thesis') }))
    expect(screen.getByRole('button', { name: t('shell.stage.thesis') }).getAttribute('aria-current')).toBe('step')
    expect(screen.queryByRole('dialog')).toBeNull()

    fireEvent.click(screen.getByRole('button', { name: t('shell.stage.decision') }))
    const dialog = screen.getByRole('dialog')
    expect(dialog.textContent).toContain(t('shell.switch.body'))
    expect(dialog.textContent?.toLowerCase()).not.toContain('recorded')
    fireEvent.click(screen.getByRole('button', { name: t('shell.switch.cancel') }))
    expect(screen.queryByRole('dialog')).toBeNull()
    expect(screen.getByRole('button', { name: t('shell.stage.thesis') }).getAttribute('aria-current')).toBe('step')

    fireEvent.click(screen.getByRole('button', { name: t('shell.stage.decision') }))
    fireEvent.click(screen.getByRole('button', { name: t('shell.switch.confirm') }))
    expect(useWorkspaceStore.getState().workspace.activeTrack).toBe('portfolio')
    expect(JSON.stringify(useWorkspaceStore.getState().context)).toBe(before)
    expect(JSON.stringify(useWorkspaceStore.getState())).not.toMatch(/"decisionRecord"|"pass"|"fail"/)
  })

  it('steps the tracks splitter to its bounds', async () => {
    renderShell()
    const separator = await screen.findByRole('separator', { name: t('shell.resizeTracks') })
    const row = document.querySelector('[data-arrangement="side-by-side"]') as HTMLElement
    const before = row.style.gridTemplateColumns
    separator.focus()
    fireEvent.keyDown(separator, { key: 'ArrowRight' })
    expect(row.style.gridTemplateColumns.startsWith('276px')).toBe(true)
    expect(row.style.gridTemplateColumns).not.toBe(before)
    fireEvent.keyDown(separator, { key: 'Home' })
    expect(row.style.gridTemplateColumns.startsWith('200px')).toBe(true)
    fireEvent.keyDown(separator, { key: 'End' })
    expect(row.style.gridTemplateColumns.startsWith('360px')).toBe(true)
    expect(screen.getByRole('button', { name: t('shell.notifications') }).querySelector('svg')).toBeTruthy()
    expect(screen.getByRole('button', { name: t('shell.assistant.tools') }).querySelector('svg')).toBeTruthy()
    expect(screen.getByRole('separator', { name: t('shell.resizeChart') })).toBeTruthy()
  })

  it('S1-D6 reads English chrome from the catalogue', async () => {
    renderShell()
    expect((await screen.findAllByText(t('shell.sample'))).length).toBeGreaterThan(0)
    expect(t('shell.track.sandbox')).toBe('Research Sandbox')
    expect(t('shell.track.portfolio')).toBe('Execution Portfolio')
    expect(t('shell.sample')).toBe('Sample')
  })
})
