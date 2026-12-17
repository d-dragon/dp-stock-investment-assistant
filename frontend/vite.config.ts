import { existsSync, readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import react from '@vitejs/plugin-react'
import { defineConfig, type Plugin } from 'vite'

const workerFile = join(dirname(fileURLToPath(import.meta.url)), 'node_modules/msw/lib/mockServiceWorker.js')

const priceDir = join(dirname(fileURLToPath(import.meta.url)), 'src/mocks/market/fixtures/prices')

/** Dev-only answer for GET /api/market/prices/{symbol}. The production build does not run this. */
function devPriceFixtures(): Plugin {
  return {
    name: 'dev-price-fixtures',
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        const url = req.url?.split('?')[0] ?? ''
        const match = /^\/api\/market\/prices\/([^/]+)$/.exec(url)
        if (!match || req.method !== 'GET') {
          next()
          return
        }
        const symbol = decodeURIComponent(match[1] ?? '').toUpperCase()
        const file = join(priceDir, `${symbol}.json`)
        if (!existsSync(file)) {
          res.statusCode = 404
          res.setHeader('content-type', 'application/json')
          res.end(JSON.stringify({ error: `Unknown symbol: ${symbol}`, code: 'NOT_FOUND' }))
          return
        }
        res.setHeader('content-type', 'application/json')
        res.end(readFileSync(file))
      })
    },
  }
}

function mswWorker(): Plugin {
  return {
    name: 'msw-worker-dev-only',
    configureServer(server) {
      server.middlewares.use('/mockServiceWorker.js', (_req, res) => {
        res.setHeader('content-type', 'text/javascript')
        res.end(readFileSync(workerFile))
      })
    },
  }
}

/** Dev-only sample model list. The production build does not run this. */
function devReviewModels(): Plugin {
  const list = {
    models: [{ id: 'gpt', created: 0, owned_by: 'openai', object: 'model' }],
    fetched_at: '2026-11-19T00:00:00.000Z',
    source: 'cache',
    cached: true,
  }
  const selected = { provider: 'openai', name: 'gpt' }
  return {
    name: 'dev-review-models',
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        const url = req.url?.split('?')[0] ?? ''
        if (req.method === 'GET' && url === '/api/models/openai') {
          res.setHeader('content-type', 'application/json')
          res.end(JSON.stringify(list))
          return
        }
        if (req.method === 'GET' && url === '/api/models/openai/selected') {
          res.setHeader('content-type', 'application/json')
          res.end(JSON.stringify(selected))
          return
        }
        next()
      })
    },
  }
}

// The browser stays on this origin. Vite forwards /api to the Flask API.
// Credentialed CORS is not configured.
export default defineConfig({
  plugins: [react(), devPriceFixtures(), devReviewModels(), mswWorker()],
  server: {
    proxy: {
      '/api': {
        target: 'http://127.0.0.1:5000',
      },
    },
  },
})
