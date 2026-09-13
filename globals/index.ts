import type { GlobalConfig } from 'payload'

import { anyone, editorial, revalidateGlobal } from '../collections/shared'

const hooks = { afterChange: [revalidateGlobal] }
const access = { read: anyone, update: editorial }

export const HomePage: GlobalConfig = {
  slug: 'home-page', label: 'Home page', admin: { group: 'Pages' }, access, hooks,
  fields: [
    {
      type: 'tabs', tabs: [
        {
          label: 'Hero', fields: [
            { name: 'hero', type: 'group', admin: { description: 'Rendered as “Line A <accent>” / “Line B”, e.g. “Products, not / websites”.' }, fields: [
              { type: 'row', fields: [
                { name: 'lineA', type: 'text', localized: true, required: true, admin: { width: '40%' } },
                { name: 'accent', type: 'text', localized: true, admin: { width: '20%', description: 'Italic word' } },
                { name: 'lineB', type: 'text', localized: true, admin: { width: '40%' } },
              ] },
            ] },
            { name: 'stats', type: 'array', localized: true, maxRows: 4, admin: { description: 'Figures under the headline.' }, fields: [{ type: 'row', fields: [{ name: 'label', type: 'text', required: true }, { name: 'value', type: 'text', required: true }] }] },
          ],
        },
        {
          label: 'Featured work', fields: [
            { name: 'featuredText', type: 'textarea', localized: true, admin: { description: 'Paragraph next to “Featured work”. Cases marked Featured are shown in Work-index order.' } },
          ],
        },
        {
          label: 'How we work', fields: [
            { name: 'processSteps', type: 'array', localized: true, admin: { description: 'Scroll-driven process section. Numbers are added automatically.' }, fields: [
              { name: 'title', type: 'text', required: true },
              { name: 'body', type: 'textarea', required: true },
              { name: 'deliverables', type: 'array', fields: [{ name: 'text', type: 'text', required: true }] },
            ] },
          ],
        },
        {
          label: 'SEO', fields: [
            { name: 'seo', type: 'group', fields: [{ name: 'title', type: 'text', localized: true, maxLength: 65 }, { name: 'description', type: 'textarea', localized: true, maxLength: 165 }] },
          ],
        },
      ],
    },
  ],
}

export const Navigation: GlobalConfig = {
  slug: 'navigation', admin: { group: 'Site' }, access, hooks,
  fields: [{
    name: 'items', type: 'array', localized: true, admin: { description: 'Header links. Use site paths without the language (/work) or full URLs.' },
    fields: [{ type: 'row', fields: [{ name: 'label', type: 'text', required: true }, { name: 'href', type: 'text', required: true }] }],
  }],
}

export const Footer: GlobalConfig = {
  slug: 'footer', label: 'Footer & contacts', admin: { group: 'Site', description: 'Also used by the mobile menu and the contact page.' }, access, hooks,
  fields: [
    { name: 'description', type: 'textarea', localized: true },
    { type: 'row', fields: [{ name: 'email', type: 'email' }, { name: 'phone', type: 'text' }] },
    { name: 'address', type: 'textarea', localized: true, admin: { description: 'One line per row.' } },
    { name: 'servicesLinks', type: 'array', localized: true, label: 'Services column', fields: [{ type: 'row', fields: [{ name: 'label', type: 'text', required: true }, { name: 'href', type: 'text', required: true, defaultValue: '/contact' }] }] },
    { name: 'socialLinks', type: 'array', fields: [{ type: 'row', fields: [{ name: 'label', type: 'text', required: true }, { name: 'url', type: 'text', required: true }] }] },
  ],
}

export const SiteSettings: GlobalConfig = {
  slug: 'site-settings', admin: { group: 'Site' }, access, hooks,
  fields: [
    { name: 'siteName', type: 'text', defaultValue: 'DIOXOID', required: true, admin: { description: 'Wordmark, page-title suffix and copyright.' } },
    { name: 'defaultSeoDescription', type: 'textarea', localized: true, admin: { description: 'Meta description for pages that do not set their own.' } },
    { name: 'availability', type: 'checkbox', defaultValue: true, label: 'Show “Available for projects”' },
    { name: 'analyticsId', type: 'text', admin: { description: 'Reserved — not connected to any analytics provider yet.' } },
    // Bundled-content version already loaded into this database (scripts/prepare-db.ts).
    { name: 'contentVersion', type: 'number', defaultValue: 0, admin: { hidden: true } },
  ],
}
