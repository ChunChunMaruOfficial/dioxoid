import { postgresAdapter } from '@payloadcms/db-postgres'
import { lexicalEditor } from '@payloadcms/richtext-lexical'
import { vercelBlobStorage } from '@payloadcms/storage-vercel-blob'
import path from 'node:path'
import { buildConfig } from 'payload'
import sharp from 'sharp'

import { Articles, Authors, Cases, Categories, ContactRequests, LegalPages, Media, Redirects, Services, Users } from './collections'
import { Footer, HomePage, Navigation, SiteSettings } from './globals'
import { databaseURL } from './lib/env'

// Locales the public site actually serves (see content/site.ts). The database schema keeps
// all five so existing columns stay untouched; editors only see the published ones.
const publishedLocales = ['en', 'ru']

export default buildConfig({
  serverURL: process.env.NEXT_PUBLIC_SERVER_URL || 'http://localhost:3000',
  admin: {
    user: 'users',
    meta: { titleSuffix: '— DIOXOID CMS' },
    livePreview: { collections: ['cases', 'articles'], breakpoints: [{ name: 'mobile', label: 'Mobile', width: 390, height: 844 }, { name: 'tablet', label: 'Tablet', width: 768, height: 1024 }, { name: 'desktop', label: 'Desktop', width: 1440, height: 1000 }] },
  },
  collections: [Cases, Articles, LegalPages, Media, Authors, Categories, Services, ContactRequests, Users, Redirects],
  globals: [HomePage, Navigation, Footer, SiteSettings],
  editor: lexicalEditor({}),
  localization: {
    locales: [{ code: 'en', label: 'English' }, { code: 'ru', label: 'Русский' }, { code: 'de', label: 'Deutsch' }, { code: 'es', label: 'Español' }, { code: 'pl', label: 'Polski' }],
    defaultLocale: 'en',
    fallback: true,
    filterAvailableLocales: ({ locales }) => locales.filter((locale) => publishedLocales.includes(locale.code)),
  },
  jobs: {
    // Runs due jobs such as scheduled publishing. Signed-in editors may trigger it; so may a cron
    // (GET /api/payload-jobs/run with `Authorization: Bearer $CRON_SECRET`) on serverless hosts.
    access: { run: ({ req }) => Boolean(req.user) || (Boolean(process.env.CRON_SECRET) && req.headers.get('authorization') === `Bearer ${process.env.CRON_SECRET}`) },
    // Long-running servers poll by themselves; serverless functions are frozen between requests.
    autoRun: process.env.VERCEL ? undefined : [{ cron: '* * * * *', queue: 'default', limit: 20 }],
  },
  secret: process.env.PAYLOAD_SECRET || 'development-only-secret-change-before-deploying',
  // Fail fast when the database is unreachable (e.g. private network during a container build).
  db: postgresAdapter({ pool: { connectionString: databaseURL, connectionTimeoutMillis: 10_000 } }),
  sharp,
  typescript: { outputFile: path.resolve(process.cwd(), 'payload-types.ts') },
  plugins: process.env.BLOB_READ_WRITE_TOKEN ? [vercelBlobStorage({ enabled: true, collections: { media: true }, token: process.env.BLOB_READ_WRITE_TOKEN })] : [],
})
