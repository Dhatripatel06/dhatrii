/**
 * Tells IndexNow (Bing and other participating search engines) which pages
 * changed. Google does not use IndexNow.
 *
 *   npm run indexnow                 # pages whose sitemap lastmod is recent
 *   npm run indexnow -- --all        # every page, for the first run
 *   npm run indexnow -- --dry-run    # print the URLs without sending them
 *
 * Runs after each production deploy from .github/workflows/indexnow.yml. The key
 * is public by design: serving it from the site is what proves ownership.
 */
const HOST = 'www.dhatrii.me'
const KEY = '1b9caf0c81fcb85725f5272235603ad0'
const KEY_URL = `https://${HOST}/${KEY}.txt`
const RECENT_DAYS = 3

const all = process.argv.includes('--all')
const dryRun = process.argv.includes('--dry-run')

const read = async (url) => {
  const response = await fetch(url)
  if (!response.ok) throw new Error(`${url} returned HTTP ${response.status}`)
  return response.text()
}

const cutoff = Date.now() - RECENT_DAYS * 24 * 60 * 60 * 1000
const sitemap = await read(`https://${HOST}/sitemap.xml`)
const pages = [...sitemap.matchAll(/<url>([\s\S]*?)<\/url>/g)].map(([, entry]) => ({
  loc: entry.match(/<loc>(.*?)<\/loc>/)[1],
  lastmod: entry.match(/<lastmod>(.*?)<\/lastmod>/)?.[1],
}))
if (pages.length === 0) throw new Error('No pages found in the sitemap')

const urlList = pages
  .filter((page) => all || (page.lastmod && Date.parse(page.lastmod) >= cutoff))
  .map((page) => page.loc)

console.log(`${urlList.length} of ${pages.length} pages to submit`)
urlList.forEach((url) => console.log(`  ${url}`))

if (urlList.length > 0 && !dryRun) {
  if ((await read(KEY_URL)).trim() !== KEY) throw new Error(`${KEY_URL} does not contain the key`)

  const response = await fetch('https://api.indexnow.org/indexnow', {
    method: 'POST',
    headers: { 'content-type': 'application/json; charset=utf-8' },
    body: JSON.stringify({ host: HOST, key: KEY, keyLocation: KEY_URL, urlList }),
  })
  /* 200 is accepted; 202 is accepted while the key is still being checked. */
  if (!response.ok) throw new Error(`IndexNow returned HTTP ${response.status}: ${await response.text()}`)
  console.log(`IndexNow accepted the request (HTTP ${response.status})`)
}
