import { setupWorker } from 'msw/browser'
import { handlers } from './handlers'
import { priceHandlers } from './market/prices'

export async function startBrowserMocks(): Promise<void> {
  const worker = setupWorker(...handlers, ...priceHandlers)
  await worker.start({ onUnhandledRequest: 'bypass', quiet: true })
  document.documentElement.dataset.mocks = 'on'
}
