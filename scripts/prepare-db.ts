/**
 * Runs before `next start` (see the `start` script) so a deploy never serves an outdated schema.
 *
 * Payload only syncs the database schema in development. In production this script applies the
 * same schema diff itself — but refuses anything that would drop data (renamed/removed fields),
 * which must then be handled deliberately. It then loads the bundled content once per database
 * (tracked by Site settings → contentVersion): a fresh database gets a complete site, an existing
 * one gets whatever it is missing, and nothing an editor later deletes is ever brought back.
 *
 * Never blocks the server: on any failure it logs and exits 0, and the site falls back to
 * bundled content until the database is fixed.
 *
 * Env: SCHEMA_SYNC=false to skip · SCHEMA_SYNC_ALLOW_DATA_LOSS=true to apply destructive changes ·
 *      SEED_CONTENT=false to skip loading the bundled content.
 */
import { createConnection } from 'node:net'
import { getPayload, type Payload } from 'payload'

import { databaseURL } from '../lib/env'

type PushResult = { apply: () => Promise<void>; hasDataLoss: boolean; warnings: string[]; statementsToExecute?: string[] }
type DrizzleAdapter = {
  schema: unknown
  drizzle: unknown
  schemaName?: string
  tablesFilter?: string[]
  requireDrizzleKit: () => { pushSchema: (schema: unknown, drizzle: unknown, schemas?: string[], tablesFilter?: string[], extensionsFilter?: string[]) => Promise<PushResult> }
}

async function syncSchema(payload: Payload) {
  const db = payload.db as unknown as DrizzleAdapter
  const { pushSchema } = db.requireDrizzleKit()
  const { apply, hasDataLoss, warnings, statementsToExecute = [] } = await pushSchema(db.schema, db.drizzle, db.schemaName ? [db.schemaName] : undefined, db.tablesFilter)
  // drizzle-kit re-emits column DEFAULTs on every diff; they change nothing, so don't report them.
  const changes = statementsToExecute.filter((statement) => !/^ALTER TABLE "[^"]+" ALTER COLUMN "[^"]+" SET DEFAULT [^;]+;$/.test(statement))
  if (!changes.length && !warnings.length) {
    await apply()
    return payload.logger.info('[prepare-db] Schema is up to date.')
  }
  if (hasDataLoss && process.env.SCHEMA_SYNC_ALLOW_DATA_LOSS !== 'true') {
    payload.logger.error(`[prepare-db] Schema NOT updated — the change would lose data:\n${warnings.join('\n')}\nMigrate the data first, or redeploy with SCHEMA_SYNC_ALLOW_DATA_LOSS=true to accept the loss.`)
    return
  }
  if (warnings.length) payload.logger.warn(`[prepare-db] Applying schema with warnings:\n${warnings.join('\n')}`)
  await apply()
  payload.logger.info(`[prepare-db] Schema updated (${changes.length} changes).`)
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

async function main() {
  if (process.env.SCHEMA_SYNC === 'false') return
  if (!(await databaseReachable())) {
    // Normal while building on hosts whose database lives on a private network; `npm start` runs this again.
    console.warn('[prepare-db] Database not reachable — schema sync skipped for now.')
    return
  }
  // Stop Payload from attempting its own (interactive, dev-only) push while we connect.
  process.env.PAYLOAD_MIGRATING = 'true'
  const { default: config } = await import('../payload.config')
  const payload = await getPayload({ config })
  try {
    await syncSchema(payload)
    const { CONTENT_VERSION, seedContent } = await import('./seed-content')
    const settings = (await payload.findGlobal({ slug: 'site-settings', depth: 0 })) as { contentVersion?: number | null }
    if (process.env.SEED_CONTENT !== 'false' && (settings.contentVersion || 0) < CONTENT_VERSION) {
      payload.logger.info(`[prepare-db] Loading bundled content v${CONTENT_VERSION} (fills only what is missing).`)
      await seedContent(payload)
      await payload.updateGlobal({ slug: 'site-settings', data: { contentVersion: CONTENT_VERSION } as never, context: { disableRevalidate: true } })
    }
  } finally {
    await payload.destroy()
  }
}

// Top-level await: `payload run` exits as soon as this module finishes evaluating.
try {
  await main()
} catch (error) {
  console.error('[prepare-db] Skipped — the site will serve bundled content until the database is reachable.', error instanceof Error ? error.message : error)
}
process.exit(0)
