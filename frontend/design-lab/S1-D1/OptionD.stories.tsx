/**
 * Final S1-D1 layout (Option D, Insight Studio workbench), chosen by the Product Owner.
 * Stories: ZoneLayout/S1-D1 Final1920 and Final1440x768, plus Final1920Bone for the reserved Bone accent.
 * Fixture data is imported. This story does not fetch and does not use MSW.
 */
import type { Meta, StoryObj } from '@storybook/react-vite'
import { expect, userEvent, within } from 'storybook/test'
import { OptionDLayout } from './optionD/OptionD'

const meta = {
  title: 'ZoneLayout/S1-D1',
  component: OptionDLayout,
  args: { accent: 'cool' },
  argTypes: {
    accent: {
      control: 'inline-radio',
      options: ['bone', 'cool'],
      description: 'Accent: Cool (default, solid blue) or Bone (reserved alternate).',
    },
  },
  parameters: {
    layout: 'fullscreen',
    viewport: {
      options: {
        '1920': { name: '1920', styles: { width: '1920px', height: '1080px' }, type: 'desktop' },
        '1440': { name: '1440', styles: { width: '1440px', height: '768px' }, type: 'desktop' },
      },
    },
  },
} satisfies Meta<typeof OptionDLayout>

export default meta
type Story = StoryObj<typeof meta>

export const Final1920: Story = {
  globals: { viewport: { value: '1920', isRotated: false } },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    const z1 = () => canvas.getByRole('complementary', { name: 'Tracks' })
    canvas.getByRole('tab', { name: 'Workspace' }).focus()

    await expect(within(z1()).getByText('Research Sandbox')).toBeTruthy()
    await userEvent.keyboard('{Control>}b{/Control}')
    await expect(canvas.queryByText('Research Sandbox')).toBeNull()
    const z1Rail = canvas.getByRole('button', { name: 'Restore tracks' })
    await expect(z1Rail).toHaveAttribute('aria-expanded', 'false')
    await userEvent.keyboard('{Control>}b{/Control}')
    await expect(within(z1()).getByText('Research Sandbox')).toBeTruthy()

    // The collapsed rail itself expands on Enter or Space.
    await userEvent.keyboard('{Control>}b{/Control}')
    canvas.getByRole('button', { name: 'Restore tracks' }).focus()
    await userEvent.keyboard('{Enter}')
    await expect(within(z1()).getByText('Research Sandbox')).toBeTruthy()
    await expect(canvas.getByRole('button', { name: 'Hide tracks' })).toHaveFocus()

    const tools = canvas.getByRole('button', { name: /Tools/ })
    await userEvent.click(tools)
    await expect(canvas.getByRole('dialog', { name: 'Tools' })).toBeTruthy()
    await expect(canvas.getByText('Prices and history')).toBeTruthy()
    await userEvent.keyboard('{Escape}')
    await expect(canvas.queryByRole('dialog', { name: 'Tools' })).toBeNull()

    const root = canvasElement.querySelector('.od-root')
    if (!(root instanceof HTMLElement)) throw new Error('missing workbench root')
    await userEvent.click(canvas.getByRole('button', { name: 'Maximize' }))
    const covered = canvas.getByRole('region', { name: 'Insight' }).getBoundingClientRect()
    const rootBox = root.getBoundingClientRect()
    await expect(covered.width).toBeGreaterThan(rootBox.width - 2)
    await expect(covered.left).toBeLessThan(rootBox.left + 2)
    await userEvent.keyboard('{Escape}')
    await expect(canvas.getByRole('button', { name: 'Maximize' })).toHaveFocus()
    const restored = canvas.getByRole('region', { name: 'Insight' }).getBoundingClientRect()
    await expect(restored.width).toBeLessThan(rootBox.width - 200)

    await userEvent.click(canvas.getByRole('button', { name: 'Decision' }))
    const gate = canvas.getByRole('dialog', { name: 'Decision gate' })
    await expect(within(gate).getByText(/Track A Research Sandbox/)).toBeTruthy()
    await userEvent.click(within(gate).getByRole('button', { name: 'Cancel' }))
    await expect(canvas.queryByRole('dialog', { name: 'Decision gate' })).toBeNull()
    await expect(canvas.getByRole('button', { name: 'Insights' })).toHaveAttribute('aria-current', 'step')

    // Track follows stage: forward through the gate to Track B, back across it to Track A.
    const topBar = within(canvas.getByRole('region', { name: 'Top bar' }))
    await userEvent.click(canvas.getByRole('button', { name: 'Decision' }))
    await userEvent.click(within(canvas.getByRole('dialog', { name: 'Decision gate' })).getByRole('button', { name: 'Confirm' }))
    await expect(topBar.getByText(/Execution Portfolio/)).toBeTruthy()
    await userEvent.click(canvas.getByRole('button', { name: 'Thesis' }))
    const back = canvas.getByRole('dialog', { name: 'Return to Research Sandbox?' })
    await expect(within(back).getByText('Decision drafts stay saved.')).toBeTruthy()
    await userEvent.click(within(back).getByRole('button', { name: 'Return' }))
    await expect(canvas.getByRole('button', { name: 'Thesis' })).toHaveAttribute('aria-current', 'step')
    await expect(topBar.getByText(/Research Sandbox/)).toBeTruthy()
    await expect(topBar.queryByText(/Execution Portfolio/)).toBeNull()
    await userEvent.click(canvas.getByRole('button', { name: 'Insights' }))
    await expect(topBar.getByText(/Research Sandbox/)).toBeTruthy()

    const sources = canvas.getByRole('button', { name: 'Data sources' })
    await userEvent.click(sources)
    const sourcesDialog = canvas.getByRole('dialog', { name: 'Data sources' })
    await expect(within(sourcesDialog).queryByText('Column mapping')).toBeNull()
    await expect(within(sourcesDialog).getByText('Needs mapping')).toBeTruthy()
    await userEvent.click(within(sourcesDialog).getByRole('button', { name: 'Map columns' }))
    await expect(within(sourcesDialog).getByText('Column mapping')).toBeTruthy()
    await userEvent.keyboard('{Escape}')
    await expect(canvas.queryByRole('dialog', { name: 'Data sources' })).toBeNull()
    await expect(sources).toHaveFocus()
  },
}

export const Final1440x768: Story = {
  globals: { viewport: { value: '1440', isRotated: false } },
}

export const Final1920Bone: Story = {
  args: { accent: 'bone' },
  globals: { viewport: { value: '1920', isRotated: false } },
}
