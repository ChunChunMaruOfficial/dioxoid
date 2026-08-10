import type { CollectionConfig, Field } from 'payload'

const authenticated = ({ req: { user } }: { req: { user: unknown } }) => Boolean(user)
const hasRole = (roles: string[]) => ({ req: { user } }: { req: { user: unknown } }) => Boolean(user && typeof user === 'object' && 'role' in user && roles.includes(String(user.role)))
const adminOnly = hasRole(['admin'])
const editorial = hasRole(['admin', 'editor'])
const publishedOrAuthenticated = ({ req: { user } }: { req: { user: unknown } }) => user ? true : { _status: { equals: 'published' } }
const origin = process.env.NEXT_PUBLIC_SERVER_URL || 'http://localhost:3000'

const seoFields: Field = {
  name: 'seo', type: 'group', fields: [
    { name: 'title', type: 'text', localized: true, maxLength: 65 },
    { name: 'description', type: 'textarea', localized: true, maxLength: 165 },
    { name: 'image', type: 'upload', relationTo: 'media' },
    { name: 'noIndex', type: 'checkbox', defaultValue: false },
  ],
}

export const Users: CollectionConfig = {
  slug: 'users', auth: true, admin: { useAsTitle: 'email', group: 'Administration' }, access: { read: adminOnly, create: adminOnly, update: ({ req: { user }, id }) => Boolean(user && typeof user === 'object' && ('role' in user && user.role === 'admin' || 'id' in user && user.id === id)), delete: adminOnly },
  fields: [{ name: 'name', type: 'text', required: true }, { name: 'role', type: 'select', required: true, defaultValue: 'admin', options: ['admin', 'editor', 'author'] }],
}

export const Media: CollectionConfig = {
  slug: 'media', admin: { group: 'Content' }, access: { read: () => true, create: authenticated, update: authenticated, delete: editorial },
  upload: { mimeTypes: ['image/*'], imageSizes: [{ name: 'card', width: 800, height: 520, position: 'centre' }, { name: 'wide', width: 1600, height: 900, position: 'centre' }] },
  fields: [{ name: 'alt', type: 'text', required: true, localized: true }, { name: 'caption', type: 'text', localized: true }],
}

export const Categories: CollectionConfig = {
  slug: 'categories', admin: { useAsTitle: 'name', group: 'Taxonomy' }, access: { read: () => true, create: editorial, update: editorial, delete: adminOnly },
  fields: [{ name: 'name', type: 'text', required: true, localized: true }, { name: 'slug', type: 'text', required: true, unique: true }, { name: 'type', type: 'select', required: true, options: ['work', 'journal'] }],
}

export const Authors: CollectionConfig = {
  slug: 'authors', admin: { useAsTitle: 'name', group: 'Content' }, access: { read: () => true, create: editorial, update: editorial, delete: adminOnly },
  fields: [{ name: 'name', type: 'text', required: true }, { name: 'role', type: 'text', localized: true }, { name: 'bio', type: 'textarea', localized: true }, { name: 'portrait', type: 'upload', relationTo: 'media' }],
}

export const Services: CollectionConfig = {
  slug: 'services', admin: { useAsTitle: 'title', group: 'Taxonomy' }, access: { read: () => true, create: editorial, update: editorial, delete: adminOnly },
  fields: [{ name: 'title', type: 'text', localized: true, required: true }, { name: 'slug', type: 'text', unique: true, required: true }, { name: 'description', type: 'textarea', localized: true }],
}

export const Cases: CollectionConfig = {
  slug: 'cases', admin: { useAsTitle: 'title', group: 'Content', defaultColumns: ['title', 'client', 'industry', 'publishedAt', '_status'], preview: (doc, { locale }) => `${origin}/preview?collection=cases&locale=${locale || 'en'}&slug=${doc.slug}&secret=${process.env.PREVIEW_SECRET || ''}`, livePreview: { url: ({ data, locale }) => `${origin}/preview?collection=cases&locale=${locale?.code || 'en'}&slug=${data.slug}&secret=${process.env.PREVIEW_SECRET || ''}` } }, versions: { drafts: { schedulePublish: true, autosave: { interval: 1500 } }, maxPerDoc: 30 }, access: { read: publishedOrAuthenticated, create: editorial, update: editorial, delete: adminOnly },
  fields: [
    { name: 'title', type: 'text', localized: true, required: true }, { name: 'slug', type: 'text', unique: true, required: true, index: true },
    { name: 'client', type: 'text', required: true }, { name: 'industry', type: 'relationship', relationTo: 'categories', required: true }, { name: 'year', type: 'number', required: true },
    { name: 'summary', type: 'textarea', localized: true, required: true }, { name: 'coverImage', type: 'upload', relationTo: 'media', required: true },
    { name: 'listingTitle', type: 'text', localized: true, admin: { description: 'Optional title used on the Work index.' } }, { name: 'listingImage', type: 'upload', relationTo: 'media', admin: { description: 'Optional 620×420 image used on the Work index.' } },
    { name: 'services', type: 'relationship', relationTo: 'services', hasMany: true },
    { name: 'challengeLead', type: 'text', localized: true },
    { name: 'challengeParagraphs', type: 'array', localized: true, fields: [{ name: 'text', type: 'textarea', required: true }] },
    { name: 'challenge', type: 'richText', localized: true, required: true },
    { name: 'approach', type: 'array', localized: true, fields: [{ name: 'title', type: 'text', required: true }, { name: 'body', type: 'textarea', required: true }, { name: 'deliverables', type: 'array', fields: [{ name: 'text', type: 'text', required: true }] }] },
    { name: 'gallery', type: 'array', fields: [{ name: 'image', type: 'upload', relationTo: 'media', required: true }, { name: 'layout', type: 'select', defaultValue: 'wide', options: ['wide', 'half', 'portrait'] }] },
    { name: 'results', type: 'array', localized: true, fields: [{ name: 'value', type: 'text', required: true }, { name: 'label', type: 'text', required: true }] },
    { name: 'featured', type: 'checkbox', defaultValue: false }, { name: 'publishedAt', type: 'date', required: true }, seoFields,
  ],
}

export const Articles: CollectionConfig = {
  slug: 'articles', admin: { useAsTitle: 'title', group: 'Content', defaultColumns: ['title', 'category', 'author', 'publishedAt', '_status'], preview: (doc, { locale }) => `${origin}/preview?collection=articles&locale=${locale || 'en'}&slug=${doc.slug}&secret=${process.env.PREVIEW_SECRET || ''}`, livePreview: { url: ({ data, locale }) => `${origin}/preview?collection=articles&locale=${locale?.code || 'en'}&slug=${data.slug}&secret=${process.env.PREVIEW_SECRET || ''}` } }, versions: { drafts: { schedulePublish: true, autosave: { interval: 1500 } }, maxPerDoc: 50 }, access: { read: publishedOrAuthenticated, create: authenticated, update: authenticated, delete: editorial },
  fields: [
    { name: 'title', type: 'text', localized: true, required: true }, { name: 'slug', type: 'text', unique: true, required: true, index: true },
    { name: 'excerpt', type: 'textarea', localized: true, required: true, maxLength: 300 }, { name: 'coverImage', type: 'upload', relationTo: 'media', required: true },
    { name: 'listingTitle', type: 'text', localized: true }, { name: 'listingExcerpt', type: 'textarea', localized: true, maxLength: 300 }, { name: 'listingImage', type: 'upload', relationTo: 'media' },
    { name: 'content', type: 'richText', localized: true, required: true }, { name: 'author', type: 'relationship', relationTo: 'authors', required: true },
    { name: 'reviewer', type: 'relationship', relationTo: 'authors' }, { name: 'category', type: 'relationship', relationTo: 'categories', required: true },
    { name: 'readingTime', type: 'number', min: 1, required: true }, { name: 'featured', type: 'checkbox', defaultValue: false },
    { name: 'publishedAt', type: 'date', required: true }, { name: 'sources', type: 'array', fields: [{ name: 'label', type: 'text', required: true }, { name: 'url', type: 'text', required: true }] }, seoFields,
  ],
}

export const ContactRequests: CollectionConfig = {
  slug: 'contact-requests', admin: { useAsTitle: 'email', group: 'Operations', defaultColumns: ['firstName', 'lastName', 'company', 'status', 'createdAt'] }, access: { read: editorial, create: () => true, update: editorial, delete: adminOnly },
  fields: [
    { name: 'firstName', type: 'text', required: true }, { name: 'lastName', type: 'text', required: true }, { name: 'email', type: 'email', required: true },
    { name: 'company', type: 'text', required: true }, { name: 'title', type: 'text' }, { name: 'message', type: 'textarea', required: true },
    { name: 'newsletter', type: 'checkbox', defaultValue: false }, { name: 'locale', type: 'select', options: ['en', 'ru', 'de', 'es', 'pl'] },
    { name: 'sourceIp', type: 'text', admin: { readOnly: true }, access: { read: authenticated, update: () => false } },
    { name: 'status', type: 'select', required: true, defaultValue: 'new', options: ['new', 'in-progress', 'replied', 'archived'] }, { name: 'internalNotes', type: 'textarea', access: { create: authenticated, read: authenticated, update: authenticated } },
  ],
}

export const Redirects: CollectionConfig = {
  slug: 'redirects', admin: { useAsTitle: 'from', group: 'Administration' }, access: { read: () => true, create: editorial, update: editorial, delete: adminOnly },
  fields: [{ name: 'from', type: 'text', required: true, unique: true }, { name: 'to', type: 'text', required: true }, { name: 'permanent', type: 'checkbox', defaultValue: true }],
}
