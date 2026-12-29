# GEO audit and implementation report

Date: 14 December 2026. Branch: `feat/geo-implementation`, from `origin/main` (4cef20d). Not deployed.

## Architecture

Next.js 16 App Router on Vercel. Every page is prerendered to static HTML; only `/api/contact` runs on demand. Copy lives in `src/data`, schema builders in `src/lib/schema.js`, and metadata goes through `buildMetadata()` in `src/lib/seo.js`.

## Findings before the work

| Severity | Finding | Status |
| --- | --- | --- |
| Critical | None. Pages were reachable, indexable and returned 200 to the AI crawler user agents tested. | n/a |
| High | Four of five home page FAQ answers were in the FAQPage markup but not in the HTML. | Fixed |
| High | `llms.txt` was hand-written and out of date: it described a freelance Flutter developer, omitted SEO, ecommerce and CRM, and linked to no service page. | Fixed |
| High | Article authors were bare `@id` references with no name, and articles had no visible byline. | Fixed |
| High | The business schema gave "Dhatri Patel" as an alternate name, and the person and business claimed the same social profiles, which merges two entities. | Fixed |
| High | Service pages had about 290 words, with no problems, technologies or questions. | Fixed |
| Medium | Service pages were linked only from `/services`. Project and article pages linked to the hub, not the relevant service. | Fixed |
| Medium | Sitemap `lastmod` was the build time on most URLs. | Fixed |
| Medium | No schema on `/projects`, no ProfilePage on `/about`, no breadcrumbs on service pages. | Fixed |
| Medium | Project share images are the original PNG covers, 1.7 to 1.9 MB each. | Open |
| Low | Page titles mixed "Dhatri Patel" and "Dhatrii" as the brand. | Fixed |
| Low | `/contact` returned 404. | Fixed: redirects to the contact section |
| Low | Content stayed at near-zero opacity when JavaScript was off. | Fixed |
| Low | Some headings lost a space when read as text ("DiscoverySession"). | Fixed |
| Low | Some titles exceed 65 characters and some descriptions 165, so they may be cut in results. | Open |

## Verification

`npm run build` and `npm run lint` pass. The project has no test suite. `npm run verify:seo` was added; it reads raw HTML from a running build and checks status codes, titles, descriptions, canonicals, share images, headings, alt text, JSON-LD, FAQ text, crawler files and internal links.

Result: 26 pages, 69 JSON-LD items, 28 internal links, no failures, 13 length or image-size warnings. Seven pages were also loaded in Chrome at 375, 768 and 1280 px with no horizontal overflow.

Not done: Google Rich Results Test and Schema Markup Validator (they need a public URL), and PageSpeed Insights (its API quota was exhausted), so no Core Web Vitals figures are claimed.

## Open items

1. **Digital Marketing has no page.** Nothing in the project says what it covers. It needs a list of what is delivered, such as paid ads, social media or email.
2. **SEO has no case study**, so that page shows no example work.
3. **Share images** need smaller versions of about 1200x630 and under 300 KB.
4. **LinkedIn could not be checked automatically**; it blocks automated requests. Open the link and confirm.
5. **The GitHub profile** should name Dhatrii and link to dhatrii.me, so the two confirm each other.

## Readiness score

Scored by judgement against the criteria below. It measures readiness, not ranking.

| Criterion | Max | Before | After | Why not full marks |
| --- | --- | --- | --- | --- |
| Crawler access | 15 | 14 | 15 | |
| Content in served HTML | 15 | 11 | 15 | |
| Structured data | 15 | 8 | 14 | Not yet run through Google's validator |
| Entity consistency | 10 | 4 | 8 | GitHub profile does not mention Dhatrii |
| Service and answer content | 15 | 6 | 13 | No Digital Marketing detail or SEO case study |
| Technical SEO | 10 | 7 | 8 | Share images; speed not measured |
| Independent mentions | 10 | 3 | 3 | Few third-party sources |
| Measured visibility | 10 | 0 | 0 | No appearance in the baseline searches |
| **Total** | **100** | **53** | **76** | |

## Update, 28 December 2026: AEO and GEO follow-up

Branch `feat/aeo-geo-reviews`, from `main` (c72d339), after Balkavach and the client reviews were added.

| Finding | Change |
| --- | --- |
| Three real client reviews were on the page with no structured data, and the carousel put only the first one in the served HTML. | Every review is now in the HTML (the hidden cards are inert and hidden from screen readers). The home page Organization carries a `review` for each, word for word, with no rating. `verify:seo` now allows reviews only when their text and author are in the HTML, and still fails on any rating. |
| `/llms.txt` named only Shiftly and One Stop Solution as client work and had no reviews. | The client list comes from the reviews, and both files have a Client reviews section. |
| The Google Business Profile was not linked from the site. | Added to the brand's profiles (contact card, footer, menu, `sameAs`) and as the Organization's `hasMap`. |
| Common assistant questions had no direct answer: agency or freelancer, which technologies, one app for Android and iPhone. | Three FAQ entries, written from facts the site already states; the FAQPage markup follows automatically. |
| Apple, Amazon, DuckDuckGo, Mistral and Meta fetchers were covered only by the `*` group. | Named in the search and user-request groups. No change to what any crawler may read. |
| Sitemap dates for `/` and `/projects` were older than the latest content. | Set to 28 December 2026. |

## Update, 29 December 2026: AI consulting page, images and lengths

- New service page `/services/ai-consulting` (use-case review, feasibility, tool and model choice, written build plan), picked up by the sitemap, the Organization's offer catalogue, the footer, `/services` and both llms files. "AI consulting" added to the business summary, the site description, the Person's `knowsAbout` and the contact form's project types.
- Project covers and the portrait were 1.5 to 1.9 MB PNGs and are now JPEGs of 125 to 196 KB at the same size, with descriptive file names. This closes the share-image open item.
- Every title is now 65 characters or fewer and every description 165 or fewer. A post can set `metaTitle` when its headline is too long for a page title.
- `verify:seo`: 28 pages, 74 JSON-LD items, no failures and no warnings.
- Off-site, still open: dhatrii.me did not appear in web search for its own name on 29 December, and an older portfolio on Vercel (no link to dhatrii.me) did.
