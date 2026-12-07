/**
 * Host half of the Global Newsstand bundle.
 *
 * Registers one same-origin GET resource that serves the current edition and
 * warms the feed cache when the plugin loads. The browser half is a React page
 * in the main column; it requests this route instead of contacting newsrooms
 * directly, avoiding cross-origin limits and keeping the roster server-side.
 */
import { createReader, resolveSettings } from './lib/feeds.js'

/** Absolute same-origin path the browser half requests. */
export const DATA_PATH = '/dsh-newsstand/edition'

/** Build a JSON response with conservative caching and security headers. */
function json(status, body) {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      'content-type': 'application/json; charset=utf-8',
      'cache-control': 'no-store',
      'x-content-type-options': 'nosniff',
    },
  })
}

/**
 * Start the bundle's Host half.
 * @param {import('@deepseek-ai/cordis').Context} ctx - Host plugin context.
 * @param {Record<string, unknown>} [config] - loader row config.
 */
export function apply(ctx, config = {}) {
  const settings = resolveSettings(config)
  const read = createReader(settings)
  let lastForce = 0

  // Warm the edition in the background so the first panel visit is usually
  // served from memory rather than waiting on every newsroom.
  queueMicrotask(() => {
    void read(false).catch(() => {})
  })

  ctx.inject(['webServer'], (webCtx) => {
    webCtx.effect(() => webCtx.webServer.register({
      kind: 'exact',
      path: DATA_PATH,
      resource: async (request) => {
        if (request.method !== 'GET' && request.method !== 'HEAD') {
          return new Response(null, { status: 405, headers: { allow: 'GET, HEAD' } })
        }
        const url = new URL(request.url)
        const asked = url.searchParams.get('refresh') === '1'
        const now = Date.now()
        const force = asked && now - lastForce >= settings.forceCooldownMs
        if (force) lastForce = now
        try {
          const payload = await read(force)
          const response = json(200, payload)
          if (request.method === 'HEAD') {
            return new Response(null, { status: response.status, headers: response.headers })
          }
          return response
        } catch (error) {
          return json(502, {
            error: 'The newsroom feeds could not be reached.',
            detail: error instanceof Error ? error.message : String(error),
          })
        }
      },
    }), 'global-newsstand: edition route')
  })
}
