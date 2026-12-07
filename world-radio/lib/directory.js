/**
 * Build and cache the global station directory served by the Host half.
 *
 * The public radio-browser API is asked for its country list, then queried
 * once per country in `./catalog.js`, filtered to HTTPS, non-HLS, recently
 * checked stations, and normalized to the small shape the browser half
 * renders. Per-country depth scales with the size of that country's catalog;
 * a pull covers every country the directory reports. Results are kept in
 * memory so a panel visit is a local read; when the live directory cannot be
 * built, the saved band baked into `fallback.json` is served instead.
 */
import { readFileSync } from 'node:fs'
import { REGIONS, REGION_OF, regionOf } from './catalog.js'

const API_HOST = 'de1.api.radio-browser.info'
const USER_AGENT = 'DSH-World-Radio/1.0 (local profile plugin)'
const FALLBACK_FILE = new URL('../fallback.json', import.meta.url)
const MAX_WARNINGS = 8
const DIRECTORY_VERSION = 3
const CONCURRENCY = 14

const DEFAULTS = {
  cacheMinutes: 180,
  maxPerCountry: 20,
  timeoutMs: 10000,
  budgetMs: 30000,
  forceCooldownMs: 60000,
}

function number(value, fallback, min, max) {
  const parsed = typeof value === 'number' ? value : Number(value)
  if (!Number.isFinite(parsed)) return fallback
  return Math.min(max, Math.max(min, parsed))
}

/**
 * Clamp a loader row's config to safe ranges.
 * @param {Record<string, unknown>} [config]
 */
export function resolveSettings(config = {}) {
  return {
    cacheMinutes: number(config.cacheMinutes, DEFAULTS.cacheMinutes, 1, 720),
    maxPerCountry: Math.round(number(config.maxPerCountry, DEFAULTS.maxPerCountry, 3, 30)),
    timeoutMs: Math.round(number(config.timeoutMs, DEFAULTS.timeoutMs, 3000, 20000)),
    budgetMs: Math.round(number(config.budgetMs, DEFAULTS.budgetMs, 6000, 60000)),
    forceCooldownMs: Math.round(number(config.forceCooldownMs, DEFAULTS.forceCooldownMs, 0, 600000)),
  }
}

function text(value) {
  if (typeof value !== 'string') return ''
  return value.replace(/\s+/g, ' ').trim().slice(0, 160)
}

function coordinate(value, limit) {
  const parsed = typeof value === 'number' ? value : Number(value)
  return Number.isFinite(parsed) && Math.abs(parsed) <= limit ? parsed : null
}

function webUrl(value) {
  return typeof value === 'string' && /^https?:\/\//i.test(value) ? value : ''
}

/** Keep only stations the browser can actually start from this page. */
function normalizeStation(raw, region) {
  if (raw === null || typeof raw !== 'object') return null
  const url = webUrl(raw.url_resolved) || webUrl(raw.url)
  if (url === '' || raw.hls === 1 || raw.hls === true) return null
  if (/\.(m3u8|flv)([?#]|$)/i.test(url)) return null
  const name = text(raw.name)
  if (name === '') return null
  const codec = text(raw.codec)
  if (/hls|flv/i.test(codec)) return null
  const countryCode = text(raw.countrycode).toUpperCase().slice(0, 2)
  const tags = Array.isArray(raw.tags)
    ? raw.tags
    : text(raw.tags).split(',')
  const cleanTags = tags
    .map(tag => text(tag).toLowerCase())
    .filter(tag => tag !== '' && tag.length <= 32)
    .slice(0, 6)
  const bitrate = Number(raw.bitrate)
  const lat = coordinate(raw.geo_lat, 90)
  const lon = coordinate(raw.geo_long, 180)
  // radio-browser reports an unset location as exactly 0,0, which is in the
  // Atlantic and would make the approximate local time wrong.
  const hasGeo = !(lat === 0 && lon === 0)
  return {
    id: text(raw.stationuuid) || url,
    name,
    url,
    homepage: webUrl(raw.homepage),
    country: text(raw.country),
    countryCode,
    region,
    language: text(raw.language),
    tags: cleanTags,
    codec,
    bitrate: Number.isFinite(bitrate) && bitrate > 0 ? Math.round(bitrate) : 0,
    votes: Number(raw.votes) || 0,
    lat: hasGeo ? lat : null,
    lon: hasGeo ? lon : null,
  }
}

function normalizeCountry(body, region) {
  const stations = []
  const seen = new Set()
  for (const raw of body) {
    const station = normalizeStation(raw, region)
    if (station === null || seen.has(station.url)) continue
    seen.add(station.url)
    stations.push(station)
  }
  stations.sort((left, right) => right.votes - left.votes || left.name.localeCompare(right.name))
  return stations
}

/**
 * How many stations to take from one country: the square root of its catalog
 * size, never below two and never above the configured cap. Large countries
 * contribute more than small ones, while every country stays represented.
 */
function countryLimit(stationCount, cap) {
  if (!Number.isFinite(stationCount) || stationCount <= 0) return Math.min(2, cap)
  return Math.max(2, Math.min(cap, Math.round(Math.sqrt(stationCount))))
}

/** Read every country the public directory reports, with its catalog size. */
async function listCountries(settings) {
  const response = await fetch(`https://${API_HOST}/json/countries`, {
    headers: { accept: 'application/json', 'user-agent': USER_AGENT },
    signal: AbortSignal.timeout(settings.timeoutMs),
  })
  if (!response.ok) throw new Error(`HTTP ${response.status}`)
  const body = await response.json()
  if (!Array.isArray(body)) throw new Error('malformed country list')
  const countries = []
  for (const entry of body) {
    if (entry === null || typeof entry !== 'object') continue
    const code = text(entry.iso_3166_1).toUpperCase()
    const region = regionOf(code)
    const stationCount = Number(entry.stationcount)
    if (region === null || !Number.isFinite(stationCount) || stationCount <= 0) continue
    countries.push({ code, region, stationCount })
  }
  if (countries.length === 0) throw new Error('the country list was empty')
  return countries
}

async function runPool(jobs, worker) {
  const results = new Array(jobs.length)
  let cursor = 0
  async function drain() {
    while (cursor < jobs.length) {
      const index = cursor
      cursor += 1
      results[index] = await worker(jobs[index], index)
    }
  }
  await Promise.all(Array.from({ length: Math.min(CONCURRENCY, jobs.length) }, drain))
  return results
}

async function loadCountry(job, settings, budgetSignal) {
  const params = new URLSearchParams({
    countrycode: job.code,
    limit: String(Math.min(100, job.limit * 2)),
    order: 'votes',
    reverse: 'true',
    hidebroken: 'true',
    is_https: 'true',
  })
  const response = await fetch(`https://${API_HOST}/json/stations/search?${params.toString()}`, {
    headers: { accept: 'application/json', 'user-agent': USER_AGENT },
    signal: budgetSignal === undefined
      ? AbortSignal.timeout(settings.timeoutMs)
      : AbortSignal.any([AbortSignal.timeout(settings.timeoutMs), budgetSignal]),
  })
  if (!response.ok) throw new Error(`HTTP ${response.status}`)
  const body = await response.json()
  if (!Array.isArray(body)) throw new Error('malformed response')
  return normalizeCountry(body, job.region).slice(0, job.limit)
}

function sortStations(stations) {
  const order = new Map(REGIONS.map((region, index) => [region.id, index]))
  stations.sort((left, right) => {
    const regionDiff = (order.get(left.region) ?? 0) - (order.get(right.region) ?? 0)
    if (regionDiff !== 0) return regionDiff
    const countryDiff = left.country.localeCompare(right.country)
    if (countryDiff !== 0) return countryDiff
    return right.votes - left.votes || left.name.localeCompare(right.name)
  })
  return stations
}

function regionCounts(stations) {
  return REGIONS.map(region => ({
    id: region.id,
    count: stations.reduce((total, station) => (station.region === region.id ? total + 1 : total), 0),
  })).filter(region => region.count > 0)
}

function countryCount(stations) {
  const codes = new Set()
  for (const station of stations) {
    if (station.countryCode !== '') codes.add(station.countryCode)
  }
  return codes.size
}

async function buildDirectory(settings) {
  const startedAt = Date.now()
  const budget = new AbortController()
  const budgetTimer = setTimeout(() => budget.abort(), settings.budgetMs)
  const state = { successes: 0, failures: 0, exhausted: false }

  let countries
  let countryWarning = null
  try {
    countries = await listCountries(settings)
  } catch (error) {
    // The station search can still work while the country list is down; fall
    // back to the static roster with a shallow request per country.
    countryWarning = `country list: ${error instanceof Error ? error.message : String(error)}`
    countries = [...REGION_OF.entries()].map(([code, region]) => ({ code, region, stationCount: 0 }))
  }
  const jobs = countries.map(country => ({
    code: country.code,
    region: country.region,
    limit: countryLimit(country.stationCount, settings.maxPerCountry),
  }))

  const outcomeFor = async job => {
    if (budget.signal.aborted || state.exhausted) {
      return { ok: false, job, error: 'request budget exhausted' }
    }
    try {
      const value = await loadCountry(job, settings, budget.signal)
      state.successes += 1
      return { ok: true, job, value }
    } catch (error) {
      state.failures += 1
      if (state.successes === 0 && state.failures >= 6) {
        // The directory itself is unreachable; stop instead of waiting out
        // every remaining country and keep the saved band responsive.
        state.exhausted = true
        budget.abort()
      }
      return { ok: false, job, error: error instanceof Error ? error.message : String(error) }
    }
  }

  let outcomes
  try {
    outcomes = await runPool(jobs, outcomeFor)
    const retryable = outcomes.filter(outcome => !outcome.ok && !budget.signal.aborted)
    if (retryable.length > 0 && retryable.length <= Math.ceil(jobs.length * 0.25)) {
      // A small burst of failures is often throttling; retry only those.
      await new Promise(resolve => setTimeout(resolve, 500))
      const retried = await runPool(retryable.map(outcome => outcome.job), outcomeFor)
      const byCountry = new Map(retried.map(outcome => [outcome.job.code, outcome]))
      outcomes = outcomes.map(outcome => outcome.ok ? outcome : (byCountry.get(outcome.job.code) ?? outcome))
    }
  } finally {
    clearTimeout(budgetTimer)
  }

  const warnings = countryWarning === null ? [] : [countryWarning]
  const seen = new Set()
  const stations = []
  for (const outcome of outcomes) {
    if (!outcome.ok) {
      warnings.push(`${outcome.job.code}: ${outcome.error}`)
      continue
    }
    if (outcome.value.length === 0) {
      warnings.push(`${outcome.job.code}: no stations returned`)
      continue
    }
    for (const station of outcome.value) {
      if (seen.has(station.url)) continue
      seen.add(station.url)
      stations.push(station)
    }
  }

  const answered = outcomes.filter(outcome => outcome.ok).length
  if (answered < Math.ceil(jobs.length * 0.5)) {
    throw new Error(`only ${answered} of ${jobs.length} countries answered`)
  }
  if (stations.length === 0) throw new Error('no station could be loaded from any country')
  if (stations.length < 200) throw new Error(`only ${stations.length} stations answered`)
  sortStations(stations)

  return {
    version: DIRECTORY_VERSION,
    asOf: new Date().toISOString(),
    fetchedAt: startedAt,
    source: 'live',
    counts: {
      stations: stations.length,
      countries: countryCount(stations),
      regions: regionCounts(stations).length,
      failedCountries: outcomes.filter(outcome => !outcome.ok).length,
    },
    regions: regionCounts(stations),
    stations,
    warnings: warnings.slice(0, MAX_WARNINGS),
  }
}

function fallbackDirectory(error) {
  const detail = error instanceof Error ? error.message : String(error)
  try {
    const saved = JSON.parse(readFileSync(FALLBACK_FILE, 'utf8'))
    if (saved !== null && Array.isArray(saved.stations) && saved.stations.length > 0) {
      return {
        ...saved,
        source: 'saved',
        stale: true,
        asOf: typeof saved.asOf === 'string' ? saved.asOf : new Date().toISOString(),
        warnings: [...(Array.isArray(saved.warnings) ? saved.warnings : []), `live directory: ${detail}`].slice(0, MAX_WARNINGS),
      }
    }
  } catch {
    // A missing or malformed saved band is reported as an empty directory below.
  }
  return {
    asOf: new Date().toISOString(),
    fetchedAt: Date.now(),
    source: 'saved',
    stale: true,
    counts: { stations: 0, countries: 0, regions: 0, failedCountries: 0 },
    regions: [],
    stations: [],
    warnings: [`live directory: ${detail}`],
  }
}

/**
 * Create a cached directory reader.
 * @param {ReturnType<typeof resolveSettings>} settings
 */
export function createReader(settings) {
  let cached = null
  let inflight = null
  let lastForce = 0
  let staleSince = 0

  async function read(force = false) {
    const now = Date.now()
    const wantsForce = force && now - lastForce >= settings.forceCooldownMs
    if (!wantsForce && cached !== null && now - cached.at < settings.cacheMinutes * 60000) {
      // Keep reporting a failure until a build succeeds, even after a later
      // poll is answered from the cache.
      return staleSince > cached.at ? { ...cached.payload, stale: true } : cached.payload
    }
    if (inflight !== null) return inflight
    if (wantsForce) lastForce = now
    inflight = buildDirectory(settings)
      .then(payload => {
        cached = { at: Date.now(), payload }
        staleSince = 0
        return payload
      })
      .catch(error => {
        const message = error instanceof Error ? error.message : String(error)
        if (cached !== null && Array.isArray(cached.payload.stations) && cached.payload.stations.length > 0) {
          staleSince = Date.now()
          return {
            ...cached.payload,
            stale: true,
            warnings: [...(cached.payload.warnings || []), `refresh: ${message}`].slice(0, MAX_WARNINGS),
          }
        }
        return fallbackDirectory(error)
      })
      .finally(() => {
        inflight = null
      })
    return inflight
  }

  return read
}
