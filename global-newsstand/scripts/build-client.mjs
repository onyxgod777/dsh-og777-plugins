/**
 * Build the browser bundle from `client.template.js`.
 *
 * Fetches one fresh edition, trims it for a compact saved fallback, and
 * substitutes it for the template's fallback marker. Run from the package
 * root: `node scripts/build-client.mjs`.
 */
import { readFileSync, writeFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { buildPayload, resolveSettings } from '../lib/feeds.js'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const settings = resolveSettings({ maxItems: 200 })
let payload = await buildPayload(settings)
for (let attempt = 2; attempt <= 3 && payload.counts.feeds < payload.counts.feedsTotal; attempt += 1) {
  const retry = await buildPayload(settings)
  if (retry.counts.feeds > payload.counts.feeds) payload = retry
}

const fallback = {
  ...payload,
  items: payload.items.slice(0, 120),
  counts: { ...payload.counts, stories: Math.min(payload.counts.stories, 120) },
  warnings: payload.warnings,
  snapshot: true,
}

const templatePath = resolve(root, 'client.template.js')
const template = readFileSync(templatePath, 'utf8')
const marker = '/*__FALLBACK__*/null'
if (!template.includes(marker)) throw new Error('client template is missing its fallback marker')
const client = template.replace(marker, JSON.stringify(fallback))
writeFileSync(resolve(root, 'client.js'), client)
writeFileSync(resolve(root, 'fallback.json'), JSON.stringify(fallback, null, 2))

console.log(`client.js: ${(Buffer.byteLength(client) / 1024).toFixed(1)} KiB, ${fallback.items.length} snapshot stories, ${fallback.counts.newsrooms} newsrooms`)
