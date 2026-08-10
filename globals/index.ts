import type { GlobalConfig } from 'payload'

const authenticated = ({ req: { user } }: { req: { user: unknown } }) => Boolean(user)

export const Navigation: GlobalConfig = { slug: 'navigation', access: { read: () => true, update: authenticated }, fields: [{ name: 'items', type: 'array', localized: true, fields: [{ name: 'label', type: 'text', required: true }, { name: 'href', type: 'text', required: true }] }] }
export const Footer: GlobalConfig = { slug: 'footer', access: { read: () => true, update: authenticated }, fields: [{ name: 'description', type: 'textarea', localized: true }, { name: 'email', type: 'email' }, { name: 'phone', type: 'text' }, { name: 'address', type: 'textarea', localized: true }, { name: 'socialLinks', type: 'array', fields: [{ name: 'label', type: 'text', required: true }, { name: 'url', type: 'text', required: true }] }] }
export const SiteSettings: GlobalConfig = { slug: 'site-settings', access: { read: () => true, update: authenticated }, fields: [{ name: 'siteName', type: 'text', defaultValue: 'DIOXOID', required: true }, { name: 'defaultSeoDescription', type: 'textarea', localized: true }, { name: 'availability', type: 'checkbox', defaultValue: true }, { name: 'analyticsId', type: 'text' }] }
