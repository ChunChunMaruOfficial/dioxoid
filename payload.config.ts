import { postgresAdapter } from '@payloadcms/db-postgres'
import { lexicalEditor } from '@payloadcms/richtext-lexical'
import { en } from '@payloadcms/translations/languages/en'
import { ru } from '@payloadcms/translations/languages/ru'
import { vercelBlobStorage } from '@payloadcms/storage-vercel-blob'
import path from 'node:path'
import { buildConfig } from 'payload'
import sharp from 'sharp'

import { Articles, Authors, Cases, Categories, ContactRequests, LegalPages, Media, MediaFiles, Redirects, Services, Users } from './collections'
import { HomePage, SiteSettings } from './globals'
import { databaseURL } from './lib/env'

/**
 * When the database is down, the Postgres adapter rejects its internal `initializing` promise, which
 * nothing awaits — Node then logs `unhandledRejection: undefined` on every attempt. The connection
 * error itself is still thrown by `getPayload`, so only that orphaned rejection is silenced here.
 */
function withQuietInit(db: ReturnType<typeof postgresAdapter>): ReturnType<typeof postgresAdapter> {
  return { ...db, init: (args) => {
    const adapter = db.init(args)
    ;(adapter as { initializing?: Promise<unknown> }).initializing?.catch(() => {})
    return adapter
  } }
}

export default buildConfig({
  serverURL: process.env.NEXT_PUBLIC_SERVER_URL || 'http://localhost:3000',
  admin: {
    user: 'users',
    meta: { titleSuffix: '— DIOXOID CMS' },
    livePreview: { collections: ['cases', 'articles'], breakpoints: [{ name: 'mobile', label: 'Mobile', width: 390, height: 844 }, { name: 'tablet', label: 'Tablet', width: 768, height: 1024 }, { name: 'desktop', label: 'Desktop', width: 1440, height: 1000 }] },
  },
  // Admin interface language: each editor picks it in their account; Russian by default.
  i18n: { supportedLanguages: { ru, en }, fallbackLanguage: 'ru' },
  // Sidebar order follows this list (groups are set on each collection / global).
  collections: [Cases, Articles, Media, LegalPages, Categories, Services, Authors, ContactRequests, Users, Redirects, MediaFiles],
  globals: [HomePage, SiteSettings],
  editor: lexicalEditor({}),
  localization: {
    locales: [{ code: 'en', label: 'English' }, { code: 'ru', label: 'Русский' }],
    defaultLocale: 'en',
    fallback: true,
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
  db: withQuietInit(postgresAdapter({ pool: { connectionString: databaseURL, connectionTimeoutMillis: 10_000 } })),
  sharp,
  typescript: { outputFile: path.resolve(process.cwd(), 'payload-types.ts') },
  plugins: process.env.BLOB_READ_WRITE_TOKEN ? [vercelBlobStorage({ enabled: true, collections: { media: true }, token: process.env.BLOB_READ_WRITE_TOKEN })] : [],
})
