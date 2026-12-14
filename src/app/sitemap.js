import { SITE_URL } from '@/lib/site'
import { about, publishedProjects } from '@/data/content'
import { publishedPosts } from '@/data/blog'
import { servicePages } from '@/data/service-pages'

/**
 * Every public, indexable route — regenerated on each build.
 *
 * Project and post entries come from `publishedProjects` and `publishedPosts`,
 * never from a second hardcoded list, so a draft cannot be listed here while
 * being 404 everywhere else. There is exactly one entry per URL and no route
 * appears twice.
 *
 * Every <loc> is byte-identical to the canonical tag the corresponding page
 * emits. Next resolves `canonical: '/'` to the bare origin with no trailing
 * slash, so the home entry carries none either — a sitemap URL that differs
 * from the page's own canonical by one character is a duplicate-URL signal.
 *
 * lastModified is the date a page's content last changed, written by hand.
 * Stamping the build time on everything tells Google each deploy rewrote the
 * whole site, and Google ignores lastmod once it proves unreliable. Update the
 * date when the words change; case studies carry none because no edit date is
 * recorded for them.
 */
const SERVICES_UPDATED = '2026-12-14'

export default function sitemap() {
  const newestPost = publishedPosts.map((post) => post.date).sort().at(-1)

  const routes = [
    { path: '', lastModified: '2026-12-14', changeFrequency: 'monthly', priority: 1 },
    { path: '/services', lastModified: SERVICES_UPDATED, changeFrequency: 'monthly', priority: 0.9 },
    { path: '/projects', lastModified: '2026-11-26', changeFrequency: 'monthly', priority: 0.8 },
    { path: '/blog', lastModified: newestPost, changeFrequency: 'monthly', priority: 0.7 },
    {
      path: '/about',
      lastModified: '2026-12-14',
      changeFrequency: 'yearly',
      priority: 0.7,
      images: [`${SITE_URL}${about.image.src}`],
    },
  ]

  return [
    ...routes.map((route) => ({
      url: `${SITE_URL}${route.path}`,
      lastModified: route.lastModified,
      changeFrequency: route.changeFrequency,
      priority: route.priority,
      images: route.images,
    })),
    ...servicePages.map((service) => ({
      url: `${SITE_URL}/services/${service.slug}`,
      lastModified: SERVICES_UPDATED,
      changeFrequency: 'monthly',
      priority: 0.8,
      images: service.image && [`${SITE_URL}${service.image.src}`],
    })),
    ...publishedProjects.map((project) => ({
      url: `${SITE_URL}/projects/${project.slug}`,
      changeFrequency: 'yearly',
      priority: 0.6,
    })),
    /* An article's lastModified is its publish date, not the build time — a
       rebuild does not mean the writing changed. */
    ...publishedPosts.map((post) => ({
      url: `${SITE_URL}/blog/${post.slug}`,
      lastModified: post.date,
      changeFrequency: 'yearly',
      priority: 0.6,
    })),
  ]
}
