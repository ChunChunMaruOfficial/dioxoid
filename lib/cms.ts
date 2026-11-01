import 'server-only'

import { createConnection } from 'node:net'
import { cache } from 'react'
import { getPayload, type Payload } from 'payload'

import config from '@payload-config'
import { replyEmailDefaults } from '@/content/email'
import { homeContent, type HomeData } from '@/content/home'
import { legalContent, type LegalPageData, type LegalSlug } from '@/content/legal'
import { journalArticles } from '@/content/journal'
import { htmlToLexical } from '@/content/lexical'
import { formatRuShortDate, localizeCases, localizeWorkIndex } from '@/content/ru'
import { cases as staticCases, headingId, industrySlug, locales, workCategories, workProjects as staticWorkProjects, type Article, type AuthorProfile, type CaseStudy, type JournalIndexItem, type Locale, type SeoData, type WorkIndexItem } from '@/content/site'
import { socialLinks } from '@/content/social'
import { categoryLabel, getUI } from '@/content/ui'
import { databaseURL } from '@/lib/env'

/*
 * Single gateway between the site and Payload.
 *
 * When the database is reachable, everything rendered comes from the CMS — bundled content is
 * never mixed in, so what an editor saves is exactly what visitors see. Bundled content
 * (content/*.ts) is only served when the database cannot be reached, which keeps builds and
 * the public site alive during an outage. Globals fall back field-by-field to the defaults, so
 * a fresh database still renders a complete page.
 */

type Doc = Record<string, unknown>

export type NavItem = { label: string; href: string }
export type NavigationData = { items: NavItem[] }
export type FooterData = { siteName: string; description: string; email: string; phone: string; address: string; servicesLinks: NavItem[]; socialLinks: Array<{ label: string; url: string }>; availability: boolean }
export type SiteData = { siteName: string; defaultSeoDescription: string }
export type CategoryOption = { slug: string; label: string }
export type Redirect = { to: string; permanent: boolean }

// ---------------------------------------------------------------------------------------------
// Connection

const RETRY_AFTER_MS = 30_000
let unavailableAt = 0
const isBuild = process.env.NEXT_PHASE === 'phase-production-build'
let buildProbe: Promise<boolean> | undefined
let connecting: Promise<Payload | null> | undefined

function reason(error: unknown) { return error instanceof Error ? error.message : String(error) }

/** Cheap TCP check so an unreachable build-time database costs one log line, not an error per worker. */
function databaseReachable(): Promise<boolean> {
  return new Promise((resolve) => {
    try {
      const { hostname, port } = new URL(databaseURL)
      const socket = createConnection({ host: hostname, port: Number(port) || 5432, timeout: 3000 })
      const done = (ok: boolean) => { socket.destroy(); resolve(ok) }
      socket.once('connect', () => done(true)).once('timeout', () => done(false)).once('error', () => done(false))
    } catch { resolve(false) }
  })
}

async function connect(): Promise<Payload | null> {
  if (isBuild) {
    buildProbe ??= databaseReachable().then((ok) => {
      if (!ok) console.warn('[cms] Database not reachable during the build — pages are prerendered from bundled content and refreshed from the CMS when the server starts.')
      return ok
    })
    if (!(await buildProbe)) return null
  }
  // Don't make every render wait on a dead database; try again after a short pause.
  if (unavailableAt && Date.now() - unavailableAt < RETRY_AFTER_MS) return null
  // A page fires several queries at once — share one attempt so an outage is reported once, not per query.
  connecting ??= (async () => {
    try {
      const payload = await getPayload({ config })
      unavailableAt = 0
      return payload
    } catch (error) {
      unavailableAt = Date.now()
      // A warning in development: a local machine without the database is a normal setup, not a page error.
      const log = process.env.NODE_ENV === 'production' ? console.error : console.warn
      log(`[cms] Database unavailable, serving bundled content: ${reason(error)}`)
      return null
    } finally {
      connecting = undefined
    }
  })()
  return connecting
}

async function query<T>(label: string, load: (payload: Payload) => Promise<T>, fallback: () => T): Promise<T> {
  const payload = await connect()
  if (!payload) return fallback()
  try {
    return await load(payload)
  } catch (error) {
    console.error(`[cms] ${label} failed, serving bundled content: ${reason(error)}`)
    return fallback()
  }
}

// ---------------------------------------------------------------------------------------------
// Field helpers

const rel = (value: unknown): Doc | undefined => (value && typeof value === 'object' ? (value as Doc) : undefined)
const str = (value: unknown, fallback = ''): string => (typeof value === 'string' && value.trim() ? value : fallback)
const opt = (value: unknown): string | undefined => str(value) || undefined
const list = (value: unknown): Doc[] => (Array.isArray(value) ? value.map(rel).filter((item): item is Doc => Boolean(item)) : [])
const pad = (value: number) => String(value).padStart(2, '0')

function mediaOf(value: unknown): { image: string; alt: string; caption: string } | undefined {
  const item = rel(value)
  const url = str(item?.url)
  if (!url) return undefined
  // Local uploads come back as absolute URLs on NEXT_PUBLIC_SERVER_URL; keep them host-relative so
  // next/image optimises them from any domain the site is served on.
  const serverURL = process.env.NEXT_PUBLIC_SERVER_URL?.replace(/\/+$/, '')
  const image = serverURL && url.startsWith(`${serverURL}/`) ? url.slice(serverURL.length) : url
  return { image, alt: str(item?.alt), caption: str(item?.caption) }
}

function seoOf(value: unknown): SeoData | undefined {
  const seo = rel(value)
  if (!seo) return undefined
  return { title: opt(seo.title), description: opt(seo.description), keywords: opt(seo.keywords), image: mediaOf(seo.image)?.image, noIndex: seo.noIndex === true }
}

function lexicalText(value: unknown): string {
  const node = rel(value)
  if (!node) return ''
  const parts = [str(node.text), ...(Array.isArray(node.children) ? node.children.map(lexicalText) : []), node.root ? lexicalText(node.root) : '']
  return parts.filter(Boolean).join(' ').replace(/\s+/g, ' ').trim()
}

/** Second-level headings of a rich text, with the ids `ArticleBody` gives them (position among the root's children). */
export function lexicalHeadings(value: unknown): Array<{ id: string; text: string }> {
  const children = rel(rel(value)?.root)?.children
  if (!Array.isArray(children)) return []
  return children.flatMap((child, index) => {
    const node = rel(child)
    if (!node || node.type !== 'heading' || node.tag !== 'h2') return []
    const text = lexicalText(node)
    return text ? [{ id: headingId(index), text }] : []
  })
}

function formatDate(value: string, locale: Locale, month: 'short' | 'long' = 'short') {
  const date = new Date(value)
  if (Number.isNaN(date.valueOf())) return value
  if (locale === 'ru' && month === 'short') return formatRuShortDate(date)
  return new Intl.DateTimeFormat(locale === 'ru' ? 'ru-RU' : 'en-GB', { day: month === 'short' ? '2-digit' : 'numeric', month, year: 'numeric', timeZone: 'UTC' }).format(date)
}

// ---------------------------------------------------------------------------------------------
// Case studies

function mapCase(doc: Doc): CaseStudy {
  const cover = mediaOf(doc.coverImage)
  const hero = mediaOf(doc.heroImage)
  const category = rel(doc.industry)
  const results = list(doc.results).map((item) => ({ value: str(item.value), label: str(item.label) })).filter((item) => item.value || item.label)
  const paragraphs = str(doc.challengeText).split(/\n\s*\n/).map((paragraph) => paragraph.trim()).filter(Boolean)
  const title = str(doc.title)
  return {
    slug: str(doc.slug),
    client: str(doc.client),
    industry: str(category?.name),
    categorySlug: str(category?.slug),
    year: typeof doc.year === 'number' || typeof doc.year === 'string' ? String(doc.year) : '',
    title,
    services: list(doc.services).map((item) => str(item.title)).filter(Boolean),
    metricDetail: str(doc.summary),
    image: cover?.image || '',
    imageAlt: cover?.alt || title,
    heroImage: hero?.image,
    heroImageAlt: hero?.alt,
    overview: opt(doc.overview),
    clientName: opt(doc.clientName),
    role: opt(doc.role),
    timeline: opt(doc.timeline),
    stack: opt(doc.stack),
    projectUrl: opt(doc.projectUrl),
    gallery: list(doc.gallery).flatMap((item) => {
      const asset = mediaOf(item.image)
      return asset ? [{ image: asset.image, alt: asset.alt, caption: asset.caption, contained: item.layout === 'portrait' }] : []
    }),
    challenge: paragraphs[0] || str(doc.challengeLead),
    challengeLead: opt(doc.challengeLead),
    challengeParagraphs: paragraphs.length ? paragraphs : undefined,
    approach: list(doc.approach).map((step, index) => ({ number: pad(index + 1), title: str(step.title), body: str(step.body), deliverables: list(step.deliverables).map((item) => str(item.text)).filter(Boolean) })),
    results,
    seo: seoOf(doc.seo),
  }
}

function staticCaseList(locale: Locale) {
  return localizeCases(locale, staticCases.map((item) => ({ ...item, categorySlug: industrySlug(item.industry) })))
}

type CaseDoc = { doc: Doc; item: CaseStudy }

const caseDocs = cache(async (locale: Locale): Promise<CaseDoc[] | null> => query('cases', async (payload) => {
  const result = await payload.find({ collection: 'cases', locale, fallbackLocale: 'en', depth: 2, pagination: false, sort: ['_order', 'createdAt'], where: { _status: { equals: 'published' } } })
  return result.docs.map((raw) => ({ doc: raw as unknown as Doc, item: mapCase(raw as unknown as Doc) }))
}, () => null))

/** Published case studies in Work-index order (drag-and-drop order in the admin). */
export async function getCases(locale: Locale): Promise<CaseStudy[]> {
  const docs = await caseDocs(locale)
  return docs ? docs.map(({ item }) => item) : staticCaseList(locale)
}

/**
 * Exactly the cases ticked “On the home page”, in index order. No topping up with other cases:
 * unticking a case has to take it off the home page, whatever is left.
 */
export async function getFeaturedCases(locale: Locale): Promise<CaseStudy[]> {
  const docs = await caseDocs(locale)
  if (!docs) return staticCaseList(locale).slice(0, 3)
  return docs.filter(({ doc }) => doc.featured === true).map(({ item }) => item)
}

export async function getCase(locale: Locale, slug: string, draft = false): Promise<CaseStudy | undefined> {
  return query('case', async (payload) => {
    const result = await payload.find({ collection: 'cases', locale, fallbackLocale: 'en', depth: 2, limit: 1, draft, where: draft ? { slug: { equals: slug } } : { and: [{ slug: { equals: slug } }, { _status: { equals: 'published' } }] } })
    const doc = result.docs[0]
    return doc ? mapCase(doc as unknown as Doc) : undefined
  }, () => staticCaseList(locale).find((item) => item.slug === slug))
}

export async function getWorkIndex(locale: Locale): Promise<{ items: WorkIndexItem[]; categories: CategoryOption[] }> {
  const docs = await caseDocs(locale)
  if (!docs) {
    const items = localizeWorkIndex(locale, staticWorkProjects)
    return { items, categories: staticCategories(locale, workCategories.map(({ slug }) => slug), items) }
  }
  const items = docs.map(({ doc, item }) => {
    const listing = mediaOf(doc.listingImage) || mediaOf(doc.coverImage)
    const title = item.client
    return { slug: item.slug, title, industry: item.industry, categorySlug: item.categorySlug || '', services: item.services.join(' · ').toUpperCase(), description: item.metricDetail, image: listing?.image || '', imageAlt: listing?.alt || title }
  })
  return { items, categories: await categoriesFor(locale, 'work', items) }
}

// ---------------------------------------------------------------------------------------------
// Articles

function mapArticle(doc: Doc, locale: Locale): Article {
  const cover = mediaOf(doc.coverImage)
  const category = rel(doc.category)
  const publishedAt = str(doc.publishedAt)
  const minutes = typeof doc.readingTime === 'number' ? doc.readingTime : Math.max(1, Math.round(lexicalText(doc.content).split(' ').length / 200))
  const title = str(doc.title)
  const author = rel(doc.author)
  const reviewer = rel(doc.reviewer)
  // An edit on the day of publishing is not an update worth announcing.
  const updatedAt = str(doc.updatedAt)
  const updated = updatedAt && publishedAt && updatedAt.slice(0, 10) > publishedAt.slice(0, 10) ? updatedAt.slice(0, 10) : undefined
  return {
    slug: str(doc.slug),
    category: str(category?.name),
    categorySlug: str(category?.slug),
    title,
    excerpt: str(doc.excerpt),
    date: publishedAt.slice(0, 10),
    displayDate: formatDate(publishedAt, locale),
    readingTime: `${minutes} ${getUI(locale).journal.minutes}`,
    image: cover?.image || '',
    imageAlt: cover?.alt || title,
    author: str(author?.name),
    authorSlug: opt(author?.slug),
    authorRole: opt(author?.role),
    reviewer: opt(reviewer?.name),
    reviewerSlug: opt(reviewer?.slug),
    updated,
    updatedDisplay: updated ? formatDate(updated, locale) : undefined,
    body: [],
    richText: doc.content,
    headings: lexicalHeadings(doc.content),
    takeaways: list(doc.takeaways).map((item) => str(item.text)).filter(Boolean),
    faq: list(doc.faq).map((item) => ({ question: str(item.question), answer: str(item.answer) })).filter((item) => item.question && item.answer),
    sources: list(doc.sources).map((item) => ({ label: str(item.label), url: str(item.url) })).filter((item) => item.label && item.url),
    seo: seoOf(doc.seo),
  }
}


/** A bundled article as the site shows it (only while the database is unreachable). */
function staticArticleList(locale: Locale): Article[] {
  return journalArticles.filter((item) => item.locale === locale).map((item) => {
    const richText = htmlToLexical(item.html)
    const category = categoryLabel(locale, item.category.charAt(0).toUpperCase() + item.category.slice(1))
    const minutes = Math.max(1, Math.round(lexicalText(richText).split(' ').length / 200))
    return { slug: item.slug, category, categorySlug: item.category, title: item.title, excerpt: item.excerpt, date: item.date, displayDate: formatDate(item.date, locale), readingTime: `${minutes} ${getUI(locale).journal.minutes}`, image: item.image, imageAlt: item.imageAlt, author: item.author, body: [], richText, headings: lexicalHeadings(richText), seo: { keywords: item.keywords } }
  }).sort((a, b) => b.date.localeCompare(a.date))
}

/** An article exists in a language once it has a title there — a Russian-only article is not listed on /en. */
const writtenIn = (doc: Doc) => Boolean(str(doc.title))

type ArticleDoc = { doc: Doc; item: Article }

const articleDocs = cache(async (locale: Locale): Promise<ArticleDoc[] | null> => query('articles', async (payload) => {
  const result = await payload.find({ collection: 'articles', locale, fallbackLocale: 'en', depth: 2, pagination: false, sort: '-publishedAt', where: { _status: { equals: 'published' } } })
  return (result.docs as unknown as Doc[]).filter(writtenIn).map((doc) => ({ doc, item: mapArticle(doc, locale) }))
}, () => null))

/** Published articles, newest first. */
export async function getArticles(locale: Locale): Promise<Article[]> {
  const docs = await articleDocs(locale)
  return docs ? docs.map(({ item }) => item) : staticArticleList(locale)
}

/**
 * The latest featured articles (topped up with the latest others), shown oldest to newest as in the design —
 * with the short card copy (listing title / excerpt) when set.
 */
export async function getHomeArticles(locale: Locale, count = 3): Promise<Article[]> {
  const docs = await articleDocs(locale)
  if (!docs) return staticArticleList(locale).slice(0, count).reverse()
  return [...docs.filter(({ doc }) => doc.featured === true), ...docs.filter(({ doc }) => doc.featured !== true)].slice(0, count)
    .map(({ doc, item }) => ({ ...item, title: str(doc.listingTitle) || item.title, excerpt: str(doc.listingExcerpt) || item.excerpt }))
    .sort((a, b) => a.date.localeCompare(b.date))
}

export async function getArticle(locale: Locale, slug: string, draft = false): Promise<Article | undefined> {
  return query('article', async (payload) => {
    const result = await payload.find({ collection: 'articles', locale, fallbackLocale: 'en', depth: 2, limit: 1, draft, where: draft ? { slug: { equals: slug } } : { and: [{ slug: { equals: slug } }, { _status: { equals: 'published' } }] } })
    const doc = result.docs[0] as unknown as Doc | undefined
    return doc && writtenIn(doc) ? mapArticle(doc, locale) : undefined
  }, () => staticArticleList(locale).find((item) => item.slug === slug))
}

export async function getJournalIndex(locale: Locale): Promise<{ items: JournalIndexItem[]; categories: CategoryOption[] }> {
  const docs = await articleDocs(locale)
  if (!docs) {
    const items = staticArticleList(locale).map((item) => ({ articleSlug: item.slug, category: item.category, categorySlug: item.categorySlug, title: item.title, excerpt: item.excerpt, image: item.image, imageAlt: item.imageAlt }))
    return { items, categories: staticCategories(locale, ['tech', 'design', 'development', 'business'], items) }
  }
  const items = docs.map(({ doc, item }) => {
    const listing = mediaOf(doc.listingImage) || mediaOf(doc.coverImage)
    const title = str(doc.listingTitle) || item.title
    // /journal cards show the article lead; the shorter card text is for the home page only.
    return { articleSlug: item.slug, category: item.category, categorySlug: item.categorySlug, title, excerpt: item.excerpt, image: listing?.image || '', imageAlt: listing?.alt || title }
  })
  return { items, categories: await categoriesFor(locale, 'journal', items) }
}

// ---------------------------------------------------------------------------------------------
// Categories (filter buttons)

async function categoriesFor(locale: Locale, type: 'work' | 'journal', items: Array<{ categorySlug?: string }>): Promise<CategoryOption[]> {
  const used = new Set(items.map((item) => item.categorySlug).filter(Boolean))
  return query('categories', async (payload) => {
    const result = await payload.find({ collection: 'categories', locale, fallbackLocale: 'en', depth: 0, pagination: false, sort: ['_order', 'createdAt'], where: { type: { equals: type } } })
    return result.docs.map((doc) => ({ slug: str(doc.slug), label: str(doc.name) })).filter((item) => used.has(item.slug))
  }, () => [])
}

function staticCategories(locale: Locale, order: string[], items: Array<{ categorySlug?: string; category?: string; industry?: string }>): CategoryOption[] {
  const labels = new Map(items.map((item) => [item.categorySlug, item.category || item.industry || '']))
  return order.filter((slug) => labels.has(slug)).map((slug) => ({ slug, label: labels.get(slug) || categoryLabel(locale, slug) }))
}

// ---------------------------------------------------------------------------------------------
// Globals

async function findGlobal(payload: Payload, slug: 'home-page' | 'site-settings', locale: Locale) {
  return (await payload.findGlobal({ slug, locale, fallbackLocale: 'en', depth: 1 })) as unknown as Doc
}

export const getHome = cache(async (locale: Locale): Promise<HomeData> => {
  const defaults = homeContent[locale]
  return query('home-page', async (payload) => {
    const raw = await findGlobal(payload, 'home-page', locale)
    // Once the page has been saved, an emptied list or text means “show nothing”, not “show defaults”.
    const saved = Boolean(raw.updatedAt)
    const hero = rel(raw.hero)
    const seo = rel(raw.seo)
    const stats = list(raw.stats).map((item) => ({ label: str(item.label), value: str(item.value) })).filter((item) => item.label || item.value)
    const steps = list(raw.processSteps).map((step, index) => ({ number: pad(index + 1), title: str(step.title), body: str(step.body), deliverables: list(step.deliverables).map((item) => str(item.text)).filter(Boolean) }))
    return {
      hero: hero && str(hero.lineA) ? { lineA: str(hero.lineA), accent: str(hero.accent), lineB: str(hero.lineB) } : defaults.hero,
      stats: stats.length || saved ? stats : defaults.stats,
      featuredText: saved ? str(raw.featuredText) : str(raw.featuredText, defaults.featuredText),
      processSteps: steps.length || saved ? steps : defaults.processSteps,
      seo: { title: str(seo?.title, defaults.seo.title), description: str(seo?.description, defaults.seo.description) },
    }
  }, () => defaults)
})

function defaultNavigation(locale: Locale): NavigationData {
  const t = getUI(locale)
  return { items: [{ href: '/work', label: t.nav.work }, { href: '/journal', label: t.nav.journal }, { href: '/contact', label: t.nav.contact }] }
}

export const getNavigation = cache(async (locale: Locale): Promise<NavigationData> => query('navigation', async (payload) => {
  const raw = await findGlobal(payload, 'site-settings', locale)
  const items = list(raw.navigation).map((item) => ({ label: str(item.label), href: str(item.href) })).filter((item) => item.label && item.href)
  return items.length ? { items } : defaultNavigation(locale)
}, () => defaultNavigation(locale)))

function defaultFooter(locale: Locale): FooterData {
  const ru = locale === 'ru'
  return {
    siteName: 'DIOXOID',
    description: getUI(locale).footer.description,
    email: 'hello@dioxoid.com',
    phone: '+375 (29) 180-95-26',
    address: ru ? 'ул. Веры Хоружей, 6А, офис 4А\nМинск 220100, Беларусь' : 'Vera Khoruzhey 6A, office 4A\nMinsk 220100, Belarus',
    servicesLinks: (ru ? ['Разработка MVP', 'Разработка продуктов', 'ИИ и автоматизация', 'Поддержка и сопровождение'] : ['MVP development', 'Product engineering', 'AI and automation', 'Support and maintenance']).map((label) => ({ label, href: '/contact' })),
    socialLinks,
    availability: false,
  }
}

/** Footer and contact details (Site settings → Footer & contacts). */
export const getFooter = cache(async (locale: Locale): Promise<FooterData> => {
  const defaults = defaultFooter(locale)
  return query('footer', async (payload) => {
    const footer = await findGlobal(payload, 'site-settings', locale)
    // Once the settings have been saved, an emptied list means “show nothing”, not “show defaults”.
    const saved = Boolean(footer.updatedAt)
    const services = list(footer.servicesLinks).map((item) => ({ label: str(item.label), href: str(item.href, '/contact') })).filter((item) => item.label)
    const socials = list(footer.socialLinks).map((item) => ({ label: str(item.label), url: str(item.url) })).filter((item) => item.label && item.url)
    return {
      siteName: str(footer.siteName, defaults.siteName),
      description: str(footer.description, defaults.description),
      email: str(footer.email, defaults.email),
      phone: str(footer.phone, defaults.phone),
      address: str(footer.address, defaults.address),
      servicesLinks: services.length || saved ? services : defaults.servicesLinks,
      socialLinks: socials.length || saved ? socials : defaults.socialLinks,
      availability: footer.availability === true,
    }
  }, () => defaults)
})

export type ReplyEmailData = { enabled: boolean; subject: string; body: string }

/** The confirmation email for contact-form senders (Site settings → Enquiries); empty fields take the defaults. */
export async function getReplyEmail(locale: Locale): Promise<ReplyEmailData> {
  const defaults = { enabled: true, ...replyEmailDefaults[locale] }
  return query('reply-email', async (payload) => {
    const reply = rel((await findGlobal(payload, 'site-settings', locale)).replyEmail)
    return { enabled: reply?.enabled !== false, subject: str(reply?.subject, defaults.subject), body: str(reply?.body, defaults.body) }
  }, () => defaults)
}

/** Site name, and the home page's SEO description as the default for every page. */
export const getSiteSettings = cache(async (locale: Locale): Promise<SiteData> => {
  const [raw, home] = await Promise.all([query('site-settings', (payload) => findGlobal(payload, 'site-settings', locale), () => ({}) as Doc), getHome(locale)])
  return { siteName: str(raw.siteName, 'DIOXOID'), defaultSeoDescription: home.seo.description || '' }
})

// ---------------------------------------------------------------------------------------------
// Legal pages

export async function getLegalPage(locale: Locale, page: LegalSlug): Promise<LegalPageData> {
  const defaults = legalContent[page][locale]
  return query('legal-pages', async (payload) => {
    const result = await payload.find({ collection: 'legal-pages', locale, fallbackLocale: 'en', depth: 0, limit: 1, where: { page: { equals: page } } })
    const doc = result.docs[0] as unknown as Doc | undefined
    if (!doc) return defaults
    const sections = list(doc.sections).map((item) => ({ heading: str(item.heading), body: str(item.body) })).filter((item) => item.heading || item.body)
    const effectiveDate = str(doc.effectiveDate)
    return {
      title: str(doc.title, defaults.title),
      effective: effectiveDate ? `${getUI(locale).effectivePrefix} ${formatDate(effectiveDate, locale, 'long')}` : defaults.effective,
      sections: sections.length ? sections : defaults.sections,
    }
  }, () => defaults)
}

// ---------------------------------------------------------------------------------------------
// Redirects

const localePrefix = new RegExp(`^/(${locales.join('|')})(?=/|$)`)

/**
 * Looks up an editor-defined redirect. `/en/work/old` matches either an exact rule or a
 * locale-less `/work/old`; a locale-less target then keeps the visitor's language.
 */
export async function findRedirect(pathname: string): Promise<Redirect | null> {
  const path = pathname.replace(/(.)\/+$/, '$1')
  const locale = path.match(localePrefix)?.[1]
  const bare = locale ? path.replace(localePrefix, '') || '/' : path
  return query('redirects', async (payload) => {
    const result = await payload.find({ collection: 'redirects', depth: 0, limit: 2, where: { from: { in: [...new Set([path, bare])] } } })
    const match = (result.docs.find((doc) => doc.from === path) || result.docs[0]) as unknown as Doc | undefined
    const to = str(match?.to)
    if (!match || !to || to === path) return null
    const localize = locale && match.from === bare && to.startsWith('/') && !localePrefix.test(to)
    return { to: localize ? `/${locale}${to === '/' ? '' : to}` : to, permanent: match.permanent !== false }
  }, () => null)
}

// ---------------------------------------------------------------------------------------------
// Sitemap & static params

type SlugEntry = { slug: string; updatedAt?: string; locales?: Locale[] }

/** Published case and article addresses; `locales` — the languages an article is written in (cases exist in all). */
export async function getPublishedSlugs(): Promise<{ cases: SlugEntry[]; articles: SlugEntry[] }> {
  return query<{ cases: SlugEntry[]; articles: SlugEntry[] }>('slugs', async (payload) => {
    const where = { _status: { equals: 'published' as const } }
    const [cases, articles] = await Promise.all([
      payload.find({ collection: 'cases', depth: 0, pagination: false, where, select: { slug: true, updatedAt: true, seo: { noIndex: true } } }),
      payload.find({ collection: 'articles', locale: 'all', depth: 0, pagination: false, where, select: { slug: true, title: true, updatedAt: true, seo: { noIndex: true } } }),
    ])
    const pick = (docs: unknown[]) => (docs as Doc[]).filter((doc) => rel(doc.seo)?.noIndex !== true).map((doc) => ({ slug: str(doc.slug), updatedAt: opt(doc.updatedAt) })).filter((doc) => doc.slug)
    const titles = new Map((articles.docs as unknown as Doc[]).map((doc) => [str(doc.slug), rel(doc.title)]))
    return { cases: pick(cases.docs), articles: pick(articles.docs).map((entry) => ({ ...entry, locales: locales.filter((locale) => str(titles.get(entry.slug)?.[locale])) })).filter((entry) => entry.locales.length) }
  }, () => ({ cases: staticCases.map(({ slug }) => ({ slug })), articles: journalArticles.map(({ slug, date, locale }) => ({ slug, updatedAt: date, locales: [locale] })) }))
}

// ---------------------------------------------------------------------------------------------
// Authors

function mapAuthor(doc: Doc): AuthorProfile | undefined {
  const slug = str(doc.slug)
  const name = str(doc.name)
  if (!slug || !name) return undefined
  const photo = mediaOf(doc.photo)
  return { slug, name, role: opt(doc.role), bio: opt(doc.bio), photo: photo?.image, photoAlt: photo?.alt || name, links: list(doc.links).map((item) => ({ label: str(item.label), url: str(item.url) })).filter((item) => item.label && item.url) }
}

/** An author's profile with their published articles in `locale`; only authors who have written something get a page. */
export async function getAuthor(locale: Locale, slug: string): Promise<{ profile: AuthorProfile; articles: Article[] } | undefined> {
  const docs = await articleDocs(locale)
    if (!docs) return undefined
  const written = docs.filter(({ doc }) => str(rel(doc.author)?.slug) === slug)
  const profile = written.length ? mapAuthor(rel(written[0].doc.author) || {}) : undefined
  return profile ? { profile, articles: written.map(({ item }) => item) } : undefined
}

/** Author pages that exist: one per language the author has published in. */
export async function getAuthorSlugs(): Promise<Array<{ lang: Locale; slug: string; updatedAt?: string }>> {
  const entries = await Promise.all(locales.map(async (lang) => {
    const docs = (await articleDocs(lang)) || []
    const latest = new Map<string, string | undefined>()
    for (const { doc } of docs) {
      const slug = str(rel(doc.author)?.slug)
      if (slug && !latest.has(slug)) latest.set(slug, opt(doc.updatedAt))
    }
    return [...latest].map(([slug, updatedAt]) => ({ lang, slug, updatedAt }))
  }))
  return entries.flat()
}
