# DIOXOID website

Next.js 16, React 19, Payload CMS 3 and PostgreSQL.

## Local setup

1. `npm install`
2. Copy `.env.example` to `.env.local` and set `DATABASE_URL` plus a unique `PAYLOAD_SECRET`.
3. `npm run seed` — loads the case studies, articles, legal pages, media and site globals in English and Russian.
4. `npm run dev`, then open `http://localhost:3000/en`.
5. Open `/admin` and create the first user — it automatically becomes an admin.

## How the admin and the site connect

- Every page reads from Payload through `lib/cms.ts`. When the database is reachable, only CMS data is rendered;
  the bundled content in `content/` is served solely when the database is down (so builds and the site survive an outage).
- Every save, publish, unpublish or delete revalidates the whole site on demand (`collections/shared.ts`), so edits are
  live on the next request. Draft autosaves never reach visitors.
- Editable in the admin: case studies (drag to reorder the Work index, *Featured* for the home page), articles, legal pages,
  media, categories (drag to reorder filters), services, authors, redirects, and the globals *Home page*, *Navigation*,
  *Footer & contacts* (also the mobile menu and contact page) and *Site settings*.
- Preview / Live Preview use the editor's admin session — no secret in URLs. A bar with *Exit preview* appears on the site.
- Redirects: `/work/old` matches every language and keeps the visitor's language; `/en/work/old` matches only English.
- Roles: the first user is an admin; new users default to *editor*; only admins can change roles.

## Seeding and content migration

`npm run seed` is idempotent: it creates what is missing and only fills empty fields, never overwriting editors' changes.
`npm run seed -- --force` resets the seeded fields to the bundled content.

## Deployment

`npm run build` and `npm start` both run `scripts/prepare-db.ts` first (`npm run db:prepare` runs it alone). It:

- **syncs the database schema** — Payload only does this in development. Additive changes are applied first, then
  `scripts/migrate-legacy.ts` carries content over from removed fields, and only then are the tables/columns it lists
  dropped. Any other destructive change is held back and logged (`SCHEMA_SYNC_ALLOW_DATA_LOSS=true` to accept it);
- **loads the bundled content once per database** (a fresh database gets the full site; an existing one gets only what
  it lacks; nothing an editor deletes later comes back);
- never blocks the deploy: if the database is unreachable (e.g. a private network during a container build) it skips,
  and the site serves bundled content until the database is back.

On long-running servers the page cache is refreshed right after start (`instrumentation.ts`), so pages prerendered
without database access during the build never outlive the deploy.

Required environment: `DATABASE_URL`, `PAYLOAD_SECRET`, `NEXT_PUBLIC_SERVER_URL` (canonical HTTPS origin — also needed at
build time). Uploads need persistent storage: on Railway/Docker mount a volume and set `MEDIA_DIR` to it; on Vercel set
`BLOB_READ_WRITE_TOKEN`. Scheduled publishing runs by itself on long-running servers; on serverless hosts see `CRON_SECRET`.

## Quality checks

`npm run typecheck`, `npm run lint` and `npm run build`.
