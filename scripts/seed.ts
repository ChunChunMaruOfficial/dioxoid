import path from 'node:path'
import { getPayload } from 'payload'

import { articles, cases, journalIndex, workProjects } from '../content/site'

try { process.loadEnvFile(path.resolve(process.cwd(), '.env.local')) } catch { /* environment may already be loaded */ }

const textNode = (text: string) => ({ type: 'text', text, format: 0, detail: 0, mode: 'normal', style: '', version: 1 })
const paragraph = (text: string) => ({ type: 'paragraph', version: 1, format: '', indent: 0, direction: 'ltr', textFormat: 0, children: [textNode(text)] })
const heading = (text: string) => ({ type: 'heading', tag: 'h2', version: 1, format: '', indent: 0, direction: 'ltr', children: [textNode(text)] })
const richText = (nodes: Array<ReturnType<typeof paragraph> | ReturnType<typeof heading>>) => ({ root: { type: 'root', format: '', indent: 0, version: 1, direction: 'ltr', children: nodes } })

async function seed() {
  const { default: config } = await import('../payload.config')
  const payload = await getPayload({ config })

  const categoryIDs = new Map<string, number>()
  for (const [name, type] of [['Fintech', 'work'], ['Health', 'work'], ['Commerce', 'work'], ['Product', 'work'], ['Branding', 'work'], ['Tech', 'journal'], ['Design', 'journal'], ['Development', 'journal'], ['Business', 'journal']] as const) {
    const slug = name.toLowerCase()
    const existing = await payload.find({ collection: 'categories', where: { slug: { equals: slug } }, limit: 1 })
    const doc = existing.docs[0] || await payload.create({ collection: 'categories', data: { name, slug, type } })
    categoryIDs.set(name.toUpperCase(), doc.id)
  }

  const serviceIDs = new Map<string, number>()
  for (const title of [...new Set(cases.flatMap((item) => item.services))]) {
    const slug = title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '')
    const existing = await payload.find({ collection: 'services', where: { slug: { equals: slug } }, limit: 1 })
    const doc = existing.docs[0] || await payload.create({ collection: 'services', data: { title, slug, description: `${title} delivered as part of an integrated product team.` } })
    serviceIDs.set(title, doc.id)
  }

  const authorIDs = new Map<string, number>()
  for (const name of [...new Set(articles.map((item) => item.author))]) {
    const existing = await payload.find({ collection: 'authors', where: { name: { equals: name } }, limit: 1 })
    const doc = existing.docs[0] || await payload.create({ collection: 'authors', data: { name, role: name.replace('DIOXOID ', ''), bio: 'Practitioners writing from current product design and engineering work.' } })
    authorIDs.set(name, doc.id)
  }

  const mediaIDs = new Map<string, number>()
  async function upload(file: string, alt: string) {
    if (mediaIDs.has(file)) return mediaIDs.get(file)!
    const filename = path.basename(file)
    const existing = await payload.find({ collection: 'media', where: { filename: { equals: filename } }, limit: 1 })
    const doc = existing.docs[0] || await payload.create({ collection: 'media', data: { alt }, filePath: path.resolve(process.cwd(), 'public', file.replace(/^\//, '')) })
    mediaIDs.set(file, doc.id)
    return doc.id
  }

  for (const item of cases) {
    const existing = await payload.find({ collection: 'cases', where: { slug: { equals: item.slug } }, limit: 1 })
    const listing = workProjects.find((entry) => entry.slug === item.slug)
    const listingImage = listing ? await upload(listing.image, listing.imageAlt) : undefined
    if (existing.docs.length) {
      await payload.update({ collection: 'cases', id: existing.docs[0].id, locale: 'en', data: { title: item.title, summary: item.metricDetail, listingTitle: listing?.title, listingImage, challengeLead: item.challengeLead, challengeParagraphs: item.challengeParagraphs?.map((text) => ({ text })), challenge: richText([paragraph(item.challenge)]) as never, approach: item.approach.map((step) => ({ title: step.title, body: step.body, deliverables: step.deliverables?.map((text) => ({ text })) })), results: item.results } })
      continue
    }
    const coverImage = await upload(item.image, item.imageAlt)
    const gallery: Array<{ image: number; layout: 'wide' | 'portrait' }> = []
    for (const mediaItem of item.gallery || []) gallery.push({ image: await upload(mediaItem.image, mediaItem.alt), layout: mediaItem.contained ? 'portrait' : 'wide' })
    await payload.create({ collection: 'cases', locale: 'en', draft: false, data: {
      title: item.title, slug: item.slug, client: item.client, industry: categoryIDs.get(item.industry)!, year: Number(item.year), summary: item.metricDetail, listingTitle: listing?.title, listingImage,
      coverImage, services: item.services.map((service) => serviceIDs.get(service)!), challengeLead: item.challengeLead, challengeParagraphs: item.challengeParagraphs?.map((text) => ({ text })), challenge: richText([paragraph(item.challenge)]) as never,
      approach: item.approach.map((step) => ({ title: step.title, body: step.body, deliverables: step.deliverables?.map((text) => ({ text })) })), gallery, results: item.results, featured: true,
      publishedAt: `${item.year}-01-01T00:00:00.000Z`, _status: 'published',
    } })
  }

  for (const item of articles) {
    const existing = await payload.find({ collection: 'articles', where: { slug: { equals: item.slug } }, limit: 1 })
    const listing = journalIndex.find((entry) => entry.articleSlug === item.slug)
    const listingImage = listing ? await upload(listing.image, listing.imageAlt) : undefined
    if (existing.docs.length) {
      await payload.update({ collection: 'articles', id: existing.docs[0].id, data: { listingTitle: listing?.title, listingExcerpt: listing?.excerpt, listingImage } })
      continue
    }
    const content = item.body.flatMap((section) => [...(section.heading ? [heading(section.heading)] : []), ...section.paragraphs.map(paragraph)])
    await payload.create({ collection: 'articles', locale: 'en', draft: false, data: {
      title: item.title, slug: item.slug, excerpt: item.excerpt, coverImage: await upload(item.image, item.imageAlt), listingTitle: listing?.title, listingExcerpt: listing?.excerpt, listingImage, content: richText(content) as never,
      author: authorIDs.get(item.author)!, category: categoryIDs.get(item.category.toUpperCase())!, readingTime: Number.parseInt(item.readingTime, 10), featured: true,
      publishedAt: `${item.date}T09:00:00.000Z`, sources: [], _status: 'published',
    } })
  }

  await payload.updateGlobal({ slug: 'navigation', locale: 'en', data: { items: [{ label: 'Work', href: '/work' }, { label: 'Journal', href: '/journal' }, { label: 'Contact', href: '/contact' }] } })
  await payload.updateGlobal({ slug: 'footer', locale: 'en', data: { description: 'Dioxoid builds digital products end to end—MVPs, internal systems and automation. Design, engineering and support under one roof.', email: 'hello@dioxoid.com', phone: '+375 (29) 180-95-26', address: 'Vera Khoruzhey 6A, office 4A\nMinsk 220100, Belarus', socialLinks: [] } })
  await payload.updateGlobal({ slug: 'site-settings', locale: 'en', data: { siteName: 'DIOXOID', defaultSeoDescription: 'DIOXOID designs and engineers production-ready digital products.', availability: true } })

  console.log(`Seeded ${cases.length} case studies and ${articles.length} articles.`)
  process.exit(0)
}

seed().catch((error) => { console.error(error); process.exit(1) })
