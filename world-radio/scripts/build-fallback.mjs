/**
 * Build the browser bundle from `client.template.js`.
 *
 * Pulls one live directory, keeps a balanced saved band (two stations per
 * country where possible, up to 320), writes `fallback.json` for the Host half, and
 * substitutes the assembled band for the template's fallback marker.
 *
 * Run from the package root: `node scripts/build-fallback.mjs`.
 */
import { readFileSync, writeFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { createReader, resolveSettings } from '../lib/directory.js'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const MAX_FALLBACK_STATIONS = 320
const REGION_ORDER = ['americas', 'europe', 'africa', 'middleeast', 'asiapacific']

function balancedBand(stations) {
  const byCountry = new Map()
  for (const station of stations) {
    const key = station.countryCode || station.country || 'unknown'
    if (!byCountry.has(key)) byCountry.set(key, [])
    byCountry.get(key).push(station)
  }
  const queues = [...byCountry.values()].map(list => list
    .slice()
    .sort((left, right) => right.votes - left.votes || left.name.localeCompare(right.name)))
  const picked = []
  let round = 0
  while (picked.length < MAX_FALLBACK_STATIONS) {
    let added = false
    for (const queue of queues) {
      if (picked.length >= MAX_FALLBACK_STATIONS) break
      if (queue[round] === undefined) continue
      picked.push(queue[round])
      added = true
    }
    if (!added) break
    round += 1
  }
  const regionIndex = region => REGION_ORDER.indexOf(region)
  picked.sort((left, right) => regionIndex(left.region) - regionIndex(right.region)
    || left.country.localeCompare(right.country)
    || right.votes - left.votes
    || left.name.localeCompare(right.name))
  return picked
}

const reader = createReader(resolveSettings({}))
const live = await reader(true)
if (live.source !== 'live' || !Array.isArray(live.stations) || live.stations.length === 0) {
  console.error('Could not build a live directory; the saved band was not replaced.')
  process.exitCode = 1
} else {
  const stations = balancedBand(live.stations)
  const countries = new Set(stations.map(station => station.countryCode).filter(Boolean)).size
  const regions = REGION_ORDER.filter(region => stations.some(station => station.region === region))
  const fallback = {
    version: live.version ?? 2,
    asOf: live.asOf,
    fetchedAt: live.fetchedAt,
    source: 'saved',
    counts: { stations: stations.length, countries, regions: regions.length, failedCountries: 0 },
    regions: regions.map(region => ({ id: region, count: stations.filter(station => station.region === region).length })),
    stations,
    warnings: [],
  }

  const templatePath = resolve(root, 'client.template.js')
  const template = readFileSync(templatePath, 'utf8')
  const marker = '/*__FALLBACK__*/null'
  if (!template.includes(marker)) throw new Error('client template is missing its fallback marker')
  const client = template.replace(marker, JSON.stringify(fallback))

  writeFileSync(resolve(root, 'fallback.json'), JSON.stringify(fallback) + '\n')
  writeFileSync(resolve(root, 'client.js'), client)

  console.log(
    'client.js: ' + (Buffer.byteLength(client) / 1024).toFixed(1) + ' KiB, '
    + stations.length + ' saved stations, ' + countries + ' countries, '
    + regions.length + ' regions',
  )
}
