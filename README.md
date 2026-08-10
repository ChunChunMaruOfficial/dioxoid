# DIOXOID website

Production-oriented implementation of the DIOXOID Figma website using Next.js 16, React 19, Payload CMS 3 and PostgreSQL.

## Local setup

1. Install dependencies with `npm install`.
2. Copy `.env.example` to `.env.local` and provide PostgreSQL plus unique Payload/preview secrets.
3. Create the database, then run `npm run seed` to load the four case studies, four complete articles, media and site globals.
4. Start the site with `npm run dev` and open `http://localhost:3000/en`.
5. Open `/admin` and create the first administrator. Payload only exposes that bootstrap form while no user exists.

## Content operations

- Cases and articles support drafts, autosave, scheduled publishing and authenticated preview.
- Navigation, footer, availability and default site settings are editable as Payload globals.
- Contact requests are persisted in the `Contact Requests` collection. SMTP is optional: when configured it also sends a notification; database persistence remains the source of truth.
- Editors can supply localized fields for English, Russian, German, Spanish and Polish. English is the configured fallback until a translation is entered.
- Local uploads use `public/media`; set `BLOB_READ_WRITE_TOKEN` in production for Vercel Blob-backed media.

## Quality checks

Run `npm run typecheck`, `npm run lint` and `npm run build` before deployment. Set `NEXT_PUBLIC_SERVER_URL` to the canonical HTTPS origin in every production environment.
