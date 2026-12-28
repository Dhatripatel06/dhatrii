import { SITE_URL } from '@/lib/site'

/**
 * Crawler policy, grouped by what each crawler does with a page.
 *
 * A named group replaces the `*` group for that crawler rather than adding to
 * it, so the /api/ rule has to be repeated in each group that needs it. /api/ is the contact
 * form endpoint: it answers POST only and holds nothing to index.
 *
 * Search and answer crawlers decide whether the site can be found or cited.
 * Training crawlers are a separate choice that does not affect search
 * visibility. They are allowed because the owner wants broad AI discovery; to
 * opt out, change that one group to `disallow: '/'` and leave the rest alone.
 * Their access is exactly what it was before the groups existed: everything.
 */
const PRIVATE = '/api/'

/** Build the index behind Google, Bing, ChatGPT search, Claude, Perplexity,
    Apple (Siri and Spotlight), Amazon (Alexa) and DuckDuckGo's assistant. */
const SEARCH = [
  'Googlebot',
  'Bingbot',
  'OAI-SearchBot',
  'Claude-SearchBot',
  'PerplexityBot',
  'Applebot',
  'Amazonbot',
  'DuckAssistBot',
]

/** Fetch one page because a person asked an assistant about it. */
const USER_REQUESTED = [
  'ChatGPT-User',
  'Claude-User',
  'Perplexity-User',
  'MistralAI-User',
  'Meta-ExternalFetcher',
]

/** Collect pages for model training or grounding, not for search ranking. */
const TRAINING = [
  'GPTBot',
  'ClaudeBot',
  'Google-Extended',
  'Applebot-Extended',
  'Meta-ExternalAgent',
]

export default function robots() {
  return {
    rules: [
      { userAgent: '*', allow: '/', disallow: PRIVATE },
      { userAgent: SEARCH, allow: '/', disallow: PRIVATE },
      { userAgent: USER_REQUESTED, allow: '/', disallow: PRIVATE },
      { userAgent: TRAINING, allow: '/' },
    ],
    sitemap: `${SITE_URL}/sitemap.xml`,
  }
}
