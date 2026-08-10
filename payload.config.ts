import { postgresAdapter } from '@payloadcms/db-postgres'
import { lexicalEditor } from '@payloadcms/richtext-lexical'
import { vercelBlobStorage } from '@payloadcms/storage-vercel-blob'
import path from 'node:path'
import { buildConfig } from 'payload'
import sharp from 'sharp'

import { Articles, Authors, Cases, Categories, ContactRequests, Media, Redirects, Services, Users } from './collections'
import { Footer, Navigation, SiteSettings } from './globals'

export default buildConfig({
  serverURL: process.env.NEXT_PUBLIC_SERVER_URL || 'http://localhost:3000',
  admin: { user: 'users', meta: { titleSuffix: '— DIOXOID CMS' }, livePreview: { collections: ['cases', 'articles'], breakpoints: [{ name: 'mobile', label: 'Mobile', width: 390, height: 844 }, { name: 'tablet', label: 'Tablet', width: 768, height: 1024 }, { name: 'desktop', label: 'Desktop', width: 1440, height: 1000 }] } },
  collections: [Users, Media, Categories, Authors, Services, Cases, Articles, ContactRequests, Redirects],
  globals: [Navigation, Footer, SiteSettings],
  editor: lexicalEditor({}),
  localization: { locales: ['en', 'ru', 'de', 'es', 'pl'], defaultLocale: 'en', fallback: true },
  secret: process.env.PAYLOAD_SECRET || 'development-only-secret-change-before-deploying',
  db: postgresAdapter({ pool: { connectionString: process.env.DATABASE_URL || 'postgresql://postgres:postgres@localhost:5432/dioxoid' } }),
  sharp,
  typescript: { outputFile: path.resolve(process.cwd(), 'payload-types.ts') },
  plugins: process.env.BLOB_READ_WRITE_TOKEN ? [vercelBlobStorage({ enabled: true, collections: { media: true }, token: process.env.BLOB_READ_WRITE_TOKEN })] : [],
})
