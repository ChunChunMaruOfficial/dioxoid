/**
 * Carries content over from fields the CMS no longer has (September 2026 clean-up), and lists
 * the tables/columns that may be dropped afterwards. Idempotent: every step checks that the old
 * table or column still exists and that the new field is empty, so it is a no-op on fresh
 * databases and on every deploy after the first.
 *
 *  Navigation + Footer globals → Site settings (tabs Header, Footer & contacts)
 *  Case: hero title / list title  → one `client` name (the page title wins, in the list's casing)
 *  Case: challenge paragraphs (or rich text) → `challengeText`, paragraphs separated by a blank line
 */
import type { Payload } from 'payload'

export type SqlRunner = (query: string) => Promise<Record<string, unknown>[]>
type Doc = Record<string, unknown>

/** Tables and `table.column`s whose content is carried over below or that nothing uses any more. */
const OBSOLETE: RegExp[] = [
  // Replaced by Site settings.
  /^(navigation|navigation_items|footer|footer_locales|footer_services_links|footer_social_links)$/,
  /^site_settings\.analytics_id$/, /^site_settings_locales\.default_seo_description$/,
  // Cases: one name, one challenge text, no metric / published date.
  /^(cases_challenge_paragraphs|_cases_v_version_challenge_paragraphs)$/,
  /^_?cases(_v)?_locales\.(version_)?(hero_title|listing_title|metric|challenge)$/,
  /^(cases\.published_at|_cases_v\.version_published_at)$/,
  // Fields that were never shown on the site.
  /^authors_locales$/, /^authors\.portrait_id$/, /^services\.(slug|generate_slug)$/, /^services_locales\.description$/,
  // Image sizes: next/image resizes on request.
  /^media\.sizes_/,
  // Leftovers of features no longer in the codebase (file uploads, page-view counter, contact auto-reply).
  /^(files|files_locales|page_views)$/, /\.(files_id|page_views_id)$/,
  /^site_settings\.auto_reply_enabled$/, /^site_settings_locales\.auto_reply_(subject|body)$/,
]

/** True for a DROP TABLE / DROP COLUMN statement whose target is listed in OBSOLETE. */
export function isObsolete(statement: string): boolean {
  const table = statement.match(/^\s*DROP TABLE "([^"]+)"/i)?.[1]
  const column = statement.match(/^\s*ALTER TABLE "([^"]+)" DROP COLUMN "([^"]+)"/i)
  const target = table || (column && `${column[1]}.${column[2]}`)
  return Boolean(target && OBSOLETE.some((rule) => rule.test(target)))
}

const literal = (value: unknown) => `'${String(value).replace(/'/g, "''")}'`
const str = (value: unknown) => (typeof value === 'string' ? value.trim() : '')
const isEmptyList = (value: unknown) => !Array.isArray(value) || value.length === 0
const context = { disableRevalidate: true }
const locales = ['en', 'ru'] as const

async function exists(runSql: SqlRunner, table: string, column?: string) {
  const where = `table_schema = current_schema() and table_name = ${literal(table)}${column ? ` and column_name = ${literal(column)}` : ''}`
  return (await runSql(`select 1 from information_schema.columns where ${where} limit 1`)).length > 0
}

async function siteSettings(payload: Payload, runSql: SqlRunner) {
  const [hasNav, hasFooter] = [await exists(runSql, 'navigation_items'), await exists(runSql, 'footer')]
  if (!hasNav && !hasFooter) return false
  let changed = false
  for (const locale of locales) {
    const current = (await payload.findGlobal({ slug: 'site-settings', locale, fallbackLocale: false, depth: 0 })) as unknown as Doc
    const patch: Doc = {}
    if (hasNav && isEmptyList(current.navigation)) {
      const items = await runSql(`select label, href from navigation_items where _locale = ${literal(locale)} order by _order`)
      if (items.length) patch.navigation = items.map(({ label, href }) => ({ label, href }))
    }
    if (hasFooter) {
      const [texts] = await runSql(`select description, address from footer_locales where _locale = ${literal(locale)} limit 1`)
      if (!str(current.description) && str(texts?.description)) patch.description = texts.description
      if (!str(current.address) && str(texts?.address)) patch.address = texts.address
      if (isEmptyList(current.servicesLinks)) {
        const links = await runSql(`select label, href from footer_services_links where _locale = ${literal(locale)} order by _order`)
        if (links.length) patch.servicesLinks = links.map(({ label, href }) => ({ label, href }))
      }
      if (locale === 'en') {
        const [contacts] = await runSql('select email, phone from footer limit 1')
        if (!str(current.email) && str(contacts?.email)) patch.email = contacts.email
        if (!str(current.phone) && str(contacts?.phone)) patch.phone = contacts.phone
        if (isEmptyList(current.socialLinks)) {
          const socials = await runSql('select label, url from footer_social_links order by _order')
          if (socials.length) patch.socialLinks = socials.map(({ label, url }) => ({ label, url }))
        }
      }
    }
    if (Object.keys(patch).length) {
      await payload.updateGlobal({ slug: 'site-settings', locale, data: patch as never, context })
      changed = true
    }
  }
  return changed
}

/** "VITRA HEALTH" → "Vitra Health"; mixed-case names are kept as they are. */
const titleCase = (name: string) => (name === name.toUpperCase() ? name.toLowerCase().replace(/(^|[\s-])(\p{L})/gu, (_, gap: string, letter: string) => gap + letter.toUpperCase()) : name)

function lexicalParagraphs(value: unknown): string[] {
  const root = (value as { root?: { children?: Array<{ children?: Array<{ text?: string }> }> } } | null)?.root
  return (root?.children || []).map((node) => (node.children || []).map((child) => child.text || '').join('').trim()).filter(Boolean)
}

/**
 * Written with SQL into the document and all its versions: the admin edits the latest version,
 * and going through the API would re-validate every field of every case.
 */
async function cases(runSql: SqlRunner) {
  const [hasTitles, hasParagraphs, hasRichText] = [await exists(runSql, 'cases_locales', 'hero_title'), await exists(runSql, 'cases_challenge_paragraphs'), await exists(runSql, 'cases_locales', 'challenge')]
  if (!hasTitles && !hasParagraphs && !hasRichText) return 0
  let updated = 0
  for (const { id, client } of await runSql('select id, client from cases')) {
    const caseID = Number(id)
    if (hasTitles) {
      const [titles] = await runSql(`select hero_title, listing_title from cases_locales where _parent_id = ${caseID} and _locale = 'en'`)
      const name = str(titles?.hero_title) || str(client)
      const listing = str(titles?.listing_title)
      const next = listing && listing.toLowerCase() === name.toLowerCase() ? listing : titleCase(name)
      if (next && next !== client) {
        await runSql(`update cases set client = ${literal(next)} where id = ${caseID}`)
        await runSql(`update _cases_v set version_client = ${literal(next)} where parent_id = ${caseID}`)
        updated++
      }
    }
    for (const locale of locales) {
      const [row] = await runSql(`select challenge_text${hasRichText ? ', challenge' : ''} from cases_locales where _parent_id = ${caseID} and _locale = ${literal(locale)}`)
      if (!row || str(row.challenge_text)) continue
      const paragraphs = hasParagraphs ? (await runSql(`select text from cases_challenge_paragraphs where _parent_id = ${caseID} and _locale = ${literal(locale)} order by _order`)).map(({ text }) => str(text)).filter(Boolean) : []
      const text = (paragraphs.length ? paragraphs : lexicalParagraphs(row.challenge)).join('\n\n')
      if (!text) continue
      await runSql(`update cases_locales set challenge_text = ${literal(text)} where _parent_id = ${caseID} and _locale = ${literal(locale)}`)
      await runSql(`update _cases_v_locales set version_challenge_text = ${literal(text)} where _locale = ${literal(locale)} and version_challenge_text is null and _parent_id in (select id from _cases_v where parent_id = ${caseID})`)
      updated++
    }
  }
  return updated
}

/** Returns what was carried over, for the log. Throws on failure, so nothing gets dropped. */
export async function migrateLegacyData(payload: Payload, runSql: SqlRunner): Promise<string[]> {
  const done: string[] = []
  if (await siteSettings(payload, runSql)) done.push('navigation and footer → Site settings')
  const updatedCases = await cases(runSql)
  if (updatedCases) done.push(`${updatedCases} case names / challenge texts`)
  return done
}
