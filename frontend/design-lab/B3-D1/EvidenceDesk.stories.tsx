/**
 * Final B3-D1 EvidenceDesk (decided 2026-12-22, DDR-004; A3-D1/DDR-003 states
 * W2c-W2d included). Studio skipped: code first (DWF-039); Storybook captures
 * are the locked evidence. Fixture data only; no MSW, no fetch.
 */
import type { Meta, StoryObj } from '@storybook/react-vite'
import { W2Shell } from '../M002-W2/W2Shell'

const meta: Meta<typeof W2Shell> = {
  title: 'EvidenceDesk/B3-D1',
  component: W2Shell,
  args: { state: 'W2e' },
  argTypes: {
    state: {
      control: 'select',
      options: ['W2c', 'W2d', 'W2e', 'W2f', 'W2g', 'Processing', 'NeedsAttention', 'Rejected', 'Unresolved', 'Degraded'],
      description: 'Journey state: W2c picker, W2d empty, W2e add evidence, W2f source approval, W2g insights; corner: Processing, NeedsAttention, Rejected, Unresolved, Degraded.',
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
}

export default meta
type Story = StoryObj<typeof meta>

export const Final1920: Story = {
  args: {
    state: "W2e"
  },

  globals: { viewport: { value: '1920', isRotated: false } }
}

export const Final1440: Story = {
  globals: { viewport: { value: '1440', isRotated: false } },
}
