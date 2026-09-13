import { createHash } from 'node:crypto'

/**
 * The admin panel and the public site must read the same database. Both import this value,
 * so a missing DATABASE_URL can no longer leave the admin writing to the local default while
 * the frontend silently renders bundled content.
 */
export const databaseURL = process.env.DATABASE_URL || 'postgresql://postgres:postgres@localhost:5432/dioxoid'

/** Shared secret for the internal "revalidate everything" endpoint, derived so no extra env var is needed. */
export const revalidateToken = () => createHash('sha256').update(`revalidate:${process.env.PAYLOAD_SECRET || 'development-only-secret-change-before-deploying'}`).digest('hex')
