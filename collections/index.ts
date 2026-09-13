import type { CollectionBeforeChangeHook, CollectionConfig, FieldAccess, FieldHook } from 'payload'

import { adminFieldOnly, adminOnly, anyone, authenticated, editorial, publishedOrAuthenticated, revalidateHooks, seoFields, slug } from './shared'

const signedIn: FieldAccess = ({ req: { user } }) => Boolean(user)
const origin = process.env.NEXT_PUBLIC_SERVER_URL || 'http://localhost:3000'

/** Draft preview goes through /preview, which checks the editor's Payload session — no secret in the URL. */
const previewURL = (collection: 'cases' | 'articles', slugValue: unknown, locale?: string) => {
  const params = new URLSearchParams({ collection, locale: locale || 'en' })
  if (typeof slugValue === 'string' && slugValue) params.set('slug', slugValue)
  return `${origin}/preview?${params}`
}

export const Users: CollectionConfig = {
  slug: 'users', auth: true,
  admin: { useAsTitle: 'email', group: 'Administration', defaultColumns: ['email', 'name', 'role'] },
  access: {
    read: ({ req: { user } }) => (user as { role?: string } | null)?.role === 'admin' ? true : user ? { id: { equals: user.id } } : false,
    create: adminOnly,
    update: ({ req: { user }, id }) => Boolean(user && ((user as { role?: string }).role === 'admin' || user.id === id)),
    delete: adminOnly,
  },
  hooks: {
    beforeChange: [async ({ data, operation, req }) => {
      // The very first account bootstraps the CMS and must be able to manage everything else.
      if (operation === 'create' && (await req.payload.count({ collection: 'users', req })).totalDocs === 0) data.role = 'admin'
      return data
    }],
  },
  fields: [
    { name: 'name', type: 'text', required: true },
    {
      name: 'role', type: 'select', required: true, defaultValue: 'editor', saveToJWT: true,
      options: [{ label: 'Admin — everything, including users', value: 'admin' }, { label: 'Editor — all content', value: 'editor' }, { label: 'Author — articles and media', value: 'author' }],
      // Only admins may grant roles; otherwise any editor could promote themselves.
      access: { create: adminFieldOnly, update: adminFieldOnly },
    },
  ],
}

export const Media: CollectionConfig = {
  slug: 'media',
  admin: { group: 'Content', defaultColumns: ['filename', 'alt', 'updatedAt'] },
  access: { read: anyone, create: authenticated, update: authenticated, delete: editorial },
  hooks: revalidateHooks,
  // Container filesystems are wiped on redeploy: point MEDIA_DIR at a persistent volume (or use Vercel Blob).
  upload: { ...(process.env.MEDIA_DIR ? { staticDir: process.env.MEDIA_DIR } : {}), mimeTypes: ['image/*'], focalPoint: true, imageSizes: [{ name: 'card', width: 800, height: 520, position: 'centre' }, { name: 'wide', width: 1600, height: 900, position: 'centre' }] },
  fields: [
    { name: 'alt', type: 'text', required: true, localized: true, admin: { description: 'Describes the image for screen readers and search engines.' } },
    { name: 'caption', type: 'text', localized: true, admin: { description: 'Shown under the image in case-study galleries.' } },
  ],
}

export const Categories: CollectionConfig = {
  slug: 'categories', orderable: true,
  admin: { useAsTitle: 'name', group: 'Taxonomy', defaultColumns: ['name', 'type', 'slug'], description: 'Drag rows to change the order of the filter buttons on /work and /journal.' },
  access: { read: anyone, create: editorial, update: editorial, delete: adminOnly },
  hooks: revalidateHooks,
  fields: [
    { name: 'name', type: 'text', required: true, localized: true },
    { name: 'type', type: 'select', required: true, options: [{ label: 'Work (case studies)', value: 'work' }, { label: 'Journal (articles)', value: 'journal' }] },
    slug('name'),
  ],
}

export const Authors: CollectionConfig = {
  slug: 'authors',
  admin: { useAsTitle: 'name', group: 'Content' },
  access: { read: anyone, create: editorial, update: editorial, delete: adminOnly },
  hooks: revalidateHooks,
  fields: [{ name: 'name', type: 'text', required: true }, { name: 'role', type: 'text', localized: true }, { name: 'bio', type: 'textarea', localized: true }, { name: 'portrait', type: 'upload', relationTo: 'media' }],
}

export const Services: CollectionConfig = {
  slug: 'services',
  admin: { useAsTitle: 'title', group: 'Taxonomy', description: 'Listed on case-study cards and in the Work index.' },
  access: { read: anyone, create: editorial, update: editorial, delete: adminOnly },
  hooks: revalidateHooks,
  fields: [{ name: 'title', type: 'text', localized: true, required: true }, { name: 'description', type: 'textarea', localized: true }, slug()],
}

export const Cases: CollectionConfig = {
  slug: 'cases', orderable: true,
  labels: { singular: 'Case study', plural: 'Case studies' },
  admin: {
    useAsTitle: 'title', group: 'Content', defaultColumns: ['title', 'client', 'industry', 'featured', '_status'],
    description: 'Drag rows to reorder the Work index. The first featured cases appear on the home page.',
    preview: (doc, { locale }) => previewURL('cases', doc.slug, locale),
    livePreview: { url: ({ data, locale }) => previewURL('cases', data.slug, locale?.code) },
  },
  versions: { drafts: { schedulePublish: true, autosave: { interval: 1500 } }, maxPerDoc: 30 },
  access: { read: publishedOrAuthenticated, create: editorial, update: editorial, delete: adminOnly },
  hooks: revalidateHooks,
  fields: [
    {
      type: 'tabs', tabs: [
        {
          label: 'Overview', fields: [
            { name: 'title', type: 'text', localized: true, required: true, admin: { description: 'Headline on the home-page card, e.g. “Payment infrastructure redesign”.' } },
            { type: 'row', fields: [
              { name: 'client', type: 'text', required: true, admin: { width: '34%', description: 'Short brand name — card badge and “Next project”.' } },
              { name: 'industry', type: 'relationship', relationTo: 'categories', required: true, filterOptions: { type: { equals: 'work' } }, admin: { width: '33%' } },
              { name: 'year', type: 'number', required: true, admin: { width: '33%' } },
            ] },
            { name: 'services', type: 'relationship', relationTo: 'services', hasMany: true },
            { type: 'row', fields: [
              { name: 'metric', type: 'text', localized: true, admin: { width: '40%', description: 'Card headline metric, e.g. “3× faster checkout”. Defaults to the first result.' } },
              { name: 'summary', type: 'textarea', localized: true, required: true, admin: { width: '60%', description: 'One line under the metric on the home-page card.' } },
            ] },
            { name: 'heroTitle', type: 'text', localized: true, admin: { description: 'Big title on the case page. Defaults to the client name.' } },
            { name: 'overview', type: 'textarea', localized: true, admin: { description: 'Intro paragraph under the case-page title.' } },
            { type: 'row', fields: [
              { name: 'clientName', type: 'text', admin: { width: '25%', description: 'Full legal name, e.g. “FinBridge Corp”.' } },
              { name: 'role', type: 'text', localized: true, admin: { width: '25%' } },
              { name: 'timeline', type: 'text', localized: true, admin: { width: '25%' } },
              { name: 'stack', type: 'text', admin: { width: '25%' } },
            ] },
          ],
        },
        {
          label: 'Media', fields: [
            { name: 'coverImage', type: 'upload', relationTo: 'media', required: true, admin: { description: 'Home-page card image.' } },
            { name: 'heroImage', type: 'upload', relationTo: 'media', admin: { description: 'Wide image at the top of the case page. Defaults to the cover image.' } },
            { name: 'gallery', type: 'array', admin: { description: 'Image captions are edited on the media item itself.' }, fields: [{ name: 'image', type: 'upload', relationTo: 'media', required: true }, { name: 'layout', type: 'select', defaultValue: 'wide', options: [{ label: 'Wide (full width)', value: 'wide' }, { label: 'Half', value: 'half' }, { label: 'Portrait (contained)', value: 'portrait' }] }] },
          ],
        },
        {
          label: 'Work index', description: 'How this case appears on the /work page.', fields: [
            { name: 'listingTitle', type: 'text', localized: true, admin: { description: 'Defaults to the client name.' } },
            { name: 'listingImage', type: 'upload', relationTo: 'media', admin: { description: '620×420 image. Defaults to the cover image.' } },
          ],
        },
        {
          label: 'Story', fields: [
            { name: 'challengeLead', type: 'text', localized: true, admin: { description: 'Bold lead sentence of “The challenge”.' } },
            { name: 'challengeParagraphs', type: 'array', localized: true, fields: [{ name: 'text', type: 'textarea', required: true }] },
            { name: 'challenge', type: 'richText', localized: true, admin: { description: 'Used instead of the paragraphs above when they are empty. Also the meta description fallback.' } },
            { name: 'approach', type: 'array', localized: true, admin: { description: 'Steps of “Our approach”. Numbers are added automatically.' }, fields: [{ name: 'title', type: 'text', required: true }, { name: 'body', type: 'textarea', required: true }, { name: 'deliverables', type: 'array', fields: [{ name: 'text', type: 'text', required: true }] }] },
          ],
        },
        { label: 'Results', fields: [{ name: 'results', type: 'array', localized: true, fields: [{ type: 'row', fields: [{ name: 'value', type: 'text', required: true, admin: { width: '30%' } }, { name: 'label', type: 'text', required: true, admin: { width: '70%' } }] }] }] },
        { label: 'SEO', fields: [seoFields] },
      ],
    },
    slug(),
    { name: 'publishedAt', type: 'date', required: true, defaultValue: () => new Date().toISOString(), admin: { position: 'sidebar' } },
    { name: 'featured', type: 'checkbox', defaultValue: false, admin: { position: 'sidebar', description: 'Show on the home page.' } },
  ],
}

/** Rough reading time (≈200 wpm) from the Lexical document when the editor leaves it empty. */
const estimateReadingTime: CollectionBeforeChangeHook = ({ data }) => {
  if (!data.readingTime && data.content) {
    const words = JSON.stringify(data.content).match(/"text":"([^"]*)"/g)?.join(' ').split(/\s+/).length || 0
    data.readingTime = Math.max(1, Math.round(words / 200))
  }
  return data
}

export const Articles: CollectionConfig = {
  slug: 'articles',
  admin: {
    useAsTitle: 'title', group: 'Content', defaultColumns: ['title', 'category', 'author', 'publishedAt', '_status'],
    preview: (doc, { locale }) => previewURL('articles', doc.slug, locale),
    livePreview: { url: ({ data, locale }) => previewURL('articles', data.slug, locale?.code) },
  },
  defaultSort: '-publishedAt',
  versions: { drafts: { schedulePublish: true, autosave: { interval: 1500 } }, maxPerDoc: 50 },
  access: { read: publishedOrAuthenticated, create: authenticated, update: authenticated, delete: editorial },
  hooks: { ...revalidateHooks, beforeChange: [estimateReadingTime] },
  fields: [
    {
      type: 'tabs', tabs: [
        {
          label: 'Content', fields: [
            { name: 'title', type: 'text', localized: true, required: true },
            { name: 'excerpt', type: 'textarea', localized: true, required: true, maxLength: 300 },
            { name: 'content', type: 'richText', localized: true, required: true },
            { name: 'coverImage', type: 'upload', relationTo: 'media', required: true },
          ],
        },
        {
          label: 'Details', fields: [
            { type: 'row', fields: [
              { name: 'author', type: 'relationship', relationTo: 'authors', required: true, admin: { width: '50%' } },
              { name: 'reviewer', type: 'relationship', relationTo: 'authors', admin: { width: '50%' } },
            ] },
            { type: 'row', fields: [
              { name: 'category', type: 'relationship', relationTo: 'categories', required: true, filterOptions: { type: { equals: 'journal' } }, admin: { width: '50%' } },
              { name: 'readingTime', type: 'number', min: 1, admin: { width: '50%', description: 'Minutes. Calculated from the text when left empty.' } },
            ] },
            { name: 'sources', type: 'array', admin: { description: 'Listed under the article.' }, fields: [{ type: 'row', fields: [{ name: 'label', type: 'text', required: true }, { name: 'url', type: 'text', required: true }] }] },
          ],
        },
        {
          label: 'Journal index', description: 'How this article appears on the /journal page.', fields: [
            { name: 'listingTitle', type: 'text', localized: true, admin: { description: 'Defaults to the title.' } },
            { name: 'listingExcerpt', type: 'textarea', localized: true, maxLength: 300, admin: { description: 'Defaults to the excerpt.' } },
            { name: 'listingImage', type: 'upload', relationTo: 'media', admin: { description: 'Defaults to the cover image.' } },
          ],
        },
        { label: 'SEO', fields: [seoFields] },
      ],
    },
    slug(),
    { name: 'publishedAt', type: 'date', required: true, defaultValue: () => new Date().toISOString(), admin: { position: 'sidebar', description: 'Articles are listed newest first.' } },
    { name: 'featured', type: 'checkbox', defaultValue: false, admin: { position: 'sidebar', description: 'Prefer on the home page.' } },
  ],
}

export const ContactRequests: CollectionConfig = {
  slug: 'contact-requests',
  labels: { singular: 'Contact request', plural: 'Contact requests' },
  admin: { useAsTitle: 'email', group: 'Operations', defaultColumns: ['firstName', 'lastName', 'company', 'status', 'createdAt'], listSearchableFields: ['email', 'company', 'firstName', 'lastName'], description: 'Submissions from the contact form.' },
  defaultSort: '-createdAt',
  access: { read: editorial, create: () => true, update: editorial, delete: adminOnly },
  fields: [
    { type: 'row', fields: [{ name: 'firstName', type: 'text', required: true, admin: { readOnly: true } }, { name: 'lastName', type: 'text', required: true, admin: { readOnly: true } }] },
    { type: 'row', fields: [{ name: 'email', type: 'email', required: true, admin: { readOnly: true } }, { name: 'company', type: 'text', required: true, admin: { readOnly: true } }, { name: 'title', type: 'text', admin: { readOnly: true } }] },
    { name: 'message', type: 'textarea', required: true, admin: { readOnly: true } },
    { type: 'row', fields: [{ name: 'newsletter', type: 'checkbox', defaultValue: false, admin: { readOnly: true } }, { name: 'locale', type: 'select', options: ['en', 'ru', 'de', 'es', 'pl'], admin: { readOnly: true } }] },
    { name: 'sourceIp', type: 'text', admin: { readOnly: true }, access: { read: signedIn, update: () => false } },
    { name: 'status', type: 'select', required: true, defaultValue: 'new', options: [{ label: 'New', value: 'new' }, { label: 'In progress', value: 'in-progress' }, { label: 'Replied', value: 'replied' }, { label: 'Archived', value: 'archived' }], admin: { position: 'sidebar' } },
    { name: 'internalNotes', type: 'textarea', admin: { position: 'sidebar' }, access: { create: signedIn, read: signedIn, update: signedIn } },
  ],
}

const normalizePath: FieldHook = ({ value }) => {
  if (typeof value !== 'string') return value
  const trimmed = value.trim()
  if (/^https?:\/\//i.test(trimmed)) {
    const url = new URL(trimmed)
    // Same-site absolute URLs are stored as paths so they keep working across domains.
    if (url.origin !== new URL(origin).origin) return trimmed
    return (url.pathname.replace(/\/+$/, '') || '/') + url.search
  }
  return ('/' + trimmed.replace(/^\/+/, '')).replace(/(.)\/+$/, '$1')
}

export const Redirects: CollectionConfig = {
  slug: 'redirects',
  admin: { useAsTitle: 'from', group: 'Administration', defaultColumns: ['from', 'to', 'permanent'], description: 'Paths may include the locale (/en/work/old) or omit it (/work/old — matches every language, and a locale-less target keeps the visitor’s language).' },
  access: { read: anyone, create: editorial, update: editorial, delete: adminOnly },
  hooks: revalidateHooks,
  fields: [
    { name: 'from', type: 'text', required: true, unique: true, hooks: { beforeValidate: [normalizePath] }, admin: { description: 'e.g. /work/old-case' } },
    { name: 'to', type: 'text', required: true, hooks: { beforeValidate: [normalizePath] }, admin: { description: 'A path (/work/new-case) or a full external URL.' } },
    { name: 'permanent', type: 'checkbox', defaultValue: true, admin: { description: '308 permanent (SEO keeps ranking) vs 307 temporary.' } },
  ],
}

export const LegalPages: CollectionConfig = {
  slug: 'legal-pages',
  labels: { singular: 'Legal page', plural: 'Legal pages' },
  admin: { useAsTitle: 'title', group: 'Content', defaultColumns: ['title', 'page', 'effectiveDate'], description: 'Privacy, terms and cookie policies. Pages without an entry here show the built-in text.' },
  access: { read: anyone, create: editorial, update: editorial, delete: adminOnly },
  hooks: revalidateHooks,
  fields: [
    { name: 'page', type: 'select', required: true, unique: true, options: [{ label: 'Privacy policy — /privacy', value: 'privacy' }, { label: 'Terms of use — /terms', value: 'terms' }, { label: 'Cookie policy — /cookies', value: 'cookies' }] },
    { name: 'title', type: 'text', required: true, localized: true },
    { name: 'effectiveDate', type: 'date', required: true, admin: { date: { pickerAppearance: 'dayOnly' } } },
    { name: 'sections', type: 'array', localized: true, fields: [{ name: 'heading', type: 'text', required: true }, { name: 'body', type: 'textarea', required: true }] },
  ],
}
