import { SITE_URL } from './site'
import { absolute } from './seo'
import {
  GOOGLE_BUSINESS_PROFILE,
  about,
  approvedTestimonials,
  brandSummary,
  faqs,
  pricing,
  profile,
  projectsIndex,
  publishedProjects,
  socials,
} from '@/data/content'
import { resolveTokens } from '@/data/blog'
import { servicePages } from '@/data/service-pages'

/**
 * JSON-LD builders.
 *
 * Every value here is either read from src/data/content.js — the same source
 * the visible page renders from — or a plain fact about the site. Nothing is
 * asserted that a visitor cannot also read on the page.
 *
 * Deliberately absent, and to stay absent: aggregateRating, reviewCount,
 * reviewRating and award. No client gave a star rating, and none is shown.
 *
 * Client reviews are the one relationship the site does evidence: each entry
 * in `approvedTestimonials` is a client's own words, rendered in the Client
 * Reviews section on the home page. They are marked up there, word for word,
 * and nowhere else.
 */

/* Stable @ids let the graphs on different pages refer to one another instead of
   describing separate, duplicate entities. */
const PERSON_ID = `${SITE_URL}/#dhatri`
const BUSINESS_ID = `${SITE_URL}/#practice`

const WEBSITE_ID = `${SITE_URL}/#website`

/* References carry a type, name and url alongside the @id. The full entity is
   described on the home page, but a crawler reading one article or service page
   on its own cannot follow a bare @id to another URL — it would see an author
   or provider with no name. */
const personRef = () => ({
  '@type': 'Person',
  '@id': PERSON_ID,
  name: profile.name,
  url: `${SITE_URL}/about`,
})
const brandRef = () => ({
  '@type': 'Organization',
  '@id': BUSINESS_ID,
  name: profile.brand,
  url: SITE_URL,
})

const POSTAL_ADDRESS = {
  '@type': 'PostalAddress',
  addressLocality: 'Bhavnagar',
  addressRegion: 'Gujarat',
  addressCountry: 'IN',
}

/** Profile links the site already renders in the hero and footer, split by
    whose profile each one is. sameAs means "is the same entity as", so one URL
    must never be claimed by both the person and the business. */
const sameAsFor = (entity) =>
  socials.filter((social) => social.entity === entity).map((social) => social.href)

/** Skills evidenced by the services offered and the case studies published. */
const KNOWS_ABOUT = [
  'Flutter',
  'Dart',
  'React',
  'Next.js',
  'Firebase',
  'Mobile app development',
  'Web development',
  'MVP development',
  'UI/UX design',
  'On-device machine learning',
  'AI consulting',
  'Technical SEO',
  'Ecommerce development',
  'Custom business software',
]

/* Dhatri's own photos on the site: the hero portrait and the About page
   banner. Naming her in each ImageObject tells search engines and AI tools
   which face belongs to the name, so they stop borrowing a photo of someone
   else who happens to share it. */
const founderPhotos = () => [
  {
    '@type': 'ImageObject',
    '@id': `${SITE_URL}/#dhatri-photo`,
    url: absolute(profile.photo),
    contentUrl: absolute(profile.photo),
    width: 1254,
    height: 1254,
    caption: `${profile.name}, founder of ${profile.brand}`,
    name: profile.name,
  },
  {
    '@type': 'ImageObject',
    '@id': `${SITE_URL}/#dhatri-portrait`,
    url: absolute(profile.portrait),
    contentUrl: absolute(profile.portrait),
    caption: `${profile.name}, founder of ${profile.brand}`,
    name: profile.name,
  },
]

export function personSchema() {
  return {
    '@context': 'https://schema.org',
    '@type': 'Person',
    '@id': PERSON_ID,
    name: profile.name,
    url: `${SITE_URL}/about`,
    image: founderPhotos(),
    jobTitle: 'Founder and Digital Solutions Provider',
    worksFor: brandRef(),
    description:
      'Dhatri Patel is the founder of Dhatrii, an independent digital solutions practice based in Bhavnagar, Gujarat, India, and leads its SEO, website, app, AI and custom software projects directly.',
    email: `mailto:${profile.email}`,
    address: POSTAL_ADDRESS,
    homeLocation: { '@type': 'Place', address: POSTAL_ADDRESS },
    knowsAbout: KNOWS_ABOUT,
    knowsLanguage: ['en', 'gu', 'hi'],
    sameAs: sameAsFor('person'),
  }
}

/* Cities named on the site as places I take work from, plus the remote
   coverage the hero and FAQ both state. */
const AREA_SERVED = [
  { '@type': 'City', name: 'Bhavnagar' },
  { '@type': 'City', name: 'Rajkot' },
  { '@type': 'City', name: 'Ahmedabad' },
  { '@type': 'AdministrativeArea', name: 'Gujarat, India' },
  { '@type': 'Place', name: 'Remote worldwide' },
]

/* Lowest and highest figures actually printed on the pricing card, formatted
   from the same numbers, so priceRange cannot overstate the page. */
function displayedPriceRange() {
  const lows = pricing.plans.map((plan) => plan.inr[0])
  const highs = pricing.plans.map((plan) => plan.inr[1])
  const format = new Intl.NumberFormat('en-IN')
  return `₹${format.format(Math.min(...lows))}–₹${format.format(Math.max(...highs))}`
}

/**
 * `includePricing` gates priceRange, because structured data must reflect what
 * the page actually shows. Figures are rendered in the pricing section on the
 * home page, so the home page's graph may state a range; /services no longer
 * displays any, so its graph must not either.
 *
 * Per-offer priceSpecification is gone entirely — services are not individually
 * priced anywhere visible, and schema must not itemise what the site does not.
 */
/**
 * Client reviews, exactly as the What Clients Say carousel shows them. There is
 * no reviewRating because nobody gave one; Google shows no stars for a
 * business's reviews of itself anyway, so these are here for assistants and
 * search engines to read who the clients were and what they said.
 */
function clientReviews() {
  return approvedTestimonials.map((item) => ({
    '@type': 'Review',
    author: {
      '@type': 'Person',
      name: item.name,
      ...(item.location && { address: item.location }),
    },
    reviewBody: item.quote,
    ...(item.project && { about: { '@type': 'CreativeWork', name: item.project } }),
  }))
}

/**
 * `includeReviews` gates the client reviews the same way: only the home page
 * renders them, so only its graph carries them.
 */
export function professionalServiceSchema({ includePricing = false, includeReviews = false } = {}) {
  return {
    '@context': 'https://schema.org',
    '@type': ['Organization', 'ProfessionalService'],
    '@id': BUSINESS_ID,
    name: profile.brand,
    alternateName: 'Dhatrii Digital Solutions',
    url: SITE_URL,
    description: brandSummary,
    logo: absolute('/favicon.svg'),
    image: absolute('/opengraph-image'),
    email: `mailto:${profile.email}`,
    telephone: `+${profile.whatsapp}`,
    contactPoint: [{
      '@type': 'ContactPoint',
      contactType: 'project enquiries',
      telephone: `+${profile.whatsapp}`,
      email: profile.email,
      availableLanguage: ['English', 'Gujarati', 'Hindi'],
      url: SITE_URL,
    }],
    address: POSTAL_ADDRESS,
    areaServed: AREA_SERVED,
    founder: personRef(),
    ...(includePricing && { priceRange: displayedPriceRange() }),
    ...(includeReviews && approvedTestimonials.length > 0 && { review: clientReviews() }),
    currenciesAccepted: 'INR, USD',
    sameAs: sameAsFor('brand'),
    hasMap: GOOGLE_BUSINESS_PROFILE,
    hasOfferCatalog: {
      '@type': 'OfferCatalog',
      name: 'Digital solutions and software development services',
      itemListElement: servicePages.map((service) => ({
        '@type': 'Offer',
        itemOffered: {
          '@type': 'Service',
          '@id': `${SITE_URL}/services/${service.slug}#service`,
          name: service.title,
          description: service.summary,
          url: `${SITE_URL}/services/${service.slug}`,
          provider: { '@id': BUSINESS_ID },
        },
        url: `${SITE_URL}/services/${service.slug}`,
      })),
    },
  }
}

/**
 * Built from the same `faqs.items` the accordion renders, so every question and
 * answer in the markup is one a visitor can read on the page. There is no
 * separate SEO-only question list, and there must never be one.
 */
export function faqSchema(items = faqs.items) {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: items.map((item) => ({
      '@type': 'Question',
      name: item.q,
      acceptedAnswer: { '@type': 'Answer', text: item.a },
    })),
  }
}

/**
 * A case study describes work, not a product for sale — so there are no offers,
 * no download counts and no ratings. `schemaType` is set per project: only a
 * build that is deployed and publicly usable is typed as an application; the
 * rest are documented work and stay CreativeWork.
 */
export function projectSchema(project) {
  const url = `${SITE_URL}/projects/${project.slug}`

  return {
    '@context': 'https://schema.org',
    '@type': project.schemaType,
    '@id': `${url}#project`,
    name: project.title,
    headline: project.title,
    description: project.detail.lede,
    url,
    ...(project.image && { image: absolute(project.image) }),
    ...(project.applicationCategory && {
      applicationCategory: project.applicationCategory,
      operatingSystem: project.operatingSystem ?? 'Web browser',
    }),
    creator: personRef(),
    keywords: project.detail.meta.find((item) => item.label === 'Stack')?.value,
    inLanguage: 'en',
    isPartOf: {
      '@type': 'CollectionPage',
      '@id': `${SITE_URL}/projects`,
      name: 'Projects',
      url: `${SITE_URL}/projects`,
    },
  }
}

/** Home › …trail, where each crumb is [name, path] and matches a real page. */
export function breadcrumbSchema(...trail) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [['Home', ''], ...trail].map(([name, path], index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name,
      item: `${SITE_URL}${path}`,
    })),
  }
}

/** The projects index as an ordered list of the case studies it shows. */
export function projectListSchema() {
  return {
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    '@id': `${SITE_URL}/projects`,
    url: `${SITE_URL}/projects`,
    name: 'Projects',
    description: projectsIndex.meta.description,
    inLanguage: 'en',
    isPartOf: { '@id': WEBSITE_ID },
    mainEntity: {
      '@type': 'ItemList',
      itemListElement: publishedProjects.map((project, index) => ({
        '@type': 'ListItem',
        position: index + 1,
        name: project.title,
        url: `${SITE_URL}/projects/${project.slug}`,
      })),
    },
  }
}

/** /about is a page about one person; the Person sits inside it as its subject. */
export function profilePageSchema() {
  const { '@context': context, ...person } = personSchema()
  return {
    '@context': context,
    '@type': 'ProfilePage',
    '@id': `${SITE_URL}/about`,
    url: `${SITE_URL}/about`,
    name: `About ${profile.name}`,
    image: absolute(about.image.src),
    primaryImageOfPage: { '@id': `${SITE_URL}/#dhatri-photo` },
    inLanguage: 'en',
    isPartOf: { '@id': WEBSITE_ID },
    mainEntity: person,
  }
}

export function webSiteSchema() {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    '@id': WEBSITE_ID,
    url: SITE_URL,
    name: 'Dhatrii',
    /* "Dhatrii" reads to search engines like a misspelling of other words, so
       the domain is given as a second name Google can show for the site. */
    alternateName: ['dhatrii.me', 'Dhatrii Digital Solutions'],
    inLanguage: 'en',
    publisher: brandRef(),
  }
}

/**
 * An article, authored by the same Person the home page describes.
 *
 * `dateModified` is deliberately the publish date rather than a build
 * timestamp: regenerating the site does not mean the writing changed, and
 * claiming it did is a freshness signal that is not earned.
 */
export function articleSchema(post) {
  const url = `${SITE_URL}/blog/${post.slug}`

  return {
    '@context': 'https://schema.org',
    '@type': 'BlogPosting',
    '@id': url,
    headline: post.title,
    description: post.description,
    url,
    mainEntityOfPage: { '@type': 'WebPage', '@id': url },
    image: absolute(`/blog/${post.slug}/opengraph-image`),
    datePublished: post.date,
    dateModified: post.date,
    author: personRef(),
    publisher: { ...brandRef(), logo: absolute('/favicon.svg') },
    inLanguage: 'en',
    articleSection: post.tag,
    isAccessibleForFree: true,
  }
}

/**
 * An article's own FAQ. Tokens are resolved exactly as the rendered answers
 * resolve them, so a price in the schema matches the price on the page.
 */
export function postFaqSchema(post) {
  return faqSchema(post.faq.map((item) => ({ q: item.q, a: resolveTokens(item.a) })))
}

/** The blog index as a collection of the posts it lists. */
export function blogListSchema(list) {
  return {
    '@context': 'https://schema.org',
    '@type': 'Blog',
    '@id': `${SITE_URL}/blog`,
    url: `${SITE_URL}/blog`,
    name: `${profile.brand} — Writing`,
    inLanguage: 'en',
    publisher: brandRef(),
    blogPost: list.map((post) => ({
      '@type': 'BlogPosting',
      headline: post.title,
      url: `${SITE_URL}/blog/${post.slug}`,
      datePublished: post.date,
      author: personRef(),
    })),
  }
}


/** Service detail structured data mirrors the visible landing-page copy. */
export function servicePageSchema(service) {
  const url = `${SITE_URL}/services/${service.slug}`
  return {
    '@context': 'https://schema.org',
    '@type': 'Service',
    '@id': `${url}#service`,
    name: service.title,
    description: service.summary,
    ...(service.image && { image: absolute(service.image.src) }),
    serviceType: service.title,
    url,
    provider: { ...brandRef(), founder: personRef() },
    areaServed: AREA_SERVED,
  }
}
