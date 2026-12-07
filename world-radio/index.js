/**
 * Host half of the World radio bundle.
 *
 * Registers one same-origin GET resource that lists stations from every
 * region on the band. The browser half never contacts the station directory
 * directly, so the roster, filtering, and caching stay in one place and the
 * page avoids cross-origin surprises. Audio streams themselves are played by
 * the browser from each broadcaster.
 */
import { createReader, resolveSettings } from './lib/directory.js'

/** Absolute same-origin path the browser half requests. */
export const DATA_PATH = '/dsh-radio/stations'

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

  // Warm the directory so the first panel visit is usually a local read.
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
            error: 'The station directory could not be reached.',
            detail: error instanceof Error ? error.message : String(error),
          })
        }
      },
    }), 'world-radio: station directory route')
  })
}
