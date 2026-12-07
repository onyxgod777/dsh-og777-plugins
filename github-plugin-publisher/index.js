/**
 * Host half of the GitHub plugin publisher bundle.
 *
 * The page never touches GitHub or the disk directly. It posts one small JSON
 * command to an owner-only same-origin route; this module validates the folder
 * as a DSH plugin, reads its files, and creates one Git commit through the
 * GitHub REST API. The GitHub token lives in the profile credential store.
 */
import { existsSync } from 'node:fs'
import { readFile, readdir, realpath, stat } from 'node:fs/promises'
import { join, relative, resolve, sep } from 'node:path'

/** Same-origin command route; the Connection carrier admits owner peers only. */
export const API_PATH = '/api/github-plugin-publisher'

/** Registered plugin name; also the credential record scope. */
export const name = 'github-plugin-publisher'

/** Host services this bundle needs before it can accept commands. */
export const inject = ['credentials', 'connection']

/** GitHub REST base, replaced once by apply() when Config names an enterprise host. */
let API_BASE = 'https://api.github.com'

/** Credential record key: `<scope>/<id>` for this bundle's own grant. */
const RECORD_KEY = 'github-plugin-publisher/account'
/** Key used by the first installed build; kept readable so a token survives a restart. */
const LEGACY_RECORD_KEY = 'github-publisher/account'

const USER_AGENT = 'dsh-github-plugin-publisher/1.0'
const REQUEST_TIMEOUT_MS = 30_000
const MAX_FILES = 500
const MAX_FILE_BYTES = 2 * 1024 * 1024
const MAX_TOTAL_BYTES = 16 * 1024 * 1024
const MAX_REPOS = 300
const PLUGIN_SCAN_LIMIT = 300
const IGNORED_DIRS = new Set(['.git', 'node_modules', '.pnpm-store', '.cache', '__pycache__', '.DS_Store'])
const IGNORED_FILES = new Set(['.DS_Store', 'Thumbs.db'])

/** GitHub API failure with a stable machine code for the page. */
class ApiError extends Error {
  /**
   * @param {string} code
   * @param {string} message
   * @param {number} [status]
   */
  constructor(code, message, status = 400) {
    super(message)
    this.name = 'ApiError'
    this.code = code
    this.status = status
  }
}

/** @param {unknown} value */
function isObject(value) {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

/** @param {unknown} error */
function messageOf(error) {
  return error instanceof Error ? error.message : String(error)
}

/** @param {number} status @param {unknown} body @param {Record<string, string>} [headers] */
function json(status, body, headers = {}) {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      'content-type': 'application/json; charset=utf-8',
      'cache-control': 'no-store',
      'x-content-type-options': 'nosniff',
      'referrer-policy': 'no-referrer',
      ...headers,
    },
  })
}

function ok(data) {
  return json(200, { ok: true, data })
}

function fail(error) {
  if (error instanceof ApiError) {
    return json(error.status, { ok: false, error: { code: error.code, message: error.message } })
  }
  return json(500, { ok: false, error: { code: 'publisher/internal', message: messageOf(error) } })
}

/** Parse one GitHub API response into data plus headers. */
async function github(pathname, options = {}) {
  const { token, method = 'GET', body, allow404 = false, signal } = options
  /** @type {RequestInit} */
  const init = {
    method,
    headers: {
      accept: 'application/vnd.github+json',
      'user-agent': USER_AGENT,
      'x-github-api-version': '2022-11-28',
    },
    signal: signal ?? AbortSignal.timeout(REQUEST_TIMEOUT_MS),
  }
  if (typeof token === 'string' && token.length > 0) init.headers.authorization = `Bearer ${token}`
  if (body !== undefined) {
    init.headers['content-type'] = 'application/json'
    init.body = JSON.stringify(body)
  }
  let response
  try {
    response = await fetch(`${API_BASE}${pathname}`, init)
  } catch (error) {
    throw new ApiError('github/network', `Could not reach GitHub: ${messageOf(error)}`, 502)
  }
  const text = await response.text()
  let data = null
  if (text.length > 0) {
    try { data = JSON.parse(text) } catch { data = { message: text.slice(0, 500) } }
  }
  if (!response.ok) {
    if (allow404 && response.status === 404) {
      return { status: 404, data: null, headers: response.headers }
    }
    throw githubFailure(response, data)
  }
  return { status: response.status, data, headers: response.headers }
}

/** @param {Response} response @param {any} data */
function githubFailure(response, data) {
  const status = response.status
  const detail = typeof data?.message === 'string' && data.message.length > 0
    ? data.message
    : response.statusText || `GitHub answered HTTP ${status}`
  if (status === 401) {
    return new ApiError('github/unauthorized', 'GitHub rejected this token. It may be expired, revoked, or missing the repo scope.', 401)
  }
  if (status === 403) {
    const remaining = response.headers.get('x-ratelimit-remaining')
    if (remaining === '0') {
      const reset = Number(response.headers.get('x-ratelimit-reset'))
      const when = Number.isFinite(reset) ? new Date(reset * 1000).toLocaleTimeString() : 'later'
      return new ApiError('github/rate-limited', `GitHub's API rate limit is exhausted. Try again after ${when}.`, 429)
    }
    return new ApiError('github/forbidden', `GitHub refused the request: ${detail}`, 403)
  }
  if (status === 404) {
    return new ApiError('github/not-found', 'The repository or branch was not found, or this token cannot see it.', 404)
  }
  if (status === 409) {
    return new ApiError('github/conflict', `GitHub reported a conflict: ${detail}`, 409)
  }
  if (status === 422) {
    return new ApiError('github/rejected', `GitHub rejected the change: ${detail}`, 422)
  }
  return new ApiError('github/http', `GitHub answered HTTP ${status}: ${detail}`, 502)
}

/**
 * Persist the folder as one commit. The page supplies only a path, repository,
 * branch, folder prefix, and message; sizes and contents stay on the Host.
 * @param {object} input
 */
function scanDirectory(root) {
  return readdir(root, { withFileTypes: true })
}

/** Validate one local folder as a DSH plugin package and describe it. */
async function readPlugin(inputPath) {
  const raw = typeof inputPath === 'string' ? inputPath.trim() : ''
  if (raw.length === 0) throw new ApiError('plugin/path-required', 'Choose a plugin folder first.')
  if (raw.length > 4096) throw new ApiError('plugin/path-invalid', 'That folder path is too long.')
  let root
  try { root = await realpath(raw) } catch { throw new ApiError('plugin/not-found', `No folder exists at ${raw}.`) }
  const info = await stat(root)
  if (!info.isDirectory()) throw new ApiError('plugin/not-directory', `${raw} is not a folder.`)

  const manifestPath = join(root, 'package.json')
  if (!existsSync(manifestPath)) {
    throw new ApiError('plugin/no-manifest', 'This folder has no package.json, so it is not a DSH plugin package.')
  }
  const manifestInfo = await stat(manifestPath)
  if (manifestInfo.size > 1024 * 1024) throw new ApiError('plugin/invalid', 'package.json is larger than 1 MiB.')
  let manifest
  try { manifest = JSON.parse(await readFile(manifestPath, 'utf8')) } catch {
    throw new ApiError('plugin/invalid', 'package.json is not valid JSON.')
  }
  if (!isObject(manifest) || typeof manifest.name !== 'string' || manifest.name.length === 0) {
    throw new ApiError('plugin/invalid', 'package.json must declare a package name.')
  }
  const dsh = isObject(manifest.dsh) ? manifest.dsh : {}
  const bundle = isObject(dsh.bundle) ? dsh.bundle : null
  const client = isObject(dsh.client) ? dsh.client : null
  const patchFields = bundle === null
    ? []
    : Array.isArray(bundle.patch) ? bundle.patch : [bundle.patch]
  const patches = []
  for (const field of patchFields) {
    if (typeof field !== 'string' || field.length === 0) {
      throw new ApiError('plugin/invalid', 'dsh.bundle.patch must name one patch file or a list of patch files.')
    }
    const candidate = await realpath(join(root, field)).catch(() => null)
    if (candidate === null || !within(root, candidate)) {
      throw new ApiError('plugin/invalid', `dsh.bundle.patch points outside the package: ${field}`)
    }
    patches.push(relative(root, candidate).split(sep).join('/'))
  }
  if (patches.length === 0) {
    const fallback = await realpath(join(root, 'cordis.patch.yml')).catch(() => null)
    if (fallback !== null && within(root, fallback)) patches.push('cordis.patch.yml')
  }
  if (patches.length === 0) {
    throw new ApiError(
      'plugin/not-dsh',
      'This folder is not a DSH plugin: package.json needs dsh.bundle.patch, or the folder needs a cordis.patch.yml.',
    )
  }

  return {
    path: root,
    name: manifest.name,
    version: typeof manifest.version === 'string' ? manifest.version : '0.0.0',
    description: typeof manifest.description === 'string' ? manifest.description : '',
    private: manifest.private === true,
    kind: client !== null ? 'client' : 'bundle',
    client: client !== null,
    patches,
  }
}

/** @param {string} root @param {string} target */
function within(root, target) {
  return target === root || target.startsWith(`${root}${sep}`)
}

/** Walk a plugin folder without following symlinks and enforce the upload budget. */
async function collectFiles(root) {
  /** @type {{ path: string, bytes: number }[]} */
  const files = []
  let totalBytes = 0
  const stack = [{ dir: root, rel: '' }]
  while (stack.length > 0) {
    const current = stack.pop()
    let entries
    try { entries = await readdir(current.dir, { withFileTypes: true }) } catch {
      throw new ApiError('plugin/unreadable', `The folder ${current.rel || root} cannot be read.`)
    }
    entries.sort((left, right) => left.name.localeCompare(right.name))
    for (const entry of entries) {
      if (entry.isSymbolicLink()) continue
      const rel = current.rel.length === 0 ? entry.name : `${current.rel}/${entry.name}`
      if (entry.isDirectory()) {
        if (IGNORED_DIRS.has(entry.name)) continue
        stack.push({ dir: join(current.dir, entry.name), rel })
        continue
      }
      if (!entry.isFile() || IGNORED_FILES.has(entry.name)) continue
      const fileInfo = await stat(join(current.dir, entry.name))
      if (files.length >= MAX_FILES) {
        throw new ApiError('plugin/too-many-files', `The plugin has more than ${MAX_FILES} files. Move caches and generated output out of the package.`)
      }
      if (fileInfo.size > MAX_FILE_BYTES) {
        throw new ApiError('plugin/file-too-large', `${rel} is larger than 2 MiB and cannot be committed.`)
      }
      totalBytes += fileInfo.size
      if (totalBytes > MAX_TOTAL_BYTES) {
        throw new ApiError('plugin/too-large', `The plugin is larger than 16 MiB in total. Move caches and generated output out of the package.`)
      }
      files.push({ path: rel, bytes: fileInfo.size, executable: (fileInfo.mode & 0o111) !== 0 })
    }
  }
  files.sort((left, right) => left.path.localeCompare(right.path))
  return { files, totalBytes }
}

/** Read a token: the stored grant first, then the launching environment. */
async function readToken(ctx) {
  let stored = null
  for (const key of [RECORD_KEY, LEGACY_RECORD_KEY]) {
    try {
      const record = await ctx.credentials.readRecord(key)
      if (record !== undefined && record !== null && record.kind === 'grant'
        && isObject(record.payload) && typeof record.payload.token === 'string'
        && record.payload.token.length > 0) {
        stored = record.payload.token
        break
      }
    } catch {
      // A replaced credential provider is reported by sign-in; status stays usable.
    }
  }
  if (stored !== null) return { token: stored, source: 'store' }
  const environment = process.env.GITHUB_TOKEN || process.env.GH_TOKEN || ''
  if (environment.length > 0) return { token: environment, source: 'environment' }
  return { token: null, source: null }
}

/** @param {string} token */
async function githubUser(token) {
  const response = await github('/user', { token })
  const user = response.data
  return {
    login: typeof user?.login === 'string' ? user.login : '',
    name: typeof user?.name === 'string' ? user.name : '',
    htmlUrl: typeof user?.html_url === 'string' ? user.html_url : 'https://github.com',
  }
}

/** @param {string} token */
async function requireToken(token) {
  if (typeof token !== 'string' || token.length === 0) {
    throw new ApiError('github/sign-in-required', 'Sign in to GitHub first.', 401)
  }
  return token
}

/** @param {any} repo */
function mapRepo(repo) {
  return {
    fullName: typeof repo.full_name === 'string' ? repo.full_name : '',
    name: typeof repo.name === 'string' ? repo.name : '',
    owner: typeof repo.owner?.login === 'string' ? repo.owner.login : '',
    private: repo.private === true,
    archived: repo.archived === true,
    defaultBranch: typeof repo.default_branch === 'string' && repo.default_branch.length > 0 ? repo.default_branch : 'main',
    description: typeof repo.description === 'string' ? repo.description : '',
    canPush: isObject(repo.permissions) ? repo.permissions.push !== false : true,
    updatedAt: typeof repo.pushed_at === 'string' ? repo.pushed_at : (typeof repo.updated_at === 'string' ? repo.updated_at : ''),
  }
}

/** @param {string} value */
function repositoryOf(value) {
  const raw = typeof value === 'string' ? value.trim() : ''
  const match = /^([A-Za-z0-9][A-Za-z0-9_.-]{0,99})\/([A-Za-z0-9][A-Za-z0-9_.-]{0,99})$/.exec(raw)
  if (match === null) throw new ApiError('repo/invalid', 'Choose a repository as owner/name, for example octocat/dsh-plugins.')
  return { owner: match[1], name: match[2], fullName: `${match[1]}/${match[2]}` }
}

/** @param {unknown} value @param {string} fallback */
function branchOf(value, fallback) {
  const raw = typeof value === 'string' ? value.trim() : ''
  const branch = raw.length > 0 ? raw : fallback
  if (typeof branch !== 'string' || branch.length === 0 || branch.length > 200) {
    throw new ApiError('branch/invalid', 'Use a branch name between 1 and 200 characters.')
  }
  if (/\s/.test(branch) || /[~^:?*\[\\]/.test(branch) || branch.includes('..') || branch.includes('@{')
    || branch.startsWith('/') || branch.endsWith('/') || branch.startsWith('.') || branch.endsWith('.')
    || branch.includes('//')) {
    throw new ApiError('branch/invalid', `The branch name “${branch}” is not a valid Git branch name.`)
  }
  return branch
}

/** @param {unknown} value */
function prefixOf(value) {
  const raw = typeof value === 'string' ? value.trim().replace(/\\/g, '/') : ''
  const clean = raw.replace(/^\/+|\/+$/g, '')
  if (clean.length === 0) return ''
  if (clean.length > 240) throw new ApiError('folder/invalid', 'The repository folder is too long.')
  const segments = clean.split('/')
  for (const segment of segments) {
    if (segment.length === 0 || segment === '.' || segment === '..' || /[\u0000-\u001f]/.test(segment)) {
      throw new ApiError('folder/invalid', 'The repository folder must be a relative path without "." or ".." segments.')
    }
  }
  if (segments[0] === '.git') throw new ApiError('folder/invalid', 'The repository folder cannot be inside .git.')
  return segments.join('/')
}

/** @param {unknown} value */
function messageOfCommit(value) {
  const raw = typeof value === 'string' ? value.trim() : ''
  if (raw.length > 5000) throw new ApiError('commit/invalid', 'The commit message is longer than 5000 characters.')
  return raw
}

/** Run an async worker per item with a small concurrency window. */
async function mapLimit(items, limit, worker) {
  const results = new Array(items.length)
  let next = 0
  async function run() {
    while (true) {
      const index = next
      next += 1
      if (index >= items.length) return
      results[index] = await worker(items[index], index)
    }
  }
  const lanes = Math.max(1, Math.min(limit, items.length))
  await Promise.all(Array.from({ length: lanes }, () => run()))
  return results
}

/** @param {import('node:fs').Dirent} entry */
function isVisibleDirectory(entry) {
  return entry.isDirectory() && !entry.isSymbolicLink() && !IGNORED_DIRS.has(entry.name)
}

/**
 * Host entry: register the owner-only command route.
 * @param {import('@deepseek-ai/cordis').Context} ctx
 * @param {{ apiBase?: string, defaultRoot?: string }} [config]
 */
export function apply(ctx, config = {}) {
  const configuredApiBase = typeof config?.apiBase === 'string' ? config.apiBase.trim().replace(/\/+$/g, '') : ''
  if (configuredApiBase.length > 0) {
    let parsed
    try { parsed = new URL(configuredApiBase) } catch { throw new Error('github-plugin-publisher: apiBase must be an https URL') }
    if (parsed.protocol !== 'https:') throw new Error('github-plugin-publisher: apiBase must use https')
    API_BASE = configuredApiBase
  }
  const configuredRoot = typeof config?.defaultRoot === 'string' && config.defaultRoot.trim().length > 0
    ? config.defaultRoot.trim()
    : ''

  /** @param {string} [root] */
  function defaultRoot(root) {
    if (typeof root === 'string' && root.trim().length > 0) return resolve(root.trim())
    if (configuredRoot.length > 0) return resolve(configuredRoot)
    const cwd = process.cwd()
    const nested = join(cwd, 'DSH')
    if (existsSync(nested)) return nested
    return cwd
  }

  /** @param {any} request */
  async function handle(request) {
    let payload
    try { payload = await request.json() } catch {
      return fail(new ApiError('request/invalid', 'Send one JSON object.', 400))
    }
    if (!isObject(payload) || typeof payload.action !== 'string') {
      return fail(new ApiError('request/invalid', 'Send one JSON object with an action.', 400))
    }
    const action = payload.action
    const tokenState = await readToken(ctx)

    if (action === 'status') {
      const base = {
        apiBase: API_BASE,
        defaultRoot: defaultRoot(),
        limits: { maxFiles: MAX_FILES, maxFileBytes: MAX_FILE_BYTES, maxTotalBytes: MAX_TOTAL_BYTES },
      }
      if (tokenState.token === null) return ok({ connected: false, source: null, ...base })
      try {
        const user = await githubUser(tokenState.token)
        return ok({ connected: true, source: tokenState.source, ...user, ...base })
      } catch (error) {
        if (error instanceof ApiError && error.code === 'github/unauthorized') {
          return ok({ connected: false, source: tokenState.source, tokenRejected: true, ...base })
        }
        throw error
      }
    }

    if (action === 'signIn') {
      const token = typeof payload.token === 'string' ? payload.token.trim() : ''
      if (token.length < 20 || token.length > 512) {
        throw new ApiError('github/token-invalid', 'Paste a complete GitHub token.', 400)
      }
      let user
      try { user = await githubUser(token) } catch (error) {
        if (error instanceof ApiError && error.code === 'github/unauthorized') {
          throw new ApiError('github/token-rejected', 'GitHub rejected that token. Create a token with the repo scope and paste it again.', 401)
        }
        throw error
      }
      await ctx.credentials.modifyRecord(RECORD_KEY, async () => ({ kind: 'grant', payload: { token } }))
      return ok({ connected: true, source: 'store', ...user, apiBase: API_BASE, defaultRoot: defaultRoot() })
    }

    if (action === 'signOut') {
      await ctx.credentials.deleteRecord(RECORD_KEY)
      await ctx.credentials.deleteRecord(LEGACY_RECORD_KEY)
      const remaining = await readToken(ctx)
      return ok({ connected: false, source: remaining.source })
    }

    if (action === 'repos') {
      const token = await requireToken(tokenState.token)
      const user = await githubUser(token)
      /** @type {any[]} */
      const items = []
      for (let page = 1; page <= 3; page += 1) {
        const response = await github(
          `/user/repos?per_page=100&page=${page}&sort=updated&affiliation=owner,collaborator,organization_member`,
          { token },
        )
        const batch = Array.isArray(response.data) ? response.data : []
        for (const repo of batch) items.push(mapRepo(repo))
        if (batch.length < 100 || !/\brel="next"/.test(response.headers.get('link') ?? '')) break
        if (items.length >= MAX_REPOS) break
      }
      const unique = [...new Map(items.map(item => [item.fullName, item])).values()]
      unique.sort((left, right) => right.updatedAt.localeCompare(left.updatedAt) || left.fullName.localeCompare(right.fullName))
      return ok({ login: user.login, items: unique.slice(0, MAX_REPOS) })
    }

    if (action === 'createRepo') {
      const token = await requireToken(tokenState.token)
      const name = typeof payload.name === 'string' ? payload.name.trim() : ''
      if (!/^[A-Za-z0-9][A-Za-z0-9_.-]{0,99}$/.test(name)) {
        throw new ApiError('repo/invalid-name', 'Use a repository name with letters, digits, dots, hyphens, or underscores.')
      }
      const description = typeof payload.description === 'string' ? payload.description.trim().slice(0, 350) : ''
      const response = await github('/user/repos', {
        token,
        method: 'POST',
        body: { name, private: payload.private === true, description, auto_init: true },
      })
      return ok(mapRepo(response.data))
    }

    if (action === 'scan') {
      const root = defaultRoot(typeof payload.root === 'string' ? payload.root : '')
      const info = await stat(root).catch(() => null)
      if (info === null || !info.isDirectory()) throw new ApiError('root/not-found', `No folder exists at ${root}.`)
      /** @type {any[]} */
      const candidates = []
      /** @type {{ path: string, message: string }[]} */
      const rejected = []
      const seen = new Set()
      const add = async (candidatePath) => {
        if (candidates.length >= PLUGIN_SCAN_LIMIT || seen.has(candidatePath)) return
        seen.add(candidatePath)
        try {
          const plugin = await readPlugin(candidatePath)
          candidates.push({
            path: plugin.path,
            name: plugin.name,
            version: plugin.version,
            kind: plugin.kind,
            description: plugin.description,
          })
        } catch (error) {
          if (rejected.length < 20) rejected.push({ path: candidatePath, message: messageOf(error) })
        }
      }
      if (existsSync(join(root, 'package.json'))) await add(root)
      const entries = await scanDirectory(root)
      entries.sort((left, right) => left.name.localeCompare(right.name))
      for (const entry of entries) {
        if (!isVisibleDirectory(entry)) continue
        const candidate = join(root, entry.name)
        if (!existsSync(join(candidate, 'package.json'))) continue
        await add(candidate)
        if (candidates.length >= PLUGIN_SCAN_LIMIT) break
      }
      candidates.sort((left, right) => left.name.localeCompare(right.name))
      return ok({ root, candidates, rejected })
    }

    if (action === 'inspect') {
      const plugin = await readPlugin(payload.path)
      const listing = await collectFiles(plugin.path)
      return ok({ ...plugin, files: listing.files, totalBytes: listing.totalBytes })
    }

    if (action === 'commit') {
      const token = await requireToken(tokenState.token)
      const plugin = await readPlugin(payload.path)
      const repo = repositoryOf(payload.repo)
      const repoPath = `/repos/${repo.fullName}`
      const repoInfo = await github(repoPath, { token })
      const repoData = repoInfo.data
      if (isObject(repoData?.permissions) && repoData.permissions.push === false) {
        throw new ApiError('repo/no-push', `This token cannot push to ${repo.fullName}. Choose a repository you can write to.`, 403)
      }
      const fallbackBranch = typeof repoData?.default_branch === 'string' && repoData.default_branch.length > 0
        ? repoData.default_branch
        : 'main'
      const branch = branchOf(payload.branch, fallbackBranch)
      const prefix = prefixOf(payload.folder)
      const listing = await collectFiles(plugin.path)
      if (listing.files.length === 0) throw new ApiError('plugin/empty', 'This plugin folder contains no files to commit.')
      const requestedMessage = messageOfCommit(payload.message)
      const message = requestedMessage.length > 0 ? requestedMessage : `Add ${plugin.name} DSH plugin`

      const encodedBranch = encodeURIComponent(branch)
      const branchRef = await github(`${repoPath}/git/ref/heads/${encodedBranch}`, { token, allow404: true })
      let baseSha = typeof branchRef.data?.object?.sha === 'string' ? branchRef.data.object.sha : null
      const branchExists = branchRef.status !== 404
      let baseTree = null
      let parents = []
      if (baseSha === null && !branchExists && branch !== fallbackBranch) {
        const defaultRef = await github(`${repoPath}/git/ref/heads/${encodeURIComponent(fallbackBranch)}`, { token, allow404: true })
        const defaultSha = typeof defaultRef.data?.object?.sha === 'string' ? defaultRef.data.object.sha : null
        if (defaultSha !== null) baseSha = defaultSha
      }
      if (baseSha !== null) {
        const baseCommit = await github(`${repoPath}/git/commits/${baseSha}`, { token })
        baseTree = typeof baseCommit.data?.tree?.sha === 'string' ? baseCommit.data.tree.sha : null
        parents = [baseSha]
      }

      const contents = await mapLimit(listing.files, 4, async (file) => {
        const buffer = await readFile(join(plugin.path, ...file.path.split('/')))
        return { path: file.path, bytes: buffer.length, executable: file.executable === true, content: buffer.toString('base64') }
      })

      const blobShas = await mapLimit(contents, 6, async (file) => {
        const response = await github(`${repoPath}/git/blobs`, {
          token,
          method: 'POST',
          body: { content: file.content, encoding: 'base64' },
        })
        if (typeof response.data?.sha !== 'string') throw new ApiError('github/unexpected', 'GitHub did not return a blob id.')
        return response.data.sha
      })

      const treeEntries = contents.map((file, index) => ({
        path: prefix.length > 0 ? `${prefix}/${file.path}` : file.path,
        mode: file.executable ? '100755' : '100644',
        type: 'blob',
        sha: blobShas[index],
      }))
      const tree = await github(`${repoPath}/git/trees`, {
        token,
        method: 'POST',
        body: { tree: treeEntries, ...(baseTree === null ? {} : { base_tree: baseTree }) },
      })
      if (typeof tree.data?.sha !== 'string') throw new ApiError('github/unexpected', 'GitHub did not return a tree id.')
      const commit = await github(`${repoPath}/git/commits`, {
        token,
        method: 'POST',
        body: { message, tree: tree.data.sha, parents },
      })
      if (typeof commit.data?.sha !== 'string') throw new ApiError('github/unexpected', 'GitHub did not return a commit id.')
      if (branchExists) {
        await github(`${repoPath}/git/refs/heads/${encodedBranch}`, {
          token,
          method: 'PATCH',
          body: { sha: commit.data.sha, force: false },
        })
      } else {
        await github(`${repoPath}/git/refs`, {
          token,
          method: 'POST',
          body: { ref: `refs/heads/${branch}`, sha: commit.data.sha },
        })
      }
      return ok({
        repo: repo.fullName,
        branch,
        folder: prefix,
        plugin: { name: plugin.name, version: plugin.version },
        fileCount: contents.length,
        totalBytes: contents.reduce((sum, file) => sum + file.bytes, 0),
        sha: commit.data.sha,
        commitUrl: typeof commit.data.html_url === 'string' ? commit.data.html_url : `https://github.com/${repo.fullName}/commit/${commit.data.sha}`,
      })
    }

    throw new ApiError('request/unknown', `Unknown action “${action}”.`, 400)
  }

  ctx.effect(() => ctx.connection.fetch.register({
    path: API_PATH,
    methods: ['POST'],
    requestBody: 'buffered',
    fetch: async (request) => {
      try { return await handle(request) } catch (error) { return fail(error) }
    },
  }), 'github-plugin-publisher: command route')
}

