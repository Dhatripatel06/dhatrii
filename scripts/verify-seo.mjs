/**
 * Crawls a running build and checks what search engines and AI crawlers receive.
 * Reads raw HTML only, so anything that needs JavaScript counts as missing.
 *
 *   npm run build && npm run start
 *   npm run verify:seo                      # http://localhost:3000
 *   npm run verify:seo -- https://www.dhatrii.me
 */
const base = (process.argv[2] ?? 'http://localhost:3000').replace(/\/$/, '')
const ORIGIN = 'https://www.dhatrii.me'
const errors = []
const warnings = []
const fail = (where, message) => errors.push(`${where}: ${message}`)
const warn = (where, message) => warnings.push(`${where}: ${message}`)

const get = async (path, options) => {
  const response = await fetch(base + path, { redirect: 'manual', ...options })
  return { status: response.status, headers: response.headers, body: await response.text() }
}
const ENTITIES = { amp: '&', lt: '<', gt: '>', quot: '"', '#x27': "'", '#39': "'", nbsp: ' ' }
const decode = (text) => text.replace(/&(#?\w+);/g, (match, name) => ENTITIES[name] ?? match)
const squash = (text) => decode(text).replace(/\s+/g, ' ').trim()
const textOf = (html) =>
  squash(
    html
      .replace(/<(script|style|noscript)\b[\s\S]*?<\/\1>/g, ' ')
      .replace(/<!--[\s\S]*?-->/g, '')
      .replace(/<[^>]+>/g, ' '),
  )
const meta = (html, key) => {
  const tag = html.match(new RegExp(`<meta[^>]*(?:name|property)="${key}"[^>]*>`))?.[0]
  return tag && decode(tag.match(/content="([^"]*)"/)?.[1] ?? '')
}
const walk = (node, visit) => {
  if (Array.isArray(node)) node.forEach((item) => walk(item, visit))
  else if (node && typeof node === 'object') {
    visit(node)
    Object.values(node).forEach((value) => walk(value, visit))
  }
}

/* ------------------------------------------------------- crawler files */
const robots = await get('/robots.txt')
if (robots.status !== 200) fail('/robots.txt', `HTTP ${robots.status}`)
if (!robots.body.includes(`Sitemap: ${ORIGIN}/sitemap.xml`)) fail('/robots.txt', 'no sitemap line')
if (/^Disallow:\s*\/\s*$/m.test(robots.body)) warn('/robots.txt', 'a group blocks the whole site')

const sitemap = await get('/sitemap.xml')
const locs = [...sitemap.body.matchAll(/<loc>(.*?)<\/loc>/g)].map((match) => match[1])
if (sitemap.status !== 200 || locs.length === 0) fail('/sitemap.xml', 'missing or empty')
if (new Set(locs).size !== locs.length) fail('/sitemap.xml', 'duplicate URLs')

const linked = new Map()
const note = (path, from) => linked.has(path) || linked.set(path, from)
for (const file of ['/llms.txt', '/llms-full.txt']) {
  const { status, headers, body } = await get(file)
  if (status !== 200) fail(file, `HTTP ${status}`)
  if (!headers.get('content-type')?.startsWith('text/plain')) fail(file, 'not text/plain')
  if (/undefined|\[object|\{\{/.test(body)) fail(file, 'unresolved value')
  for (const [url] of body.matchAll(/https:\/\/www\.dhatrii\.me[^\s)]*/g))
    note(new URL(url).pathname, file)
  if (file === '/llms.txt')
    for (const loc of locs)
      if (!body.includes(loc)) fail(file, `does not list ${loc}`)
}

/* --------------------------------------------------------------- pages */
const seen = { title: new Map(), description: new Map() }
const entityNames = new Map()
let schemaCount = 0

for (const loc of locs) {
  const path = new URL(loc).pathname
  const { status, body: html } = await get(path)
  if (status !== 200) {
    fail(path, `HTTP ${status}`)
    continue
  }
  const text = textOf(html)
  const title = decode(html.match(/<title>(.*?)<\/title>/)?.[1] ?? '')
  const description = meta(html, 'description') ?? ''
  const canonical = html.match(/<link rel="canonical" href="([^"]*)"/)?.[1]

  for (const [key, value] of Object.entries({ title, description })) {
    if (!value) fail(path, `no ${key}`)
    if (seen[key].has(value)) fail(path, `same ${key} as ${seen[key].get(value)}`)
    seen[key].set(value, path)
  }
  if (title.length > 65) warn(path, `title is ${title.length} characters`)
  if (description.length > 165) warn(path, `description is ${description.length} characters`)
  if (canonical !== loc) fail(path, `canonical ${canonical} differs from sitemap ${loc}`)
  if (/noindex/.test(meta(html, 'robots') ?? '')) fail(path, 'noindex on a sitemap URL')
  for (const key of ['og:title', 'og:description', 'og:url', 'og:image', 'twitter:card'])
    if (!meta(html, key)) fail(path, `no ${key}`)
  const image = meta(html, 'og:image')
  if (image) {
    const response = await fetch(base + new URL(image).pathname)
    if (!response.ok) fail(path, `og:image HTTP ${response.status}`)
    const size = (await response.arrayBuffer()).byteLength
    if (size > 1_000_000) warn(path, `og:image is ${(size / 1e6).toFixed(1)} MB`)
  }

  const h1 = html.match(/<h1\b/g)?.length ?? 0
  if (h1 !== 1) fail(path, `${h1} h1 elements`)
  let previous = 1
  for (const [, level] of html.matchAll(/<h([1-6])\b/g)) {
    if (Number(level) > previous + 1) warn(path, `heading jumps h${previous} to h${level}`)
    previous = Number(level)
  }
  for (const [tag] of html.matchAll(/<img\b[^>]*>/g))
    if (!/\balt=/.test(tag)) fail(path, 'img without alt')

  const blocks = [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)]
  if (blocks.length === 0) fail(path, 'no JSON-LD')
  for (const [, json] of blocks) {
    let data
    try {
      data = JSON.parse(json)
    } catch (error) {
      fail(path, `invalid JSON-LD: ${error.message}`)
      continue
    }
    for (const item of [data].flat()) {
      schemaCount += 1
      if (item['@context'] !== 'https://schema.org') fail(path, 'JSON-LD without @context')
    }
    walk(data, (node) => {
      if (node['@id'] && node.name) {
        const known = entityNames.get(node['@id'])
        if (known && known !== node.name)
          fail(path, `${node['@id']} is named both "${known}" and "${node.name}"`)
        entityNames.set(node['@id'], node.name)
      }
      if (node['@type'] === 'Question') {
        if (!text.includes(squash(node.name))) fail(path, `FAQ question not on page: ${node.name}`)
        if (!text.includes(squash(node.acceptedAnswer.text)))
          fail(path, `FAQ answer not in HTML: ${node.name}`)
      }
      if (node['@type'] === 'BlogPosting' && !node.author?.name) fail(path, 'article author has no name')
      /* No client gave a star rating, so none may be claimed. A review is
         allowed only when its words and its author are in the served HTML. */
      if (node.aggregateRating || node.reviewRating) fail(path, 'rating markup')
      if (node['@type'] === 'Review') {
        if (!node.author?.name || !text.includes(squash(node.author.name)))
          fail(path, `review author not on page: ${node.author?.name}`)
        if (!node.reviewBody || !text.includes(squash(node.reviewBody)))
          fail(path, `review text not in HTML: ${node.author?.name}`)
      }
    })
  }

  for (const [, href] of html.matchAll(/<a\b[^>]*href="(\/[^"#?]*)/g)) note(href, path)
}

/* --------------------------------------------------------------- links */
for (const [path, from] of linked) {
  const { status } = await get(path)
  if (status !== 200) fail(path, `HTTP ${status}, linked from ${from}`)
}
for (const loc of locs) {
  const path = new URL(loc).pathname
  if (!linked.has(path)) fail(path, 'in the sitemap but nothing links to it')
}
const missing = await get('/this-page-does-not-exist')
if (missing.status !== 404) fail('404 handling', `HTTP ${missing.status}`)

console.log(
  `${base}: ${locs.length} pages, ${schemaCount} JSON-LD items, ${linked.size} internal links checked`,
)
warnings.forEach((line) => console.log(`warn  ${line}`))
errors.forEach((line) => console.log(`FAIL  ${line}`))
console.log(errors.length ? `${errors.length} failures` : 'No failures')
process.exitCode = errors.length ? 1 : 0
