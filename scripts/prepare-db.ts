/**
 * Runs before `next start` (see the `start` script) so a deploy never serves an outdated schema.
 *
 * Payload only syncs the database schema in development. In production this script does it itself,
 * non-interactively, in an order that never loses content:
 *   1. apply the additive part of the schema diff (new tables and columns);
 *   2. carry data over from fields this codebase dropped (scripts/migrate-legacy.ts);
 *   3. load the bundled content once per database (tracked by Site settings → contentVersion): a fresh
 *      database gets a complete site, an existing one only the one-off `applyContentUpdates`;
 *   4. only then drop what is obsolete — tables and columns listed in migrate-legacy.ts. Any other
 *      destructive statement is held back and logged (SCHEMA_SYNC_ALLOW_DATA_LOSS=true applies it).
 *
 * Never blocks the server: on any failure it logs and exits 0, and the site falls back to
 * bundled content until the database is fixed.
 *
 * Env: SCHEMA_SYNC=false to skip · SCHEMA_SYNC_ALLOW_DATA_LOSS=true to apply every destructive change ·
 *      SEED_CONTENT=false to skip loading the bundled content.
 */
import { createConnection } from 'node:net'
import { getPayload, type Payload } from 'payload'

import { databaseURL } from '../lib/env'
import { isObsolete, migrateLegacyData, type SqlRunner } from './migrate-legacy'

type PushResult = { statementsToExecute?: string[] }
type DrizzleAdapter = {
  schema: unknown
  drizzle: { execute: (query: unknown) => Promise<{ rows?: Record<string, unknown>[] }> }
  schemaName?: string
  tablesFilter?: string[]
  requireDrizzleKit: () => { pushSchema: (schema: unknown, drizzle: unknown, schemas?: string[], tablesFilter?: string[], extensionsFilter?: string[]) => Promise<PushResult> }
}

// Plain console, not payload.logger: pino writes asynchronously and loses lines on process.exit.
const log = (message: string) => console.log(`[prepare-db] ${message}`)
const warn = (message: string) => console.warn(`[prepare-db] ${message}`)

const DESTRUCTIVE = /^\s*(drop table|truncate|delete from)\b|\bdrop column\b/i
// `ALTER TABLE "t" ADD COLUMN "c" varchar NOT NULL;` — a required field added to a table that exists already.
const ADD_REQUIRED = /^(\s*ALTER TABLE "[^"]+" ADD COLUMN "[^"]+" .*?) NOT NULL(.*)$/i
// drizzle-kit re-emits column DEFAULTs on every diff; they change nothing, so don't report them.
const NO_OP = /^ALTER TABLE "[^"]+" ALTER COLUMN "[^"]+" SET DEFAULT [^;]+;$/

async function sqlRunner(payload: Payload): Promise<SqlRunner> {
  const db = payload.db as unknown as DrizzleAdapter
  const { sql } = await import('@payloadcms/db-postgres/drizzle')
  return async (query) => (await db.drizzle.execute(sql.raw(query))).rows ?? []
}

/** The database's own reason: drizzle wraps it ("Failed query: …") and keeps it in `cause`. */
const reason = (error: unknown) => {
  const cause = (error as { cause?: unknown }).cause
  return (cause instanceof Error ? cause : error instanceof Error ? error : new Error(String(error))).message.split('\n')[0]
}

async function run(runSql: SqlRunner, statements: string[]) {
  const failed: Array<{ statement: string; error: string }> = []
  const relaxed: string[] = []
  let applied = 0
  for (const statement of statements) {
    try {
      await runSql(statement)
      if (!NO_OP.test(statement)) applied += 1
    } catch (error) {
      // A required column cannot be added NOT NULL to a table that already has rows (drizzle-kit would
      // truncate the table first; that statement is held back). Add it nullable: the data steps that follow
      // fill it, and the final schema pass sets NOT NULL once no row is empty.
      const required = statement.match(ADD_REQUIRED)
      if (required) {
        try {
          await runSql(`${required[1]}${required[2]}`)
          applied += 1
          relaxed.push(statement)
          continue
        } catch { /* reported with the original statement below */ }
      }
      failed.push({ statement, error: reason(error) })
    }
  }
  return { applied, failed, relaxed }
}

/** Applies the additive part of the schema diff; returns the destructive statements for later. */
async function syncSchema(payload: Payload, runSql: SqlRunner) {
  const db = payload.db as unknown as DrizzleAdapter
  const { pushSchema } = db.requireDrizzleKit()

  // When a table has both new and missing columns, drizzle-kit asks interactively whether it is a rename.
  // A host has no terminal, so the prompt would hang forever. Always answer with the first choice — "create" —
  // which never moves or destroys data; the old column stays until migrate-legacy has copied it.
  const answerPrompts = setInterval(() => process.stdin.emit('keypress', '\r', { name: 'return' }), 25)
  let statements: string[]
  try {
    statements = (await pushSchema(db.schema, db.drizzle, db.schemaName ? [db.schemaName] : undefined, db.tablesFilter)).statementsToExecute ?? []
  } finally {
    clearInterval(answerPrompts)
  }

  const destructive = statements.filter((statement) => DESTRUCTIVE.test(statement))
  const { applied, failed, relaxed } = await run(runSql, statements.filter((statement) => !DESTRUCTIVE.test(statement)))
  log(applied ? `Schema updated (${applied} changes).` : 'Schema is up to date.')
  // Said right away: a later step may throw before main() gets to its own report.
  if (relaxed.length) warn(`Required columns added without NOT NULL until their rows are filled:\n  ${relaxed.join('\n  ')}`)
  report(failed)
  return { destructive, failed, relaxed }
}

/** Drops obsolete tables/columns — their data has been carried over by now. */
async function dropObsolete(runSql: SqlRunner, destructive: string[]) {
  const allowLoss = process.env.SCHEMA_SYNC_ALLOW_DATA_LOSS === 'true'
  const drop = destructive.filter((statement) => allowLoss || isObsolete(statement))
  const held = destructive.filter((statement) => !drop.includes(statement))
  const { applied, failed } = await run(runSql, drop)
  if (applied) log(`Removed ${applied} obsolete tables/columns.`)
  if (held.length) warn(`Not applied — would delete data (redeploy with SCHEMA_SYNC_ALLOW_DATA_LOSS=true once it is no longer needed):\n  ${held.join('\n  ')}`)
  return failed
}

const report = (failed: Array<{ statement: string; error: string }>) => {
  if (failed.length) warn(`Failed statements:\n  ${failed.map(({ statement, error }) => `${statement}\n    → ${error}`).join('\n  ')}`)
}

function databaseReachable(): Promise<boolean> {
  return new Promise((resolve) => {
    try {
      const { hostname, port } = new URL(databaseURL)
      const socket = createConnection({ host: hostname, port: Number(port) || 5432, timeout: 5000 })
      const done = (ok: boolean) => { socket.destroy(); resolve(ok) }
      socket.once('connect', () => done(true)).once('timeout', () => done(false)).once('error', () => done(false))
    } catch { resolve(false) }
  })
}

async function loadContent(payload: Payload) {
  if (process.env.SEED_CONTENT === 'false') return
  const { CONTENT_VERSION, applyContentUpdates, seedContent } = await import('./seed-content')
  const settings = (await payload.findGlobal({ slug: 'site-settings', depth: 0 })) as { contentVersion?: number | null }
  const loaded = settings.contentVersion || 0
  if (loaded >= CONTENT_VERSION) return
  // Seed only a database that never got the bundle — re-seeding would resurrect documents editors deleted.
  if (!loaded) {
    log(`Loading bundled content v${CONTENT_VERSION} (fills only what is missing).`)
    await seedContent(payload)
  }
  await applyContentUpdates(payload, loaded)
  if (loaded) log(`Applied content updates v${loaded + 1}–v${CONTENT_VERSION}.`)
  await payload.updateGlobal({ slug: 'site-settings', data: { contentVersion: CONTENT_VERSION } as never, context: { disableRevalidate: true } })
}

/** Uploaded files live in the database too (collections/mediaStore.ts); copies any that are not there yet. */
async function keepMediaFiles(payload: Payload) {
  const { backfillStoredFiles } = await import('../collections/mediaStore')
  const { stored, lost } = await backfillStoredFiles(payload)
  if (stored.length) log(`Media files copied into the database: ${stored.join(', ')}.`)
  if (lost.length) warn(`Media files missing everywhere — upload them again in the admin: ${lost.join(', ')}.`)
}

async function main() {
  if (process.env.SCHEMA_SYNC === 'false') return warn('SCHEMA_SYNC=false — database left untouched.')
  if (!(await databaseReachable())) {
    // Normal while building on hosts whose database lives on a private network; `npm start` runs this again.
    return warn('Database not reachable — schema sync skipped for now.')
  }
  // Stop Payload from attempting its own (interactive, dev-only) push while we connect.
  process.env.PAYLOAD_MIGRATING = 'true'
  const { default: config } = await import('../payload.config')
  const payload = await getPayload({ config })
  try {
    const runSql = await sqlRunner(payload)
    const { destructive, failed, relaxed } = await syncSchema(payload, runSql)
    const migrated = await migrateLegacyData(payload, runSql)
    if (migrated.length) log(`Carried over: ${migrated.join(', ')}.`)
    await keepMediaFiles(payload)
    await loadContent(payload)
    // Reached only when the steps above succeeded, so nothing is dropped before it has been copied.
    const failedDrops = await dropObsolete(runSql, destructive)
    // Some changes wait on a drop (e.g. an enum still used by an obsolete table) or on data (NOT NULL on a
    // column the content steps have just filled): one more pass settles them.
    report(failedDrops)
    if (failed.length || relaxed.length || failedDrops.length) await syncSchema(payload, runSql)
  } finally {
    await payload.destroy()
  }
}

// Top-level await: `payload run` exits as soon as this module finishes evaluating.
try {
  await main()
} catch (error) {
  console.error('[prepare-db] Stopped — nothing was dropped; the site keeps working and this runs again on the next start.', error instanceof Error ? error.message : error, `\n  → ${reason(error)}`)
}
process.exit(0)
