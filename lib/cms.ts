import 'server-only'

import { getPayload } from 'payload'

import config from '@payload-config'
import { articles as fallbackArticles, cases as fallbackCases, journalIndex as fallbackJournalIndex, workProjects as fallbackWorkProjects, type Article, type CaseStudy, type JournalIndexItem, type Locale, type WorkIndexItem } from '@/content/site'
import { localizeArticles, localizeCases, localizeJournalIndex, localizeWorkIndex } from '@/content/ru'

type Doc = Record<string, unknown>

export type NavigationData = { items: Array<{ label: string; href: string }> }
export type FooterData = { description: string; email: string; phone: string; address: string; socialLinks: Array<{ label: string; url: string }>; availability: boolean }

function relation(value: unknown): Doc | undefined { return value && typeof value === 'object' ? value as Doc : undefined }
function text(value: unknown, fallback = ''): string { return typeof value === 'string' ? value : fallback }
function numberText(value: unknown, fallback = ''): string { return typeof value === 'number' || typeof value === 'string' ? String(value) : fallback }
function media(value: unknown, fallbackImage: string, fallbackAlt: string) {
  const item = relation(value)
  const valueURL = text(item?.url, fallbackImage)
  const serverURL = process.env.NEXT_PUBLIC_SERVER_URL
  const image = serverURL && valueURL.startsWith(serverURL) ? new URL(valueURL).pathname : valueURL
  return { image, alt: text(item?.alt, fallbackAlt) }
}

export async function getCases(locale: Locale, draft = false): Promise<CaseStudy[]> {
  if (!process.env.DATABASE_URL) return localizeCases(locale, fallbackCases)
  const payload = await getPayload({ config })
  const result = await payload.find({ collection: 'cases', locale, fallbackLocale: 'en', depth: 2, limit: 100, sort: 'createdAt', draft, ...(draft ? {} : { where: { _status: { equals: 'published' as const } } }) })
  const items = result.docs.map((raw, index) => {
    const doc = raw as unknown as Doc
    const fallback = fallbackCases.find((item) => item.slug === text(doc.slug)) || fallbackCases[index % fallbackCases.length]
    const cover = media(doc.coverImage, fallback.image, fallback.imageAlt)
    const category = relation(doc.industry)
    const serviceItems = Array.isArray(doc.services) ? doc.services : []
    const approach = Array.isArray(doc.approach) ? doc.approach : []
    const results = Array.isArray(doc.results) ? doc.results : []
    const galleryItems = Array.isArray(doc.gallery) ? doc.gallery : []
    const gallery = galleryItems.map((item, galleryIndex) => {
      const entry = relation(item)
      const fallbackItem = fallback.gallery?.[galleryIndex]
      const asset = media(entry?.image, fallbackItem?.image || fallback.image, fallbackItem?.alt || fallback.imageAlt)
      const mediaDoc = relation(entry?.image)
      return { image: asset.image, alt: asset.alt, caption: text(mediaDoc?.caption, fallbackItem?.caption || ''), contained: entry?.layout === 'portrait' }
    })
    return {
      ...fallback,
      slug: text(doc.slug, fallback.slug), client: text(doc.client, fallback.client), industry: text(category?.name, fallback.industry).toUpperCase(), year: numberText(doc.year, fallback.year),
      title: text(doc.title, fallback.title), services: serviceItems.map((item) => text(relation(item)?.title)).filter(Boolean), metric: text(relation(results[0])?.value, fallback.metric), metricDetail: text(doc.summary, fallback.metricDetail),
      image: cover.image, imageAlt: cover.alt, challenge: lexicalPlainText(doc.challenge) || fallback.challenge,
      challengeLead: text(doc.challengeLead, fallback.challengeLead),
      challengeParagraphs: Array.isArray(doc.challengeParagraphs) ? doc.challengeParagraphs.map((item) => text(relation(item)?.text)).filter(Boolean) : fallback.challengeParagraphs,
      approach: approach.map((item, stepIndex) => { const entry = relation(item); const fallbackStep = fallback.approach[stepIndex]; return { number: String(stepIndex + 1).padStart(2, '0'), title: text(entry?.title, fallbackStep?.title), body: text(entry?.body, fallbackStep?.body), deliverables: Array.isArray(entry?.deliverables) ? entry.deliverables.map((value) => text(relation(value)?.text)).filter(Boolean) : fallbackStep?.deliverables } }),
      results: results.map((item) => ({ value: text(relation(item)?.value), label: text(relation(item)?.label) })),
      gallery: gallery.length ? gallery : fallback.gallery,
    }
  })
  return localizeCases(locale, items)
}

export async function getArticles(locale: Locale, draft = false): Promise<Article[]> {
  if (!process.env.DATABASE_URL) return localizeArticles(locale, fallbackArticles)
  const payload = await getPayload({ config })
  const result = await payload.find({ collection: 'articles', locale, fallbackLocale: 'en', depth: 2, limit: 100, sort: 'publishedAt', draft, ...(draft ? {} : { where: { _status: { equals: 'published' as const } } }) })
  const items = result.docs.map((raw, index) => {
    const doc = raw as unknown as Doc
    const fallback = fallbackArticles.find((item) => item.slug === text(doc.slug)) || fallbackArticles[index % fallbackArticles.length]
    const cover = media(doc.coverImage, fallback.image, fallback.imageAlt)
    const category = relation(doc.category)
    const author = relation(doc.author)
    const publishedAt = text(doc.publishedAt, fallback.date)
    return {
      slug: text(doc.slug, fallback.slug), category: normalizeArticleCategory(text(category?.name, fallback.category)), title: text(doc.title, fallback.title), excerpt: text(doc.excerpt, fallback.excerpt),
      date: publishedAt.slice(0, 10), displayDate: formatDate(publishedAt, locale), readingTime: `${numberText(doc.readingTime, '6')} ${locale === 'ru' ? 'мин' : 'min'}`, image: cover.image, imageAlt: cover.alt,
      author: text(author?.name, fallback.author), body: fallback.body, richText: doc.content,
    }
  })
  return localizeArticles(locale, items)
}

export async function getWorkIndex(locale: Locale): Promise<WorkIndexItem[]> {
  if (!process.env.DATABASE_URL) return localizeWorkIndex(locale, fallbackWorkProjects)
  const payload = await getPayload({ config })
  const result = await payload.find({ collection: 'cases', locale, fallbackLocale: 'en', depth: 2, limit: 100, sort: 'createdAt', where: { _status: { equals: 'published' } } })
  const items = result.docs.map((raw, index) => {
    const doc = raw as unknown as Doc
    const fallback = fallbackWorkProjects[index % fallbackWorkProjects.length]
    const listing = media(doc.listingImage || doc.coverImage, fallback.image, fallback.imageAlt)
    const category = relation(doc.industry)
    const services = Array.isArray(doc.services) ? doc.services.map((item) => text(relation(item)?.title)).filter(Boolean).join(' · ').toUpperCase() : fallback.services
    return { slug: text(doc.slug, fallback.slug), title: text(doc.listingTitle, text(doc.client, fallback.title)), industry: titleCase(text(category?.name, fallback.industry)), services, image: listing.image, imageAlt: listing.alt }
  })
  return localizeWorkIndex(locale, items)
}

export async function getJournalIndex(locale: Locale): Promise<JournalIndexItem[]> {
  if (!process.env.DATABASE_URL) return localizeJournalIndex(locale, fallbackJournalIndex)
  const payload = await getPayload({ config })
  const result = await payload.find({ collection: 'articles', locale, fallbackLocale: 'en', depth: 2, limit: 100, sort: 'createdAt', where: { _status: { equals: 'published' } } })
  const items = result.docs.map((raw, index) => {
    const doc = raw as unknown as Doc
    const fallback = fallbackJournalIndex[index % fallbackJournalIndex.length]
    const listing = media(doc.listingImage || doc.coverImage, fallback.image, fallback.imageAlt)
    const category = relation(doc.category)
    return { articleSlug: text(doc.slug, fallback.articleSlug), category: normalizeArticleCategory(text(category?.name, fallback.category)), title: text(doc.listingTitle, text(doc.title, fallback.title)), excerpt: text(doc.listingExcerpt, text(doc.excerpt, fallback.excerpt)), image: listing.image, imageAlt: listing.alt }
  })
  return localizeJournalIndex(locale, items)
}

export async function getCase(locale: Locale, slug: string, draft = false) { return (await getCases(locale, draft)).find((item) => item.slug === slug) }
export async function getArticle(locale: Locale, slug: string, draft = false) { return (await getArticles(locale, draft)).find((item) => item.slug === slug) }

export async function getNavigation(locale: Locale): Promise<NavigationData> {
  const fallback = { items: [{ href: '/work', label: 'Work' }, { href: '/journal', label: 'Journal' }, { href: '/contact', label: 'Contact' }] }
  if (!process.env.DATABASE_URL) return fallback
  const payload = await getPayload({ config })
  const raw = await payload.findGlobal({ slug: 'navigation', locale, fallbackLocale: 'en', depth: 0 }) as unknown as Doc
  const items = Array.isArray(raw.items) ? raw.items.map((item) => ({ label: text(relation(item)?.label), href: text(relation(item)?.href) })).filter((item) => item.label && item.href) : []
  return { items: items.length ? items : fallback.items }
}

export async function getFooter(locale: Locale): Promise<FooterData> {
  const fallback: FooterData = { description: 'Dioxoid builds digital products end to end—MVPs, internal systems and automation. Design, engineering and support under one roof.', email: 'hello@dioxoid.com', phone: '+375 (29) 180-95-26', address: 'Vera Khoruzhey 6A, office 4A\nMinsk 220100, Belarus', socialLinks: [], availability: true }
  if (!process.env.DATABASE_URL) return fallback
  const payload = await getPayload({ config })
  const [footerRaw, settingsRaw] = await Promise.all([
    payload.findGlobal({ slug: 'footer', locale, fallbackLocale: 'en', depth: 0 }),
    payload.findGlobal({ slug: 'site-settings', locale, fallbackLocale: 'en', depth: 0 }),
  ])
  const footer = footerRaw as unknown as Doc
  const settings = settingsRaw as unknown as Doc
  const socials = Array.isArray(footer.socialLinks) ? footer.socialLinks.map((item) => ({ label: text(relation(item)?.label), url: text(relation(item)?.url) })).filter((item) => item.label && item.url) : []
  return { description: text(footer.description, fallback.description), email: text(footer.email, fallback.email), phone: text(footer.phone, fallback.phone), address: text(footer.address, fallback.address), socialLinks: socials, availability: settings.availability !== false }
}

function lexicalPlainText(value: unknown): string {
  if (!value || typeof value !== 'object') return ''
  const node = value as Doc
  const own = text(node.text)
  const children = Array.isArray(node.children) ? node.children.map(lexicalPlainText).filter(Boolean).join(' ') : ''
  const root = node.root ? lexicalPlainText(node.root) : ''
  return [own, children, root].filter(Boolean).join(' ').replace(/\s+/g, ' ').trim()
}

function normalizeArticleCategory(value: string): Article['category'] {
  const normalized = value.toLowerCase()
  if (normalized.includes('design')) return 'Design'
  if (normalized.includes('develop')) return 'Development'
  if (normalized.includes('business')) return 'Business'
  return 'Tech'
}

function titleCase(value: string) { return value ? value[0] + value.slice(1).toLowerCase() : value }
function formatDate(value: string, locale: Locale) { const date = new Date(value); return Number.isNaN(date.valueOf()) ? value : new Intl.DateTimeFormat(locale, { day: '2-digit', month: 'short', year: 'numeric' }).format(date) }
