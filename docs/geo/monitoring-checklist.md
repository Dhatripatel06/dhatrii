# Monitoring checklist

All of these are free. Do the first group right after deploying.

## After deploying

- [ ] `npm run verify:seo -- https://www.dhatrii.me` reports no failures.
- [ ] https://www.dhatrii.me/robots.txt, /sitemap.xml, /llms.txt and /llms-full.txt open in a browser.
- [ ] [Google Search Console](https://search.google.com/search-console): submit `sitemap.xml`, then use URL Inspection to request indexing for the home page, `/about` and `/services`.
- [ ] [Bing Webmaster Tools](https://www.bing.com/webmasters): add the site (it can import from Search Console) and submit the sitemap.
- [ ] [Rich Results Test](https://search.google.com/test/rich-results): test one service page, one article and `/about`. FAQ markup is valid but Google shows FAQ results for very few sites, so do not expect one.
- [ ] [Schema Markup Validator](https://validator.schema.org/): test the home page, one service page and one project.
- [ ] [PageSpeed Insights](https://pagespeed.web.dev/): record mobile scores for the home page, one service page and one project.

## Monthly

- [ ] Search Console, Pages: note the indexed count and any new exclusion reasons.
- [ ] Search Console, Performance: note the queries that show the site.
- [ ] Run the prompts in `ai-visibility-testing.md`.

## When content changes

- [ ] Update the matching date in `src/app/sitemap.js`. IndexNow only sends pages dated within the last three days.
- [ ] After deploying, check the IndexNow run under the repository's Actions tab.
- [ ] Run `npm run build`, `npm run start` and `npm run verify:seo`.

## Crawler access

A normal browser test does not prove a crawler gets through, because Vercel's firewall can treat bots differently. Check that bot protection is not challenging verified crawlers, and look for crawler user agents in the request logs.

Only Search Console or Bing Webmaster Tools can confirm that a page is indexed.
