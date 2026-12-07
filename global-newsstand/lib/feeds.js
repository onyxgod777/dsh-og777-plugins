/**
 * Host-side global news aggregator.
 *
 * Pulls a balanced set of public RSS and Atom feeds from newsrooms on every
 * continent, normalizes their items into one shape, classifies each item by
 * region and topic, removes duplicates, and caches the result. The browser
 * half receives a compact JSON edition from the bundle's same-origin route.
 */
import { createHash } from 'node:crypto'

const USER_AGENT = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36 DSH-GlobalNewsstand/1.0'
const ACCEPT = 'application/rss+xml, application/atom+xml, application/rdf+xml, application/xml, text/xml;q=0.9, */*;q=0.5'
const ACCEPT_LANGUAGE = 'en-US,en;q=0.9'

/**
 * The newsroom roster. `region` is the desk's home region and the fallback for
 * a story whose text does not clearly point at another part of the world.
 */
export const SOURCES = [
  { id: 'bbc-world', name: 'BBC News', short: 'BBC', desk: 'World', region: 'global', homepage: 'https://www.bbc.co.uk/news/world', url: 'https://feeds.bbci.co.uk/news/world/rss.xml' },
  { id: 'bbc-business', name: 'BBC News', short: 'BBC', desk: 'Business', region: 'global', topic: 'business', homepage: 'https://www.bbc.co.uk/news/business', url: 'https://feeds.bbci.co.uk/news/business/rss.xml' },
  { id: 'bbc-technology', name: 'BBC News', short: 'BBC', desk: 'Technology', region: 'global', topic: 'technology', homepage: 'https://www.bbc.co.uk/news/technology', url: 'https://feeds.bbci.co.uk/news/technology/rss.xml' },
  { id: 'al-jazeera', name: 'Al Jazeera', short: 'AJ', desk: 'World', region: 'middleeast', homepage: 'https://www.aljazeera.com', url: 'https://www.aljazeera.com/xml/rss/all.xml' },
  { id: 'dw-world', name: 'DW', short: 'DW', desk: 'World', region: 'europe', homepage: 'https://www.dw.com/en', url: 'https://rss.dw.com/rdf/rss-en-world' },
  { id: 'cna', name: 'CNA', short: 'CNA', desk: 'Asia', region: 'asiapacific', homepage: 'https://www.channelnewsasia.com', url: 'https://www.channelnewsasia.com/api/v1/rss-outbound-feed?_format=xml' },
  { id: 'euronews', name: 'Euronews', short: 'EUR', desk: 'World', region: 'europe', homepage: 'https://www.euronews.com', url: 'https://feeds.feedburner.com/euronews/en/news' },
  { id: 'npr-world', name: 'NPR', short: 'NPR', desk: 'World', region: 'americas', homepage: 'https://www.npr.org/sections/world', url: 'https://feeds.npr.org/1004/rss.xml' },
  { id: 'cbc-world', name: 'CBC News', short: 'CBC', desk: 'World', region: 'americas', homepage: 'https://www.cbc.ca/news/world', url: 'https://www.cbc.ca/webfeed/rss/rss-world' },
  { id: 'latimes-world', name: 'Los Angeles Times', short: 'LAT', desk: 'World', region: 'americas', homepage: 'https://www.latimes.com/world-nation', url: 'https://www.latimes.com/world-nation/rss2.0.xml' },
  { id: 'wapo-world', name: 'The Washington Post', short: 'WP', desk: 'World', region: 'americas', homepage: 'https://www.washingtonpost.com/world/', url: 'https://feeds.washingtonpost.com/rss/world' },
  { id: 'el-pais', name: 'El País', short: 'EP', desk: 'English edition', region: 'europe', homepage: 'https://english.elpais.com', url: 'https://feeds.elpais.com/mrss-s/pages/ep/site/english.elpais.com/portada' },
  { id: 'batimes', name: 'Buenos Aires Times', short: 'BAT', desk: 'World', region: 'americas', homepage: 'https://www.batimes.com.ar', url: 'https://www.batimes.com.ar/feed' },
  { id: 'africanews', name: 'Africanews', short: 'AN', desk: 'Africa', region: 'africa', homepage: 'https://www.africanews.com', url: 'https://www.africanews.com/feed/rss' },
  { id: 'premium-times', name: 'Premium Times', short: 'PT', desk: 'Nigeria', region: 'africa', homepage: 'https://www.premiumtimesng.com', url: 'https://www.premiumtimesng.com/feed' },
  { id: 'africa-report', name: 'The Africa Report', short: 'TAR', desk: 'Africa', region: 'africa', homepage: 'https://www.theafricareport.com', url: 'https://www.theafricareport.com/feed/' },
  { id: 'middle-east-eye', name: 'Middle East Eye', short: 'MEE', desk: 'Middle East', region: 'middleeast', homepage: 'https://www.middleeasteye.net', url: 'https://www.middleeasteye.net/rss' },
  { id: 'scmp', name: 'South China Morning Post', short: 'SCMP', desk: 'Asia', region: 'asiapacific', homepage: 'https://www.scmp.com', url: 'https://www.scmp.com/rss/91/feed' },
  { id: 'japan-times', name: 'The Japan Times', short: 'JT', desk: 'Asia', region: 'asiapacific', homepage: 'https://www.japantimes.co.jp', url: 'https://www.japantimes.co.jp/feed/' },
  { id: 'abc-australia', name: 'ABC News', short: 'ABC', desk: 'Australia', region: 'asiapacific', homepage: 'https://www.abc.net.au/news', url: 'https://www.abc.net.au/news/feed/51120/rss.xml' },
  { id: 'times-india', name: 'The Times of India', short: 'TOI', desk: 'World', region: 'asiapacific', homepage: 'https://timesofindia.indiatimes.com/world', url: 'https://timesofindia.indiatimes.com/rssfeeds/296589292.cms' },
  { id: 'nyt-world', name: 'The New York Times', short: 'NYT', desk: 'World', region: 'global', homepage: 'https://www.nytimes.com/section/world', url: 'https://rss.nytimes.com/services/xml/rss/nyt/World.xml' },
  { id: 'un-news', name: 'UN News', short: 'UN', desk: 'Global', region: 'global', homepage: 'https://news.un.org/en', url: 'https://news.un.org/feed/subscribe/en/news/all/rss.xml' },
  { id: 'global-voices', name: 'Global Voices', short: 'GV', desk: 'Global', region: 'global', homepage: 'https://globalvoices.org', url: 'https://globalvoices.org/feed/' },
  { id: 'mongabay', name: 'Mongabay', short: 'MB', desk: 'Environment', region: 'global', topic: 'climate', homepage: 'https://news.mongabay.com', url: 'https://news.mongabay.com/feed/' },
]

const NAMED_ENTITIES = {
  amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ', ndash: '–', mdash: '—',
  hellip: '…', rsquo: '’', lsquo: '‘', ldquo: '“', rdquo: '”', copy: '©', reg: '®',
  trade: '™', deg: '°', pound: '£', euro: '€', times: '×', bull: '•', middot: '·',
  laquo: '«', raquo: '»', aacute: 'á', eacute: 'é', iacute: 'í', oacute: 'ó', uacute: 'ú',
  agrave: 'à', egrave: 'è', igrave: 'ì', ograve: 'ò', ugrave: 'ù', ccedil: 'ç', ntilde: 'ñ',
  uuml: 'ü', ouml: 'ö', auml: 'ä', szlig: 'ß',
}

/** Strip one level of CDATA and decode numeric and common named entities. */
function decodeEntities(value) {
  let out = String(value)
  out = out.replace(/&#x([0-9a-f]+);/gi, (_, hex) => {
    const code = Number.parseInt(hex, 16)
    return Number.isFinite(code) && code > 0 && code <= 0x10ffff ? String.fromCodePoint(code) : ''
  })
  out = out.replace(/&#(\d+);/g, (_, dec) => {
    const code = Number.parseInt(dec, 10)
    return Number.isFinite(code) && code > 0 && code <= 0x10ffff ? String.fromCodePoint(code) : ''
  })
  out = out.replace(/&([a-z][a-z0-9]+);/gi, (match, name) => {
    const key = name.toLowerCase()
    return Object.prototype.hasOwnProperty.call(NAMED_ENTITIES, key) ? NAMED_ENTITIES[key] : match
  })
  return out
}

/** Turn a feed fragment into plain readable text. */
function clean(value) {
  if (value === null || value === undefined) return ''
  let out = String(value)
  out = out.replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1')
  out = out.replace(/<script\b[\s\S]*?<\/script>/gi, ' ')
  out = out.replace(/<style\b[\s\S]*?<\/style>/gi, ' ')
  out = out.replace(/<br\s*\/?>/gi, ' ')
  out = out.replace(/<\/(p|div|li|h[1-6]|blockquote)>/gi, ' ')
  out = out.replace(/<[^>]*>/g, ' ')
  out = decodeEntities(out)
  out = out.replace(/<[^>]*>/g, ' ')
  return out.replace(/\s+/g, ' ').trim()
}

/** Trim on a word boundary so summaries do not end mid-word. */
function truncate(value, max) {
  const text = String(value || '')
  if (text.length <= max) return text
  const cut = text.slice(0, max)
  const space = cut.lastIndexOf(' ')
  return (space > max * 0.6 ? cut.slice(0, space) : cut).replace(/[\s,;:.–—-]+$/, '') + '…'
}

/** Read the inner text of the first matching XML tag. */
function inner(block, tag) {
  const match = new RegExp('<' + tag + '(?:\\s[^>]*)?>([\\s\\S]*?)<\\/' + tag + '>', 'i').exec(block)
  return match ? match[1] : ''
}

/** Read an attribute from one opening tag string. */
function attribute(attrs, name) {
  const match = new RegExp('(?:^|\\s)' + name + '\\s*=\\s*(?:"([^"]*)"|\'([^\']*)\')', 'i').exec(attrs || '')
  return match ? decodeEntities(match[1] !== undefined ? match[1] : match[2]) : ''
}

/** Resolve an item link, preferring the alternate HTML link over self links. */
function extractLink(block) {
  const candidates = []
  const opens = block.matchAll(/<link\b([^>]*)>/gi)
  for (const match of opens) {
    const attrs = match[1] || ''
    const href = attribute(attrs, 'href')
    const rel = attribute(attrs, 'rel').toLowerCase()
    if (href !== '') {
      if (rel === 'self' || rel === 'enclosure' || rel === 'edit') continue
      candidates.push(href)
      continue
    }
    const start = (match.index ?? 0) + match[0].length
    const end = block.indexOf('</link>', start)
    if (end === -1) continue
    const text = clean(block.slice(start, end))
    if (/^https?:\/\//i.test(text)) candidates.push(text)
  }
  return normalizeUrl(candidates[0] || '')
}

/** Canonicalize a URL and drop campaign parameters that create duplicates. */
function normalizeUrl(value) {
  const raw = decodeEntities(String(value || '').trim())
  if (raw === '' || !/^https?:\/\//i.test(raw)) return ''
  try {
    const url = new URL(raw)
    for (const key of [...url.searchParams.keys()]) {
      if (/^(utm_|at_|cmpid$|smid$|ref$|traffic_source$|output$|t$|fbclid$|gclid$|mc_cid$|mc_eid$)/i.test(key)) {
        url.searchParams.delete(key)
      }
    }
    url.hash = ''
    return url.toString()
  } catch {
    return ''
  }
}

/** Extract the best available preview image from an item. */
function extractImage(block) {
  const media = block.matchAll(/<(?:media:content|media:thumbnail)\b([^>]*)>/gi)
  for (const match of media) {
    const attrs = match[1] || ''
    const url = normalizeImage(attribute(attrs, 'url'))
    const type = attribute(attrs, 'type').toLowerCase()
    const medium = attribute(attrs, 'medium').toLowerCase()
    if (url === '') continue
    if (type !== '' && !type.startsWith('image/')) continue
    if (medium !== '' && medium !== 'image') continue
    if (/\.(mp4|m3u8|mp3|webm|mov)(\?|$)/i.test(url)) continue
    return url
  }
  const enclosures = block.matchAll(/<enclosure\b([^>]*)>/gi)
  for (const match of enclosures) {
    const attrs = match[1] || ''
    const url = normalizeImage(attribute(attrs, 'url'))
    const type = attribute(attrs, 'type').toLowerCase()
    if (url !== '' && (type === '' || type.startsWith('image/'))) return url
  }
  const image = /<img\b[^>]*\bsrc\s*=\s*(?:"([^"]+)"|'([^']+)')/i.exec(block)
  if (image) {
    const url = normalizeImage(decodeEntities(image[1] !== undefined ? image[1] : image[2]))
    if (url !== '') return url
  }
  return ''
}

/** Accept only HTTP(S) image URLs; upgrade protocol-relative references. */
function normalizeImage(value) {
  const raw = decodeEntities(String(value || '').trim())
  if (raw === '') return ''
  const withScheme = raw.startsWith('//') ? 'https:' + raw : raw
  if (!/^https?:\/\//i.test(withScheme)) return ''
  try {
    return new URL(withScheme).toString()
  } catch {
    return ''
  }
}

/** Extract author metadata when a feed provides it. */
function extractAuthor(block) {
  const creator = inner(block, 'dc:creator')
  if (creator !== '') return truncate(clean(creator), 90)
  const author = inner(block, 'author')
  if (author !== '') {
    const name = inner(author, 'name')
    return truncate(clean(name !== '' ? name : author), 90)
  }
  return ''
}

/** Extract an item publication timestamp, or null when the feed omits one. */
function extractDate(block) {
  for (const tag of ['pubDate', 'dc:date', 'published', 'updated', 'date']) {
    const value = clean(inner(block, tag))
    if (value === '') continue
    const parsed = Date.parse(value)
    if (Number.isFinite(parsed)) return parsed
  }
  return null
}

const REGION_TERMS = {
  americas: [
    'united states', 'u.s.', 'us', 'america', 'american', 'canada', 'canadian', 'mexico', 'mexican',
    'brazil', 'brazilian', 'argentina', 'chile', 'colombia', 'venezuela', 'peru', 'cuba', 'haiti',
    'latin america', 'trump', 'white house', 'washington', 'california', 'new york', 'florida',
    'texas', 'biden', 'harris', 'congress', 'senate', 'pentagon',
  ],
  europe: [
    'europe', 'european', 'britain', 'british', 'uk', 'united kingdom', 'england', 'scotland', 'wales',
    'ireland', 'irish', 'france', 'french', 'germany', 'german', 'spain', 'spanish', 'italy', 'italian',
    'poland', 'polish', 'ukraine', 'ukrainian', 'russia', 'russian', 'moscow', 'kyiv', 'nato',
    'brussels', 'sweden', 'norway', 'finland', 'greece', 'portugal', 'netherlands', 'belgium',
    'switzerland', 'austria', 'serbia', 'balkans', 'hungary', 'czech', 'romania', 'bulgaria',
    'denmark', 'iceland', 'paris', 'berlin', 'london', 'rome', 'madrid',
  ],
  africa: [
    'africa', 'african', 'nigeria', 'nigerian', 'kenya', 'kenyan', 'south africa', 'ethiopia',
    'sudan', 'sudanese', 'congo', 'ghana', 'senegal', 'somalia', 'uganda', 'tanzania', 'rwanda',
    'zimbabwe', 'zambia', 'mozambique', 'angola', 'cameroon', 'ivory coast', 'mali', 'burkina faso',
    'niger', 'chad', 'libya', 'tunisia', 'algeria', 'morocco', 'egypt', 'egyptian', 'nairobi',
    'lagos', 'johannesburg', 'cape town', 'khartoum',
  ],
  middleeast: [
    'middle east', 'israel', 'israeli', 'gaza', 'palestinian', 'palestine', 'west bank', 'iran',
    'iranian', 'iraq', 'iraqi', 'syria', 'syrian', 'lebanon', 'lebanese', 'saudi', 'yemen', 'yemeni',
    'qatar', 'emirates', 'uae', 'jordan', 'turkey', 'turkish', 'houthi', 'hezbollah', 'hamas',
    'netanyahu', 'tehran', 'beirut', 'damascus', 'riyadh', 'jerusalem', 'tel aviv',
  ],
  asiapacific: [
    'asia', 'asian', 'china', 'chinese', 'beijing', 'japan', 'japanese', 'tokyo', 'india', 'indian',
    'delhi', 'pakistan', 'pakistani', 'korea', 'korean', 'seoul', 'taiwan', 'taiwanese', 'australia',
    'australian', 'new zealand', 'indonesia', 'indonesian', 'philippines', 'filipino', 'vietnam',
    'vietnamese', 'thailand', 'thai', 'myanmar', 'burma', 'bangladesh', 'sri lanka', 'afghanistan',
    'afghan', 'pacific', 'hong kong', 'singapore', 'malaysia', 'malaysian', 'cambodia', 'laos',
    'mongolia', 'nepal', 'kabul', 'islamabad', 'jakarta', 'manila', 'sydney',
  ],
}

const TOPIC_TERMS = {
  conflict: [
    'war', 'wars', 'airstrike', 'airstrikes', 'missile', 'missiles', 'drone', 'drones', 'attack',
    'attacks', 'ceasefire', 'military', 'troops', 'soldier', 'soldiers', 'army', 'naval', 'bomb',
    'bombing', 'hostage', 'hostages', 'militant', 'militants', 'rebel', 'rebels', 'insurgent',
    'invasion', 'front line', 'combat', 'killed', 'deadly', 'shooting', 'gunmen', 'terror',
    'terrorism', 'offensive', 'shelling', 'artillery',
  ],
  politics: [
    'election', 'elections', 'president', 'prime minister', 'parliament', 'government', 'minister',
    'policy', 'sanctions', 'diplomat', 'diplomacy', 'summit', 'law', 'court', 'protest', 'protests',
    'vote', 'coalition', 'senate', 'congress', 'referendum', 'impeachment', 'tariff', 'tariffs',
    'campaign', 'opposition', 'legislation', 'treaty', 'embassy', 'foreign minister',
  ],
  business: [
    'economy', 'economic', 'market', 'markets', 'inflation', 'trade', 'bank', 'banking', 'company',
    'companies', 'oil', 'stocks', 'shares', 'currency', 'jobs', 'growth', 'recession', 'budget',
    'tax', 'taxes', 'finance', 'financial', 'business', 'earnings', 'investors', 'investment',
    'gdp', 'tariffs', 'exports', 'imports', 'debt', 'prices', 'cost of living',
  ],
  technology: [
    'artificial intelligence', 'ai', 'tech', 'technology', 'chip', 'chips', 'semiconductor',
    'semiconductors', 'cyber', 'cybersecurity', 'software', 'data', 'internet', 'robot', 'robots',
    'quantum', 'smartphone', 'google', 'apple', 'microsoft', 'openai', 'nvidia', 'social media',
    'algorithm', 'digital', 'crypto', 'cryptocurrency', 'satellite', 'spacex',
  ],
  climate: [
    'climate', 'environment', 'environmental', 'emissions', 'carbon', 'warming', 'weather', 'flood',
    'floods', 'flooding', 'drought', 'wildfire', 'wildfires', 'heatwave', 'heat wave', 'biodiversity',
    'species', 'ocean', 'deforestation', 'el niño', 'el nino', 'hurricane', 'typhoon', 'storm',
    'cyclone', 'glacier', 'sea level', 'conservation', 'ecosystem', 'fossil fuel', 'renewable',
  ],
  science: [
    'research', 'study', 'scientists', 'science', 'space', 'nasa', 'telescope', 'discovery',
    'experiment', 'physics', 'biology', 'genome', 'dna', 'archaeology', 'fossil', 'asteroid', 'moon',
    'mars', 'vaccine', 'medical', 'medicine', 'disease', 'virus', 'cancer', 'brain', 'health',
    'hospital', 'outbreak', 'pandemic',
  ],
  culture: [
    'film', 'movie', 'music', 'album', 'art', 'artist', 'museum', 'book', 'books', 'novel', 'festival',
    'fashion', 'cuisine', 'food', 'theatre', 'theater', 'awards', 'celebrity', 'culture', 'heritage',
    'photography', 'design', 'architecture', 'opera', 'concert', 'symphony', 'ballet', 'dance',
  ],
  sport: [
    'football', 'soccer', 'cricket', 'olympics', 'olympic', 'tennis', 'basketball', 'f1', 'formula one',
    'rugby', 'golf', 'baseball', 'hockey', 'athletics', 'world cup', 'champions league', 'nba', 'nfl',
  ],
}

/** Match a keyword with word boundaries, or as a phrase for multi-word terms. */
function mentions(text, term) {
  if (term.includes(' ') || term.includes('.')) return text.includes(term)
  return new RegExp('\\b' + term.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '\\b', 'i').test(text)
}

/** Score region terms against the story, weighting the headline above the summary. */
function classifyRegion(title, summary, sourceRegion) {
  const titleText = ' ' + title.toLowerCase() + ' '
  const summaryText = ' ' + summary.toLowerCase() + ' '
  const scores = {}
  for (const [region, terms] of Object.entries(REGION_TERMS)) {
    let score = 0
    for (const term of terms) {
      if (mentions(titleText, term)) score += 2
      else if (mentions(summaryText, term)) score += 1
    }
    scores[region] = score
  }
  const ranked = Object.entries(scores).sort((a, b) => b[1] - a[1])
  const [topRegion, topScore] = ranked[0] || ['global', 0]
  if (topScore === 0) return sourceRegion
  if (topScore >= 2) return topRegion
  return sourceRegion === 'global' ? topRegion : sourceRegion
}

/** Score topic terms, weighting the headline above the summary. */
function classifyTopics(title, summary, sourceTopic) {
  const titleText = ' ' + title.toLowerCase() + ' '
  const summaryText = ' ' + summary.toLowerCase() + ' '
  const found = []
  for (const [topic, terms] of Object.entries(TOPIC_TERMS)) {
    let score = 0
    for (const term of terms) {
      if (mentions(titleText, term)) score += 3
      else if (mentions(summaryText, term)) score += 1
      if (score >= 3) break
    }
    if (score >= 2) found.push([topic, score])
  }
  found.sort((a, b) => b[1] - a[1])
  const topics = []
  if (sourceTopic) topics.push(sourceTopic)
  for (const [topic] of found) {
    if (!topics.includes(topic)) topics.push(topic)
    if (topics.length >= 2) break
  }
  return topics.length > 0 ? topics : ['world']
}

/** Give each story a stable id that survives feed refreshes. */
function storyId(link, title) {
  return createHash('sha1').update(link + '\n' + title).digest('hex').slice(0, 20)
}

/** Parse one RSS, RDF, or Atom document into normalized stories. */
export function parseFeed(xml, source, fetchedAt = Date.now()) {
  const blocks = []
  for (const match of xml.matchAll(/<item\b[^>]*>([\s\S]*?)<\/item>/gi)) blocks.push(match[1])
  if (blocks.length === 0) {
    for (const match of xml.matchAll(/<entry\b[^>]*>([\s\S]*?)<\/entry>/gi)) blocks.push(match[1])
  }
  const stories = []
  for (const block of blocks) {
    const title = truncate(clean(inner(block, 'title')), 220)
    if (title === '') continue
    const link = extractLink(block)
    if (link === '') continue
    const summarySource = inner(block, 'description') || inner(block, 'summary') || inner(block, 'content:encoded') || inner(block, 'content')
    const summary = truncate(clean(summarySource), 320)
    const publishedAt = extractDate(block)
    const author = extractAuthor(block)
    const image = extractImage(block)
    const text = (title + ' ' + summary).toLowerCase()
    stories.push({
      id: storyId(link, title),
      title,
      url: link,
      summary,
      author,
      image,
      publishedAt,
      published: publishedAt === null ? null : new Date(publishedAt).toISOString(),
      sourceId: source.id,
      sourceName: source.name,
      sourceShort: source.short,
      sourceDesk: source.desk,
      sourceHomepage: source.homepage,
      sourceRegion: source.region,
      region: classifyRegion(title, summary, source.region),
      topics: classifyTopics(title, summary, source.topic),
    })
  }
  return stories
}

/** Fetch and parse one source with a bounded timeout. */
async function fetchSource(source, settings) {
  const response = await fetch(source.url, {
    headers: { 'user-agent': USER_AGENT, accept: ACCEPT, 'accept-language': ACCEPT_LANGUAGE },
    redirect: 'follow',
    signal: AbortSignal.timeout(settings.timeoutMs),
  })
  if (!response.ok) throw new Error('HTTP ' + response.status)
  const xml = await response.text()
  if (xml.length < 200) throw new Error('Feed response was too short')
  const stories = parseFeed(xml, source)
  if (stories.length === 0) throw new Error('No stories found in feed')
  return stories.slice(0, settings.maxItemsPerSource)
}

/** Keep one copy of each URL and one copy of each title. */
function dedupe(stories) {
  const seenIds = new Set()
  const seenUrls = new Set()
  const seenTitles = new Set()
  const out = []
  for (const story of stories) {
    const titleKey = story.title.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, ' ').trim()
    if (seenIds.has(story.id) || seenUrls.has(story.url) || seenTitles.has(titleKey)) continue
    seenIds.add(story.id)
    seenUrls.add(story.url)
    seenTitles.add(titleKey)
    out.push(story)
  }
  return out
}

/**
 * Build one edition from every source. Individual source failures become
 * warnings so the remaining newsrooms still produce a usable front page.
 */
export async function buildPayload(settings) {
  const startedAt = Date.now()
  const settled = await Promise.allSettled(SOURCES.map(async (source) => fetchSource(source, settings)))
  const warnings = []
  const stories = []
  const sourceStates = []
  settled.forEach((result, index) => {
    const source = SOURCES[index]
    if (result.status === 'fulfilled') {
      stories.push(...result.value)
      sourceStates.push({ ...source, ok: true, count: result.value.length })
    } else {
      const message = result.reason instanceof Error ? result.reason.message : String(result.reason)
      warnings.push({ sourceId: source.id, sourceName: source.name, message })
      sourceStates.push({ ...source, ok: false, count: 0, error: message })
    }
  })
  const items = dedupe(stories)
    .sort((a, b) => (b.publishedAt || 0) - (a.publishedAt || 0))
    .slice(0, settings.maxItems)
  if (items.length === 0) throw new Error('No newsroom could be reached')
  const activeFeeds = sourceStates.filter((source) => source.ok)
  const newsrooms = new Set(activeFeeds.map((source) => source.name))
  const allNewsrooms = new Set(SOURCES.map((source) => source.name))
  return {
    asOf: new Date().toISOString(),
    fetchedAt: Date.now(),
    elapsedMs: Date.now() - startedAt,
    counts: {
      stories: items.length,
      newsrooms: newsrooms.size,
      newsroomsTotal: allNewsrooms.size,
      feeds: activeFeeds.length,
      feedsTotal: sourceStates.length,
      warnings: warnings.length,
    },
    sources: sourceStates,
    items,
    warnings,
    stale: false,
  }
}

/** Merge loader config with safe defaults. */
export function resolveSettings(config = {}) {
  const integer = (value, fallback, min, max) => {
    const parsed = Number(value)
    return Number.isFinite(parsed) ? Math.min(max, Math.max(min, Math.round(parsed))) : fallback
  }
  return {
    refreshMinutes: integer(config.refreshMinutes, 6, 1, 60),
    maxItemsPerSource: integer(config.maxItemsPerSource, 8, 3, 30),
    maxItems: integer(config.maxItems, 240, 40, 500),
    timeoutMs: integer(config.timeoutMs, 8000, 2000, 20000),
    forceCooldownMs: integer(config.forceCooldownMs, 10000, 1000, 60000),
  }
}

/** Build a cached reader; failed refreshes fall back to the last good edition. */
export function createReader(settings) {
  let cache = null
  let inflight = null
  return async function read(force = false) {
    const now = Date.now()
    if (!force && cache !== null && now - cache.payload.fetchedAt < settings.refreshMinutes * 60000) {
      return cache.payload
    }
    if (inflight !== null) return inflight
    const task = (async () => {
      try {
        const payload = await buildPayload(settings)
        cache = { payload }
        return payload
      } catch (error) {
        if (cache !== null) {
          return {
            ...cache.payload,
            stale: true,
            warnings: [
              ...cache.payload.warnings,
              {
                sourceId: 'edition',
                sourceName: 'Edition',
                message: error instanceof Error ? error.message : String(error),
              },
            ],
          }
        }
        throw error
      }
    })()
    inflight = task
    try {
      return await task
    } finally {
      if (inflight === task) inflight = null
    }
  }
}
