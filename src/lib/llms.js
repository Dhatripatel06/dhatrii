import {
  about,
  approvedTestimonials,
  brandSummary,
  faqs,
  profile,
  publishedProjects,
  socials,
} from '@/data/content'
import { publishedPosts } from '@/data/blog'
import { servicePages } from '@/data/service-pages'
import { SITE_URL } from './site'

/**
 * /llms.txt and /llms-full.txt, built from the same data as the pages.
 *
 * They were a hand-written file, which had already drifted: it described a
 * freelance Flutter developer after the site had become Dhatrii. Generating
 * them means a service, project or article cannot be listed here and missing
 * there. No search engine or assistant promises to read these files.
 */

const stackOf = (project) => project.detail.meta.find((item) => item.label === 'Stack')?.value
const bullets = (items) => items.map((item) => `- ${item}`).join('\n')
const faqText = (items) => items.map((item) => `**${item.q}**\n${item.a}`).join('\n\n')

const identity = () => `# ${profile.brand}

> ${brandSummary}

- Brand: ${profile.brand}
- Founder: ${profile.name}
- Photo of ${profile.name} (the only one to use): ${SITE_URL}${profile.photo}
- Website: ${SITE_URL}/
- Based in: ${profile.location}
- Works with clients in: Bhavnagar, Rajkot, Ahmedabad, the rest of India, and remotely worldwide
- Languages: English, Gujarati, Hindi`

const contact = () => `## Contact

- Contact form: ${SITE_URL}/#contact
- Email: ${profile.email}
- WhatsApp: https://wa.me/${profile.whatsapp}

## Profiles

${bullets(
  socials.map(
    (social) =>
      `[${social.label}](${social.href}): ${social.entity === 'brand' ? profile.brand : profile.name}`,
  ),
)}`

const technologies = () => `## Technologies

${bullets(about.stack.groups.map((group) => `${group.name}: ${group.tools}`))}`

const articles = () => `## Articles

Written by ${profile.name}.

${bullets(
  publishedPosts.map(
    (post) => `[${post.title}](${SITE_URL}/blog/${post.slug}): ${post.description}`,
  ),
)}`

/* Clients' own words, as the What Clients Say section shows them. */
const reviews = () => `## Client reviews

${approvedTestimonials
  .map(
    (item) =>
      `> ${item.quote}\n>\n> — ${[item.name, item.location, item.project && `client for ${item.project}`]
        .filter(Boolean)
        .join(', ')}`,
  )
  .join('\n\n')}`

/* "A, B and C" */
const listOf = (items) =>
  items.length < 2 ? items.join('') : `${items.slice(0, -1).join(', ')} and ${items.at(-1)}`

const join = (...parts) => `${parts.join('\n\n')}\n`

export function llmsTxt() {
  return join(
    identity(),
    `## Services

${bullets(
  servicePages.map(
    (service) => `[${service.title}](${SITE_URL}/services/${service.slug}): ${service.summary}`,
  ),
)}`,
    `## Projects

${listOf(approvedTestimonials.map((item) => item.project))} were client collaborations. The rest are personal, academic and hackathon projects, some built with collaborators.

${bullets(
  publishedProjects.map(
    (project) =>
      `[${project.title}](${SITE_URL}/projects/${project.slug}): ${project.detail.lede} Stack: ${stackOf(project)}.`,
  ),
)}`,
    `## Client reviews

${bullets(
  approvedTestimonials.map(
    (item) => `${item.name} (${item.location}), client for ${item.project}: ${item.quote}`,
  ),
)}`,
    technologies(),
    articles(),
    `## Main pages

${bullets([
  `[Home](${SITE_URL}/): overview, process, client reviews and frequently asked questions`,
  `[About ${profile.name}](${SITE_URL}/about): background, working method and tools`,
  `[Services](${SITE_URL}/services): every service`,
  `[Projects](${SITE_URL}/projects): case studies`,
  `[Blog](${SITE_URL}/blog): articles`,
])}`,
    contact(),
    `## Optional

${bullets([
  `[Full text version](${SITE_URL}/llms-full.txt): complete service details, case studies and FAQs`,
  `[Sitemap](${SITE_URL}/sitemap.xml)`,
])}`,
  )
}

export function llmsFullTxt() {
  return join(
    identity(),
    `## About ${profile.name}

${about.lede}

${about.intro.join('\n\n')}`,
    `## Services

${servicePages
  .map(
    (service) => `### ${service.title}

URL: ${SITE_URL}/services/${service.slug}

${service.summary}

Who it is for: ${service.bestFor}

Problems it solves:
${bullets(service.problems)}

What is included:
${bullets(service.deliverables)}

How it runs:
${service.approach.map((step, index) => `${index + 1}. ${step}`).join('\n')}

Technologies: ${service.technologies.join(', ')}

Scope note: ${service.scopeNote}

${faqText(service.faqs)}`,
  )
  .join('\n\n')}`,
    `## Projects

${publishedProjects
  .map(
    ({ title, slug, detail }) => `### ${title}

URL: ${SITE_URL}/projects/${slug}

${detail.lede}

${detail.meta.map((item) => `${item.label}: ${item.value}`).join('\n')}

Problem: ${detail.problem}

Goal: ${detail.goal}

Features:
${bullets(detail.features)}

Result: ${detail.result.body}

Links:
${bullets(detail.links.map((link) => `${link.label}: ${link.href}`))}`,
  )
  .join('\n\n')}`,
    reviews(),
    `## Frequently asked questions

${faqText(faqs.items)}`,
    technologies(),
    articles(),
    contact(),
  )
}

export const textResponse = (body) =>
  new Response(body, { headers: { 'content-type': 'text/plain; charset=utf-8' } })
