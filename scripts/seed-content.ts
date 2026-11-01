/**
 * Loads the bundled content (content/*.ts) into Payload, in English and Russian.
 * Creates what is missing and fills empty fields — never overwrites edits unless `force`.
 * Safe to re-run: documents are matched by slug / filename / name.
 * Used by `npm run seed` and, on an empty database, by `scripts/prepare-db.ts` at server start.
 */
import path from 'node:path'
import type { Payload } from 'payload'

import { hasStoredFile } from '../collections/mediaStore'
import { slugify } from '../collections/shared'
import { replyEmailDefaults } from '../content/email'
import { homeContent } from '../content/home'
import { legalContent, legalEffectiveDate, legalSlugs } from '../content/legal'
import { journalArticles, type BundledArticle } from '../content/journal'
import { htmlToLexical } from '../content/lexical'
import { localizeCases, ruServices } from '../content/ru'
import { cases, industrySlug, workCategories, type CaseStudy, type Locale } from '../content/site'
import { socialLinks } from '../content/social'
import { categoryLabel, getUI } from '../content/ui'

/** Version of the bundled content. Bump together with a new step in `applyContentUpdates` — existing databases only receive those steps. */
export const CONTENT_VERSION = 17

let force = false
const context = { disableRevalidate: true }
type Data = Record<string, unknown>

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

async function fillGlobal(payload: Payload, slug: 'home-page' | 'site-settings', perLocale: Record<Locale, Data>) {
  for (const locale of ['en', 'ru'] as const) {
    const existing = await payload.findGlobal({ slug, locale, fallbackLocale: false, depth: 0 }) as unknown as Data
    const patch = missing(existing, perLocale[locale])
    if (Object.keys(patch).length) { await payload.updateGlobal({ slug, locale, data: patch as never, context }); counts.filled++ }
  }
}

type Upload = ReturnType<typeof mediaUploader>

/** Uploads a file from public/ once (matched by file name) and returns its media id. */
function mediaUploader(payload: Payload) {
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
  return Object.assign(upload, { count: () => mediaIDs.size })
}

/** The /work categories, by slug. */
async function seedWorkCategories(payload: Payload) {
  const ids = new Map<string, number>()
  for (const { slug, name } of workCategories) ids.set(slug, await upsert(payload, 'categories', { slug: { equals: slug } }, { en: { name }, ru: { name: categoryLabel('ru', name) } }, { slug, type: 'work' }))
  return ids
}

/** The services & stack tags of the bundled cases, by English title. */
async function seedServices(payload: Payload) {
  const ids = new Map<string, number>()
  for (const title of [...new Set(cases.flatMap((item) => item.services))]) ids.set(title, await upsert(payload, 'services', { title: { equals: title } }, { en: { title }, ru: { title: ruServices[title] || title } }))
  return ids
}

const journalCategories = ['Tech', 'Design', 'Development', 'Business']

/** The /journal categories, by slug. */
async function seedJournalCategories(payload: Payload) {
  const ids = new Map<string, number>()
  for (const name of journalCategories) {
    const slug = name.toLowerCase()
    ids.set(slug, await upsert(payload, 'categories', { slug: { equals: slug } }, { en: { name }, ru: { name: categoryLabel('ru', name) } }, { slug, type: 'journal' }))
  }
  return ids
}

/**
 * A bundled article, created in its own language only. Never touches an article that already exists:
 * the text is the editor's, and anything changed in the admin afterwards stays as it is.
 */
async function seedArticle(payload: Payload, item: BundledArticle, refs: { categoryIDs: Map<string, number>; upload: Upload }) {
  const found = await payload.find({ collection: 'articles', where: { slug: { equals: item.slug } }, limit: 1, depth: 0 })
  if (found.docs[0]) return found.docs[0].id
  const author = await upsert(payload, 'authors', { name: { equals: item.author } }, { en: {}, ru: {} }, { name: item.author })
  const doc = await payload.create({
    collection: 'articles', locale: item.locale, context,
    data: {
      slug: item.slug, title: item.title, excerpt: item.excerpt, content: htmlToLexical(item.html), seo: { keywords: item.keywords },
      coverImage: await refs.upload(item.image, item.imageAlt, item.imageAlt), author, category: refs.categoryIDs.get(item.category),
      publishedAt: `${item.date}T09:00:00.000Z`, featured: false, _status: 'published',
    } as never,
  })
  counts.created++
  return doc.id
}

/** The localized text fields of a case. */
const caseCopy = (source: CaseStudy) => ({
  title: source.title, summary: source.metricDetail, overview: source.overview, role: source.role, timeline: source.timeline,
  challengeLead: source.challengeLead, challengeText: (source.challengeParagraphs || [source.challenge]).join('\n\n'),
  approach: source.approach.map((step) => ({ title: step.title, body: step.body, deliverables: step.deliverables?.map((text) => ({ text })) })), results: source.results,
})

/** One bundled case (`ru` — the same case localized); the first three are featured on the home page. */
async function seedCase(payload: Payload, item: CaseStudy, ru: CaseStudy, index: number, refs: { categoryIDs: Map<string, number>; serviceIDs: Map<string, number>; upload: Upload }) {
  const { categoryIDs, serviceIDs, upload } = refs
  const coverImage = await upload(item.image, item.imageAlt, ru.imageAlt)
  const heroImage = item.heroImage ? await upload(item.heroImage, `${item.client} product overview`) : undefined
  const gallery = []
  for (const entry of item.gallery || []) gallery.push({ image: await upload(entry.image, entry.alt, undefined, entry.caption), layout: entry.contained ? 'portrait' : 'wide' })
  return upsert(payload, 'cases', { slug: { equals: item.slug } }, { en: caseCopy(item), ru: caseCopy(ru) }, {
    slug: item.slug, client: item.client, industry: categoryIDs.get(industrySlug(item.industry)), year: Number(item.year), clientName: item.clientName, stack: item.stack, projectUrl: item.projectUrl,
    coverImage, heroImage, gallery: gallery.length ? gallery : undefined,
    services: item.services.map((service) => serviceIDs.get(service)), featured: index < 3, _status: 'published',
  })
}

export async function seedContent(payload: Payload, options: { force?: boolean } = {}) {
  force = Boolean(options.force)
  counts = { created: 0, filled: 0 }

  const upload = mediaUploader(payload)

  // Taxonomy ---------------------------------------------------------------------------------
  const categoryIDs = await seedWorkCategories(payload)
  for (const [slug, id] of await seedJournalCategories(payload)) categoryIDs.set(slug, id)
  const serviceIDs = await seedServices(payload)

  // Case studies -----------------------------------------------------------------------------
  const ruCases = localizeCases('ru', cases)
  for (const [index, item] of cases.entries()) await seedCase(payload, item, ruCases[index], index, { categoryIDs, serviceIDs, upload })

  // Articles ---------------------------------------------------------------------------------
  for (const item of journalArticles) await seedArticle(payload, item, { categoryIDs, upload })

  // Legal pages ------------------------------------------------------------------------------
  for (const page of legalSlugs) {
    const content = legalContent[page]
    await upsert(payload, 'legal-pages', { page: { equals: page } }, { en: { title: content.en.title, sections: content.en.sections }, ru: { title: content.ru.title, sections: content.ru.sections } }, { page, effectiveDate: legalEffectiveDate })
  }

  // Globals ----------------------------------------------------------------------------------
  const home = (locale: Locale) => {
    const data = homeContent[locale]
    return { hero: data.hero, stats: data.stats, featuredText: data.featuredText, processSteps: data.processSteps.map((step) => ({ title: step.title, body: step.body, deliverables: step.deliverables.map((text) => ({ text })) })), seo: data.seo }
  }
  await fillGlobal(payload, 'home-page', { en: home('en'), ru: home('ru') })
  const navigation = (locale: Locale) => [{ label: getUI(locale).nav.work, href: '/work' }, { label: getUI(locale).nav.journal, href: '/journal' }, { label: getUI(locale).nav.contact, href: '/contact' }]
  const services = { en: ['MVP development', 'Product engineering', 'AI and automation', 'Support and maintenance'], ru: ['Разработка MVP', 'Разработка продуктов', 'ИИ и автоматизация', 'Поддержка и сопровождение'] }
  await fillGlobal(payload, 'site-settings', {
    en: { siteName: 'DIOXOID', availability: false, navigation: navigation('en'), description: getUI('en').footer.description, email: 'hello@dioxoid.com', phone: '+375 (29) 180-95-26', address: 'Vera Khoruzhey 6A, office 4A\nMinsk 220100, Belarus', servicesLinks: services.en.map((label) => ({ label, href: '/contact' })), socialLinks },
    ru: { navigation: navigation('ru'), description: getUI('ru').footer.description, address: 'ул. Веры Хоружей, 6А, офис 4А\nМинск 220100, Беларусь', servicesLinks: services.ru.map((label) => ({ label, href: '/contact' })) },
  })

  payload.logger.info(`Seed complete${force ? ' (forced)' : ''}: ${counts.created} documents created, ${counts.filled} locale updates, ${upload.count()} media items.`)
}

type Row = Record<string, unknown> & { id?: string }

/**
 * One-off content changes for databases loaded with an older bundle (`fromVersion` = the
 * contentVersion they hold). Unlike `seedContent`, these overwrite the listed fields.
 */
export async function applyContentUpdates(payload: Payload, fromVersion: number) {
  if (fromVersion < 2) await homepageRedesign(payload)
  // v3 and v4 (copy of the first bundled articles) were retired together with those articles — v10 deletes them.
  // v5 (Nexus Pay copy) was retired together with that concept case — v6 unpublishes it.
  if (fromVersion < 6) await realCases(payload)
  if (fromVersion < 7) await realCasesCopy(payload)
  if (fromVersion < 8) await replyEmailText(payload)
  if (fromVersion < 9) await legalPolicies(payload)
  if (fromVersion < 10) await journalReset(payload)
  if (fromVersion < 11) await journalArticlesAdded(payload)
  if (fromVersion < 12) await socialsAndLostCovers(payload)
  if (fromVersion < 13) await republishCases(payload)
  if (fromVersion < 14) await caseScreenshots(payload)
  if (fromVersion < 15) await lostCovers(payload)
  if (fromVersion < 16) await authorSlugs(payload)
  if (fromVersion < 17) await pocCover(payload)
}

/** v17 — the Proof of Concept article gets a photo cover (Pexels, Akshar Dave) instead of the flat “POC” clip art, unless an editor already replaced it. */
async function pocCover(payload: Payload) {
  const item = journalArticles.find((article) => article.slug === 'proof-of-concept')
  // The article exists in one language only (item.locale); without `locale` Payload would validate the empty default-locale version.
  const doc = item && (await payload.find({ collection: 'articles', where: { slug: { equals: item.slug } }, locale: item.locale, limit: 1, depth: 1, draft: true })).docs[0] as unknown as Row | undefined
  const filename = (doc?.coverImage as Row | null | undefined)?.filename
  if (!item || !doc || doc._status !== 'published' || filename !== 'journal-proof-of-concept.png') return payload.logger.info('Content update v17 (PoC cover): nothing to change.')
  const upload = mediaUploader(payload)
  await payload.update({ collection: 'articles', id: doc.id as never, locale: item.locale, data: { coverImage: await upload(item.image, item.imageAlt, item.imageAlt), _status: 'published' } as never, context })
  payload.logger.info('Content update v17 applied: the Proof of Concept article got its photo cover.')
}

/** v16 — authors created before author pages existed get a slug (the admin only fills it on save). */
async function authorSlugs(payload: Payload) {
  const docs = (await payload.find({ collection: 'authors', pagination: false, depth: 0 })).docs as unknown as Row[]
  const taken = new Set(docs.map((doc) => typeof doc.slug === 'string' ? doc.slug : ''))
  let fixed = 0
  for (const doc of docs) {
    if (typeof doc.slug === 'string' && doc.slug) continue
    let slug = slugify(doc.name) || `author-${doc.id}`
    for (let n = 2; taken.has(slug); n += 1) slug = `${slugify(doc.name)}-${n}`
    taken.add(slug)
    await payload.update({ collection: 'authors', id: doc.id as never, data: { slug } as never, context })
    fixed += 1
  }
  payload.logger.info(`Content update v16 (author slugs) applied: ${fixed} authors.`)
}

/** v15 — a bundled case whose cover file is gone (e.g. Eco Wood, re-published with its old cover) gets the bundled cover. */
async function lostCovers(payload: Payload) {
  const upload = mediaUploader(payload)
  const fixed: string[] = []
  for (const item of cases) {
    const doc = (await payload.find({ collection: 'cases', where: { slug: { equals: item.slug } }, limit: 1, depth: 1, draft: true })).docs[0] as unknown as Row | undefined
    const filename = (doc?.coverImage as Row | null | undefined)?.filename
    if (!doc || doc._status !== 'published' || (typeof filename === 'string' && await hasStoredFile(payload, filename))) continue
    const ru = localizeCases('ru', [item])[0]
    await payload.update({ collection: 'cases', id: doc.id as never, data: { coverImage: await upload(item.image, item.imageAlt, ru.imageAlt), _status: 'published' } as never, context })
    fixed.push(item.slug)
  }
  payload.logger.info(`Content update v15 (lost covers) applied: ${fixed.length ? fixed.join(', ') : 'no cases'}.`)
}

const galleryRuAlt: Record<string, string> = {
  '/media/case-navykus-championship.webp': 'Карточка чемпионата Навыкуса с жюри и сроками',
  '/media/case-crpc-integra-services.webp': 'Колесо услуг CRPC INTEGRA: стратегический консалтинг высшего уровня',
}

/**
 * v14 — Navykus and CRPC INTEGRA get screenshots of their sites as cover and gallery; Navykus moves to navykus.com.
 * A case with a pending unpublished draft is left alone (an update would be applied on top of that draft).
 */
async function caseScreenshots(payload: Payload) {
  const upload = mediaUploader(payload)
  const updated: string[] = []
  for (const item of cases.filter(({ slug }) => slug === 'navykus' || slug === 'crpc-integra')) {
    const doc = (await payload.find({ collection: 'cases', where: { slug: { equals: item.slug } }, limit: 1, depth: 0, draft: true })).docs[0] as unknown as Row | undefined
    if (!doc) continue
    if (doc._status !== 'published') { payload.logger.warn(`Content update v14: ${item.slug} has an unpublished draft — screenshots not set.`); continue }
    const ru = localizeCases('ru', [item])[0]
    const gallery = []
    for (const entry of item.gallery || []) gallery.push({ image: await upload(entry.image, entry.alt, galleryRuAlt[entry.image]), layout: 'wide' })
    await payload.update({ collection: 'cases', id: doc.id as never, data: { coverImage: await upload(item.image, item.imageAlt, ru.imageAlt), gallery, projectUrl: item.projectUrl, _status: 'published' } as never, context })
    updated.push(item.slug)
  }
  payload.logger.info(`Content update v14 (case screenshots) applied: ${updated.length ? updated.join(', ') : 'no cases'}.`)
}

/**
 * v13 — undoes a side effect of v12: Payload applies an update on top of the latest version, so a case with a
 * pending unpublished draft (Eco Wood) was saved as that draft and dropped off the site. The bundled cases go
 * back to their last published version; a cover whose file is lost gets the bundled one.
 */
async function republishCases(payload: Payload) {
  const upload = mediaUploader(payload)
  const restored: string[] = []
  for (const item of cases) {
    const doc = (await payload.find({ collection: 'cases', where: { slug: { equals: item.slug } }, limit: 1, depth: 0, draft: true })).docs[0] as unknown as Row | undefined
    if (!doc || doc._status === 'published') continue
    const published = (await payload.findVersions({ collection: 'cases', where: { parent: { equals: doc.id }, 'version._status': { equals: 'published' } }, sort: '-updatedAt', limit: 1, depth: 0 })).docs[0]
    if (!published) continue
    await payload.restoreVersion({ collection: 'cases', id: published.id, draft: false, context })
    const cover = await payload.findByID({ collection: 'cases', id: doc.id as never, depth: 1 }) as unknown as { coverImage?: Row | null }
    const filename = cover.coverImage?.filename
    if (typeof filename !== 'string' || !(await hasStoredFile(payload, filename))) {
      const ru = localizeCases('ru', [item])[0]
      await payload.update({ collection: 'cases', id: doc.id as never, data: { coverImage: await upload(item.image, item.imageAlt, ru.imageAlt), _status: 'published' } as never, context })
    }
    restored.push(item.slug)
  }
  payload.logger.info(`Content update v13 applied: republished ${restored.length ? restored.join(', ') : 'no cases'}.`)
}

/**
 * v12 — the social links become LinkedIn, X and Instagram. Case covers whose files were wiped by a redeploy
 * (before uploads were kept in the database) fall back to the bundled cover of that case.
 */
async function socialsAndLostCovers(payload: Payload) {
  await payload.updateGlobal({ slug: 'site-settings', data: { socialLinks } as never, context })
  const upload = mediaUploader(payload)
  const restored: string[] = []
  for (const item of cases) {
    const doc = (await payload.find({ collection: 'cases', where: { slug: { equals: item.slug } }, limit: 1, depth: 1 })).docs[0] as unknown as Row | undefined
    const filename = (doc?.coverImage as Row | null | undefined)?.filename
    if (!doc || typeof filename !== 'string' || await hasStoredFile(payload, filename)) continue
    const ru = localizeCases('ru', [item])[0]
    await payload.update({ collection: 'cases', id: doc.id as never, data: { coverImage: await upload(item.image, item.imageAlt, ru.imageAlt) } as never, context })
    restored.push(item.slug)
  }
  payload.logger.info(`Content update v12 applied: social links updated; bundled covers put back on ${restored.length ? restored.join(', ') : 'no cases'}.`)
}

/** v11 — bundled articles added after the journal reset (existing ones are left as they are). */
async function journalArticlesAdded(payload: Payload) {
  const refs = { categoryIDs: await seedJournalCategories(payload), upload: mediaUploader(payload) }
  for (const item of journalArticles) await seedArticle(payload, item, refs)
  payload.logger.info(`Content update v11 (journal articles) applied: ${journalArticles.length} bundled articles in place.`)
}

/**
 * v10 — the journal starts over with the editor's articles: every other article is deleted for good,
 * together with its images and authors when nothing else uses them; its address redirects to /journal.
 */
async function journalReset(payload: Payload) {
  const keep = journalArticles.map(({ slug }) => slug)
  const old = (await payload.find({ collection: 'articles', where: { slug: { not_in: keep } }, pagination: false, depth: 0 })).docs as unknown as Row[]
  const idOf = (value: unknown) => (value && typeof value === 'object' ? (value as Row).id : value) as number | string | null | undefined
  const images = new Set(old.flatMap((doc) => [doc.coverImage, doc.listingImage, (doc.seo as Row | undefined)?.image].map(idOf)).filter((id) => id !== undefined && id !== null))
  for (const doc of old) {
    await payload.delete({ collection: 'articles', id: doc.id as never, context })
    const from = `/journal/${doc.slug}`
    const redirect = await payload.find({ collection: 'redirects', where: { from: { equals: from } }, limit: 1, depth: 0 })
    if (!redirect.docs.length) await payload.create({ collection: 'redirects', data: { from, to: '/journal', permanent: false }, context })
  }

  const refs = { categoryIDs: await seedJournalCategories(payload), upload: mediaUploader(payload) }
  for (const item of journalArticles) await seedArticle(payload, item, refs)

  // Images still used by a case or a remaining article stay.
  const caseDocs = (await payload.find({ collection: 'cases', pagination: false, depth: 0 })).docs as unknown as Row[]
  const articleDocs = (await payload.find({ collection: 'articles', pagination: false, depth: 0 })).docs as unknown as Row[]
  const used = new Set([
    ...caseDocs.flatMap((doc) => [doc.coverImage, doc.heroImage, doc.listingImage, (doc.seo as Row | undefined)?.image, ...((doc.gallery as Row[] | undefined) || []).map((item) => item.image)]),
    ...articleDocs.flatMap((doc) => [doc.coverImage, doc.listingImage, (doc.seo as Row | undefined)?.image]),
  ].map(idOf))
  let removedImages = 0
  for (const id of images) if (!used.has(id)) { await payload.delete({ collection: 'media', id: id as never, context }); removedImages++ }
  const authors = new Set(articleDocs.flatMap((doc) => [doc.author, doc.reviewer].map(idOf)))
  const orphans = (await payload.find({ collection: 'authors', pagination: false, depth: 0 })).docs.filter((doc) => !authors.has(doc.id))
  for (const doc of orphans) await payload.delete({ collection: 'authors', id: doc.id, context })
  payload.logger.info(`Content update v10 (journal reset) applied: ${old.length} articles, ${removedImages} images and ${orphans.length} authors deleted; ${journalArticles.length} bundled articles in place.`)
}

/** v9 — the privacy and cookie policies are rewritten to describe what the site actually collects. */
async function legalPolicies(payload: Payload) {
  for (const page of ['privacy', 'cookies'] as const) {
    const found = await payload.find({ collection: 'legal-pages', where: { page: { equals: page } }, limit: 1, depth: 0 })
    const content = legalContent[page]
    const id = found.docs[0]?.id
    if (!id) {
      await payload.create({ collection: 'legal-pages', locale: 'en', data: { page, effectiveDate: legalEffectiveDate, title: content.en.title, sections: content.en.sections } as never, context })
      continue
    }
    await payload.update({ collection: 'legal-pages', id, locale: 'en', data: { effectiveDate: legalEffectiveDate, title: content.en.title, sections: content.en.sections } as never, context })
    await payload.update({ collection: 'legal-pages', id, locale: 'ru', data: { title: content.ru.title, sections: content.ru.sections } as never, context })
  }
  payload.logger.info('Content update v9 (privacy and cookie policy) applied.')
}

/** v8 — the confirmation email for contact-form senders gets its default subject and text, where they are still empty. */
async function replyEmailText(payload: Payload) {
  for (const locale of ['en', 'ru'] as const) {
    const settings = await payload.findGlobal({ slug: 'site-settings', locale, fallbackLocale: false, depth: 0 }) as unknown as { replyEmail?: { enabled?: boolean | null; subject?: string | null; body?: string | null } }
    const current = settings.replyEmail || {}
    const defaults = replyEmailDefaults[locale]
    if (current.subject && current.body) continue
    await payload.updateGlobal({ slug: 'site-settings', locale, data: { replyEmail: { enabled: current.enabled !== false, subject: current.subject || defaults.subject, body: current.body || defaults.body } } as never, context })
  }
  payload.logger.info('Content update v8 (reply email text) applied.')
}

/** v7 — reworked text of the real cases (card, intro, challenge, approach) in both languages; images stay as they are. */
async function realCasesCopy(payload: Payload) {
  const ruCases = localizeCases('ru', cases)
  for (const [index, item] of cases.entries()) {
    const found = await payload.find({ collection: 'cases', where: { slug: { equals: item.slug } }, limit: 1, depth: 0 })
    const id = found.docs[0]?.id
    if (!id) continue
    await payload.update({ collection: 'cases', id, locale: 'en', data: caseCopy(item) as never, context })
    await payload.update({ collection: 'cases', id, locale: 'ru', data: caseCopy(ruCases[index]) as never, context })
  }
  payload.logger.info('Content update v7 (real case copy) applied.')
}

/**
 * v6 — the portfolio shows the studio's real projects. Adds their categories and cases (the first three on the
 * home page); every other case is unpublished — kept in the admin, not deleted — and its address redirects to /work.
 */
async function realCases(payload: Payload) {
  const refs = { categoryIDs: await seedWorkCategories(payload), serviceIDs: await seedServices(payload), upload: mediaUploader(payload) }
  const ruCases = localizeCases('ru', cases)
  for (const [index, item] of cases.entries()) await seedCase(payload, item, ruCases[index], index, refs)

  const others = await payload.find({ collection: 'cases', where: { slug: { not_in: cases.map(({ slug }) => slug) } }, pagination: false, depth: 0 })
  for (const doc of others.docs) {
    if (doc._status === 'published' || doc.featured) await payload.update({ collection: 'cases', id: doc.id, data: { _status: 'draft', featured: false } as never, context })
    const from = `/work/${doc.slug}`
    const redirect = await payload.find({ collection: 'redirects', where: { from: { equals: from } }, limit: 1, depth: 0 })
    if (!redirect.docs.length) await payload.create({ collection: 'redirects', data: { from, to: '/work', permanent: false }, context })
  }
  payload.logger.info(`Content update v6 (real cases) applied: ${cases.length} cases, ${others.docs.length} unpublished.`)
}

/** v2 — copy of the 2026 homepage redesign. */
async function homepageRedesign(payload: Payload) {
  for (const locale of ['en', 'ru'] as const) {
    const data = homeContent[locale]
    const home = await payload.findGlobal({ slug: 'home-page', locale, fallbackLocale: false, depth: 0 }) as unknown as { processSteps?: Row[] }
    const steps = home.processSteps || []
    const patch: Data = { hero: data.hero, stats: data.stats, featuredText: data.featuredText }
    if (locale === 'ru') {
      const first = data.processSteps[0]
      if (steps[0]) patch.processSteps = steps.map((step, index) => index === 0 ? { ...step, body: first.body, deliverables: first.deliverables.map((text) => ({ text })) } : step)
    }
    await payload.updateGlobal({ slug: 'home-page', locale, data: patch as never, context })

    const settings = await payload.findGlobal({ slug: 'site-settings', locale, fallbackLocale: false, depth: 0 }) as unknown as { servicesLinks?: Row[]; navigation?: Row[] }
    const renamed: Record<string, string> = { 'Продуктовая разработка': 'Разработка продуктов', 'Поддержка и развитие': 'Поддержка и сопровождение' }
    const settingsPatch: Data = { description: getUI(locale).footer.description }
    if (locale === 'ru' && settings.servicesLinks?.length) settingsPatch.servicesLinks = settings.servicesLinks.map((item) => ({ ...item, label: renamed[String(item.label)] || item.label }))
    if (locale === 'ru' && settings.navigation?.length) settingsPatch.navigation = settings.navigation.map((item) => item.href === '/work' ? { ...item, label: getUI('ru').nav.work } : item)
    await payload.updateGlobal({ slug: 'site-settings', locale, data: settingsPatch as never, context })
  }

  await payload.updateGlobal({ slug: 'site-settings', data: { availability: false } as never, context })

  payload.logger.info('Content update v2 (homepage redesign) applied.')
}
