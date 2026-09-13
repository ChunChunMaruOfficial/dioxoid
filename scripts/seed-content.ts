/**
 * Loads the bundled content (content/*.ts) into Payload, in English and Russian.
 * Creates what is missing and fills empty fields — never overwrites edits unless `force`.
 * Safe to re-run: documents are matched by slug / filename / name.
 * Used by `npm run seed` and, on an empty database, by `scripts/prepare-db.ts` at server start.
 */
import path from 'node:path'
import type { Payload } from 'payload'

import { homeContent } from '../content/home'
import { legalContent, legalSlugs } from '../content/legal'
import { localizeArticles, localizeCases, localizeJournalIndex } from '../content/ru'
import { articles, cases, industrySlug, journalIndex, workProjects, type Locale } from '../content/site'
import { categoryLabel, getUI } from '../content/ui'

/** Bump when the bundled content gains something every database should receive once. */
export const CONTENT_VERSION = 1

let force = false
const context = { disableRevalidate: true }
type Data = Record<string, unknown>

const textNode = (text: string) => ({ type: 'text', text, format: 0, detail: 0, mode: 'normal', style: '', version: 1 })
const paragraph = (text: string) => ({ type: 'paragraph', version: 1, format: '', indent: 0, direction: 'ltr', textFormat: 0, children: [textNode(text)] })
const heading = (text: string) => ({ type: 'heading', tag: 'h2', version: 1, format: '', indent: 0, direction: 'ltr', children: [textNode(text)] })
const richText = (nodes: object[]) => ({ root: { type: 'root', format: '', indent: 0, version: 1, direction: 'ltr', children: nodes } })
const articleBody = (body: typeof articles[number]['body']) => richText(body.flatMap((section) => [...(section.heading ? [heading(section.heading)] : []), ...section.paragraphs.map(paragraph)]))

const isEmpty = (value: unknown): boolean => {
  if (value === null || value === undefined || value === '') return true
  if (Array.isArray(value)) return value.length === 0
  if (typeof value === 'object' && 'root' in value) return !JSON.stringify(value).includes('"text":"')
  if (typeof value === 'object') return Object.values(value).every(isEmpty)
  return false
}

/** Only the fields that are empty in `existing` (all of them with --force). */
function missing(existing: Data, desired: Data): Data {
  return Object.fromEntries(Object.entries(desired).filter(([key, value]) => value !== undefined && (force || isEmpty(existing[key]))))
}

let counts = { created: 0, filled: 0 }

async function upsert(payload: Payload, collection: 'categories' | 'services' | 'authors' | 'cases' | 'articles' | 'legal-pages', where: Data, perLocale: Record<Locale, Data>, extra: Data = {}) {
  const found = await payload.find({ collection, where: where as never, limit: 1, depth: 0, draft: false })
  let id = found.docs[0]?.id
  if (!id) {
    const doc = await payload.create({ collection, locale: 'en', data: { ...extra, ...perLocale.en } as never, context })
    id = doc.id
    counts.created++
  }
  for (const locale of ['en', 'ru'] as const) {
    const existing = await payload.findByID({ collection, id, locale, fallbackLocale: false, depth: 0 }) as unknown as Data
    const patch = missing(existing, locale === 'en' ? { ...extra, ...perLocale.en } : perLocale.ru)
    // Payload assigns `_order` on save, so saving docs created before ordering existed puts them in index order.
    const needsOrder = locale === 'en' && '_order' in existing && !existing._order
    if (!Object.keys(patch).length && !needsOrder) continue
    await payload.update({ collection, id, locale, data: patch as never, context })
    counts.filled++
  }
  return id as number
}

async function fillGlobal(payload: Payload, slug: 'home-page' | 'navigation' | 'footer' | 'site-settings', perLocale: Record<Locale, Data>) {
  for (const locale of ['en', 'ru'] as const) {
    const existing = await payload.findGlobal({ slug, locale, fallbackLocale: false, depth: 0 }) as unknown as Data
    const patch = missing(existing, perLocale[locale])
    if (Object.keys(patch).length) { await payload.updateGlobal({ slug, locale, data: patch as never, context }); counts.filled++ }
  }
}

export async function seedContent(payload: Payload, options: { force?: boolean } = {}) {
  force = Boolean(options.force)
  counts = { created: 0, filled: 0 }

  // Media ------------------------------------------------------------------------------------
  const mediaIDs = new Map<string, number>()
  async function upload(file: string, alt: string, ruAlt?: string, caption?: string) {
    if (mediaIDs.has(file)) return mediaIDs.get(file)!
    const filename = path.basename(file)
    const existing = await payload.find({ collection: 'media', where: { filename: { equals: filename } }, limit: 1, depth: 0 })
    const doc = existing.docs[0] || await payload.create({ collection: 'media', data: { alt, caption }, filePath: path.resolve(process.cwd(), 'public', file.replace(/^\//, '')), context })
    if (ruAlt) {
      const ru = await payload.findByID({ collection: 'media', id: doc.id, locale: 'ru', fallbackLocale: false, depth: 0 })
      if (force || !ru.alt) await payload.update({ collection: 'media', id: doc.id, locale: 'ru', data: { alt: ruAlt }, context })
    }
    mediaIDs.set(file, doc.id as number)
    return doc.id as number
  }

  // Taxonomy ---------------------------------------------------------------------------------
  const categoryIDs = new Map<string, number>()
  for (const [name, type] of [['Fintech', 'work'], ['Health', 'work'], ['Commerce', 'work'], ['Product', 'work'], ['Branding', 'work'], ['Tech', 'journal'], ['Design', 'journal'], ['Development', 'journal'], ['Business', 'journal']] as const) {
    const slug = name.toLowerCase()
    categoryIDs.set(slug, await upsert(payload, 'categories', { slug: { equals: slug } }, { en: { name }, ru: { name: categoryLabel('ru', name) } }, { slug, type }))
  }

  const ruService: Record<string, string> = { Design: 'Дизайн', 'Product strategy': 'Продуктовая стратегия', 'UX/UI design': 'UX/UI-дизайн', 'Data visualization': 'Визуализация данных' }
  const serviceIDs = new Map<string, number>()
  for (const title of [...new Set(cases.flatMap((item) => item.services))]) {
    const slug = title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '')
    serviceIDs.set(title, await upsert(payload, 'services', { slug: { equals: slug } }, { en: { title, description: `${title} delivered as part of an integrated product team.` }, ru: { title: ruService[title] || title } }, { slug }))
  }

  const ruArticles = localizeArticles('ru', articles)
  const authorIDs = new Map<string, number>()
  for (const name of [...new Set(articles.map((item) => item.author))]) {
    const ruName = ruArticles.find((item, index) => articles[index].author === name)?.author
    authorIDs.set(name, await upsert(payload, 'authors', { name: { equals: name } }, { en: { role: name.replace('DIOXOID ', ''), bio: 'Practitioners writing from current product design and engineering work.' }, ru: { role: ruName?.replace(' DIOXOID', '') || '' } }, { name }))
  }

  // Case studies -----------------------------------------------------------------------------
  const ruCases = localizeCases('ru', cases)
  for (const [index, item] of cases.entries()) {
    const ru = ruCases[index]
    const listing = workProjects.find((entry) => entry.slug === item.slug)
    const coverImage = await upload(item.image, item.imageAlt, ru.imageAlt)
    const heroImage = item.heroImage ? await upload(item.heroImage, `${item.caseTitle || item.client} product overview`) : undefined
    const gallery = []
    for (const entry of item.gallery || []) gallery.push({ image: await upload(entry.image, entry.alt, undefined, entry.caption), layout: entry.contained ? 'portrait' : 'wide' })
    const localized = (source: typeof item, locale: Locale) => ({
      title: source.title, summary: source.metricDetail, metric: source.metric, heroTitle: source.caseTitle, overview: source.overview, role: source.role, timeline: source.timeline,
      challengeLead: source.challengeLead, challengeParagraphs: source.challengeParagraphs?.map((text) => ({ text })), challenge: locale === 'en' ? richText([paragraph(source.challenge)]) : undefined,
      approach: source.approach.map((step) => ({ title: step.title, body: step.body, deliverables: step.deliverables?.map((text) => ({ text })) })), results: source.results,
    })
    await upsert(payload, 'cases', { slug: { equals: item.slug } }, { en: { ...localized(item, 'en'), listingTitle: listing?.title }, ru: { ...localized(ru, 'ru'), listingTitle: listing?.title } }, {
      slug: item.slug, client: item.client, industry: categoryIDs.get(industrySlug(item.industry)), year: Number(item.year), clientName: item.clientName, stack: item.stack,
      coverImage, heroImage, listingImage: listing ? await upload(listing.image, listing.imageAlt) : undefined, gallery: gallery.length ? gallery : undefined,
      services: item.services.map((service) => serviceIDs.get(service)), featured: index < 3, publishedAt: `${item.year}-01-01T00:00:00.000Z`, _status: 'published',
    })
  }

  // Articles ---------------------------------------------------------------------------------
  const ruJournal = localizeJournalIndex('ru', journalIndex)
  for (const [index, item] of articles.entries()) {
    const ru = ruArticles[index]
    const listingIndex = journalIndex.findIndex((entry) => entry.articleSlug === item.slug)
    const listing = journalIndex[listingIndex]
    await upsert(payload, 'articles', { slug: { equals: item.slug } }, {
      en: { title: item.title, excerpt: item.excerpt, content: articleBody(item.body), listingTitle: listing?.title, listingExcerpt: listing?.excerpt },
      ru: { title: ru.title, excerpt: ru.excerpt, content: articleBody(ru.body), listingTitle: ruJournal[listingIndex]?.title, listingExcerpt: ruJournal[listingIndex]?.excerpt },
    }, {
      slug: item.slug, coverImage: await upload(item.image, item.imageAlt, ru.imageAlt), listingImage: listing ? await upload(listing.image, listing.imageAlt) : undefined,
      author: authorIDs.get(item.author), category: categoryIDs.get(item.category.toLowerCase()), readingTime: Number.parseInt(item.readingTime, 10), featured: false,
      publishedAt: `${item.date}T09:00:00.000Z`, _status: 'published',
    })
  }

  // Legal pages ------------------------------------------------------------------------------
  for (const page of legalSlugs) {
    const content = legalContent[page]
    await upsert(payload, 'legal-pages', { page: { equals: page } }, { en: { title: content.en.title, sections: content.en.sections }, ru: { title: content.ru.title, sections: content.ru.sections } }, { page, effectiveDate: '2026-08-09T00:00:00.000Z' })
  }

  // Globals ----------------------------------------------------------------------------------
  const home = (locale: Locale) => {
    const data = homeContent[locale]
    return { hero: data.hero, stats: data.stats, featuredText: data.featuredText, processSteps: data.processSteps.map((step) => ({ title: step.title, body: step.body, deliverables: step.deliverables.map((text) => ({ text })) })), seo: data.seo }
  }
  await fillGlobal(payload, 'home-page', { en: home('en'), ru: home('ru') })
  const nav = (locale: Locale) => ({ items: [{ label: getUI(locale).nav.work, href: '/work' }, { label: getUI(locale).nav.journal, href: '/journal' }, { label: getUI(locale).nav.contact, href: '/contact' }] })
  await fillGlobal(payload, 'navigation', { en: nav('en'), ru: nav('ru') })
  const services = { en: ['MVP development', 'Product engineering', 'AI and automation', 'Support and maintenance'], ru: ['Разработка MVP', 'Продуктовая разработка', 'ИИ и автоматизация', 'Поддержка и развитие'] }
  const socialLinks = [{ label: 'LinkedIn', url: 'https://linkedin.com' }, { label: 'GitHub', url: 'https://github.com' }, { label: 'Instagram', url: 'https://instagram.com' }]
  await fillGlobal(payload, 'footer', {
    en: { description: getUI('en').footer.description, email: 'hello@dioxoid.com', phone: '+375 (29) 180-95-26', address: 'Vera Khoruzhey 6A, office 4A\nMinsk 220100, Belarus', servicesLinks: services.en.map((label) => ({ label, href: '/contact' })), socialLinks },
    ru: { description: getUI('ru').footer.description, address: 'ул. Веры Хоружей, 6А, офис 4А\nМинск 220100, Беларусь', servicesLinks: services.ru.map((label) => ({ label, href: '/contact' })) },
  })
  await fillGlobal(payload, 'site-settings', { en: { siteName: 'DIOXOID', defaultSeoDescription: homeContent.en.seo.description, availability: true }, ru: { defaultSeoDescription: homeContent.ru.seo.description } })

  payload.logger.info(`Seed complete${force ? ' (forced)' : ''}: ${counts.created} documents created, ${counts.filled} locale updates, ${mediaIDs.size} media items.`)
}
