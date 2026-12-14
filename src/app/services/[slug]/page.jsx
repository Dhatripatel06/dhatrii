import Link from 'next/link'
import { notFound } from 'next/navigation'
import { ArrowLeft, ArrowUpRight, CheckCircle2 } from 'lucide-react'

import JsonLd from '@/components/JsonLd'
import { profile, publishedProjects, whatsappHref } from '@/data/content'
import { publishedPosts } from '@/data/blog'
import { servicePages } from '@/data/service-pages'
import { buildMetadata } from '@/lib/seo'
import { breadcrumbSchema, faqSchema, servicePageSchema } from '@/lib/schema'
import ArrowButton from '@/components/ui/ArrowButton'
import Reveal from '@/components/ui/Reveal'
import SmartImage from '@/components/ui/SmartImage'

const findService = (slug) => servicePages.find((service) => service.slug === slug)

export function generateStaticParams() {
  return servicePages.map((service) => ({ slug: service.slug }))
}

export async function generateMetadata({ params }) {
  const { slug } = await params
  const service = findService(slug)
  if (!service) return {}
  return buildMetadata({
    title: service.metaTitle,
    description: service.metaDescription,
    path: `/services/${service.slug}`,
  })
}

export default async function ServiceDetailPage({ params }) {
  const { slug } = await params
  const service = findService(slug)
  if (!service) notFound()

  const relatedProjects = service.relatedProjects
    .map((projectSlug) => publishedProjects.find((project) => project.slug === projectSlug))
    .filter(Boolean)
  const relatedPosts = service.relatedPosts
    .map((postSlug) => publishedPosts.find((post) => post.slug === postSlug))
    .filter(Boolean)

  return (
    <>
      {/* FAQPage mirrors the questions rendered further down this page. */}
      <JsonLd
        schema={[
          servicePageSchema(service),
          breadcrumbSchema(['Services', '/services'], [service.title, `/services/${service.slug}`]),
          faqSchema(service.faqs),
        ]}
      />
      <section className="section pt-36 sm:pt-44" aria-labelledby="service-heading">
        <div className="shell">
          <Reveal>
            <Link href="/services" className="inline-flex items-center gap-2 text-sm text-muted transition-colors hover:text-accent">
              <ArrowLeft size={16} aria-hidden="true" />
              All services
            </Link>
            <p className="mt-10 text-xs uppercase tracking-[0.22em] text-accent">Dhatrii · Digital solutions</p>
            <h1 id="service-heading" className="mt-5 max-w-4xl font-display text-[clamp(2.4rem,7vw,4.8rem)] font-bold leading-[0.98] tracking-[-0.045em]">
              {service.title}
            </h1>
            <p className="mt-7 max-w-2xl text-pretty text-lg leading-relaxed text-text/90">{service.summary}</p>
            <p className="mt-4 max-w-2xl text-pretty leading-relaxed text-muted">{service.intro}</p>
            <div className="mt-8 flex flex-wrap gap-3">
              <ArrowButton href={whatsappHref}>Discuss this service</ArrowButton>
              <a href={`mailto:${profile.email}?subject=${encodeURIComponent(`Project enquiry: ${service.title}`)}`} className="inline-flex items-center gap-2 rounded-full border border-line px-6 py-3.5 text-sm font-medium text-text transition-colors hover:border-accent/40 hover:text-accent">
                Email Dhatri <ArrowUpRight size={15} aria-hidden="true" />
              </a>
            </div>
          </Reveal>

          <div className="mt-16 grid gap-6 lg:grid-cols-[0.85fr_1.15fr]">
            <Reveal className="rounded-card border border-line bg-surface p-7 sm:p-9">
              <p className="text-xs uppercase tracking-[0.18em] text-muted">Who this is for</p>
              <h2 className="mt-4 font-display text-2xl font-bold">Is this right for your project?</h2>
              <p className="mt-4 leading-relaxed text-muted">{service.bestFor}</p>
              <div className="mt-8 border-t border-line pt-6">
                <p className="text-sm font-semibold">Delivered by Dhatri Patel</p>
                <p className="mt-2 text-sm leading-relaxed text-muted">Dhatrii is Dhatri Patel’s digital solutions practice. Dhatri leads the project directly and can bring in specialist collaborators when a project needs additional expertise.</p>
                <Link href="/about" className="link-underline mt-3 inline-block text-sm font-medium text-accent">
                  About Dhatri Patel
                </Link>
              </div>
            </Reveal>

            <Reveal className="rounded-card border border-line bg-surface p-7 sm:p-9">
              <p className="text-xs uppercase tracking-[0.18em] text-muted">What you can expect</p>
              <h2 className="mt-4 font-display text-2xl font-bold">Project deliverables</h2>
              <ul className="mt-6 grid gap-4 sm:grid-cols-2">
                {service.deliverables.map((item) => (
                  <li key={item} className="flex items-start gap-3 text-sm leading-relaxed text-text/85">
                    <CheckCircle2 size={17} className="mt-0.5 shrink-0 text-accent" aria-hidden="true" />
                    {item}
                  </li>
                ))}
              </ul>
            </Reveal>
          </div>

          {service.image && (
            <Reveal as="figure" className="mx-auto mt-10 max-w-[440px]">
              <div className="relative aspect-[6/7] overflow-hidden rounded-card">
                <SmartImage
                  src={service.image.src}
                  alt={service.image.alt}
                  sizes="(min-width: 480px) 440px, 100vw"
                  className="h-full w-full object-cover"
                />
              </div>
              <figcaption className="mt-3 text-center text-xs text-muted">{service.image.caption}</figcaption>
            </Reveal>
          )}

          <Reveal className="mt-10 rounded-card border border-line bg-surface p-7 sm:p-9">
            <p className="text-xs uppercase tracking-[0.18em] text-muted">Why businesses ask for this</p>
            <h2 className="mt-4 font-display text-2xl font-bold">Problems it solves</h2>
            <ul className="mt-6 grid gap-4 sm:grid-cols-2">
              {service.problems.map((item) => (
                <li key={item} className="flex items-start gap-3 text-sm leading-relaxed text-text/85">
                  <span aria-hidden="true" className="mt-2 h-1 w-1 shrink-0 rounded-full bg-accent" />
                  {item}
                </li>
              ))}
            </ul>
          </Reveal>

          <Reveal className="mt-6 rounded-card border border-line bg-sunken p-7 sm:p-9">
            <p className="text-xs uppercase tracking-[0.18em] text-muted">How we work</p>
            <h2 className="mt-4 font-display text-2xl font-bold">A clear path from scope to delivery</h2>
            <ol className="mt-7 grid gap-5 md:grid-cols-2">
              {service.approach.map((step, index) => (
                <li key={step} className="flex gap-4">
                  <span className="font-display text-lg font-bold text-accent">0{index + 1}</span>
                  <p className="text-sm leading-relaxed text-muted">{step}</p>
                </li>
              ))}
            </ol>
            <p className="mt-8 border-t border-line pt-6 text-sm leading-relaxed text-muted">{service.scopeNote}</p>
          </Reveal>

          <Reveal className="mt-6 rounded-card border border-line bg-surface p-7 sm:p-9">
            <p className="text-xs uppercase tracking-[0.18em] text-muted">Built with</p>
            <h2 className="mt-4 font-display text-2xl font-bold">Technologies</h2>
            <ul className="mt-6 flex flex-wrap gap-2.5">
              {service.technologies.map((item) => (
                <li key={item} className="rounded-full border border-line bg-white/[0.03] px-4 py-2 text-sm">
                  {item}
                </li>
              ))}
            </ul>
          </Reveal>

          {relatedProjects.length > 0 && (
            <Reveal className="mt-6 rounded-card border border-line bg-surface p-7 sm:p-9">
              <p className="text-xs uppercase tracking-[0.18em] text-muted">Relevant work</p>
              <h2 className="mt-4 font-display text-2xl font-bold">See related projects</h2>
              <ul className="mt-6 flex flex-col gap-5">
                {relatedProjects.map((project) => (
                  <li key={project.slug}>
                    <Link href={`/projects/${project.slug}`} className="inline-flex items-center gap-2 font-medium transition-colors hover:text-accent">
                      {project.title} <ArrowUpRight size={14} aria-hidden="true" />
                    </Link>
                    <p className="mt-1 text-sm leading-relaxed text-muted">{project.detail.lede}</p>
                  </li>
                ))}
              </ul>
            </Reveal>
          )}

          <Reveal className="mt-6 rounded-card border border-line bg-surface p-7 sm:p-9">
            <p className="text-xs uppercase tracking-[0.18em] text-muted">Before you ask</p>
            <h2 className="mt-4 font-display text-2xl font-bold">Frequently asked questions</h2>
            <div className="mt-6 flex flex-col gap-7">
              {service.faqs.map((item) => (
                <div key={item.q}>
                  <h3 className="font-display font-bold tracking-[-0.02em]">{item.q}</h3>
                  <p className="mt-2 text-pretty text-sm leading-relaxed text-muted">{item.a}</p>
                </div>
              ))}
            </div>
            {relatedPosts.length > 0 && (
              <div className="mt-8 border-t border-line pt-6">
                <h3 className="text-xs uppercase tracking-[0.18em] text-muted">Further reading</h3>
                <ul className="mt-4 flex flex-col gap-3">
                  {relatedPosts.map((post) => (
                    <li key={post.slug}>
                      <Link href={`/blog/${post.slug}`} className="text-sm font-medium transition-colors hover:text-accent">
                        {post.title}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </Reveal>

          <Reveal className="mt-6 rounded-card border border-accent/30 bg-surface p-8 text-center sm:p-12">
            <p className="text-xs uppercase tracking-[0.18em] text-accent">Work with Dhatrii</p>
            <h2 className="mt-4 font-display text-3xl font-bold tracking-tight">Tell me what you need to build.</h2>
            <p className="mx-auto mt-4 max-w-xl text-muted">Share the goal, the users and any deadline. I’ll help define a practical scope before you commit to a build.</p>
            <div className="mt-8 flex flex-wrap justify-center gap-3">
              <ArrowButton href={whatsappHref}>Message on WhatsApp</ArrowButton>
              <a href={`mailto:${profile.email}`} className="inline-flex items-center gap-2 rounded-full border border-line px-6 py-3.5 text-sm font-medium hover:border-accent/40 hover:text-accent">
                {profile.email}
              </a>
            </div>
          </Reveal>
        </div>
      </section>
    </>
  )
}
