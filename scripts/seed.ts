/**
 *   npm run seed            create what is missing and fill empty fields — never overwrites edits
 *   npm run seed -- --force overwrite seeded fields with the bundled content
 */
import path from 'node:path'
import { getPayload } from 'payload'

import { seedContent } from './seed-content'

try { process.loadEnvFile(path.resolve(process.cwd(), '.env.local')) } catch { /* optional */ }
try { process.loadEnvFile(path.resolve(process.cwd(), '.env')) } catch { /* optional */ }

async function seed() {
  const { default: config } = await import('../payload.config')
  const payload = await getPayload({ config })
  await seedContent(payload, { force: process.argv.includes('--force') })
  await payload.destroy()
  process.exit(0)
}

seed().catch((error) => { console.error(error); process.exit(1) })
