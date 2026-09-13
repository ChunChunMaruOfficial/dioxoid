import { revalidatePath } from 'next/cache'
import { slugField, type Access, type CollectionAfterChangeHook, type CollectionAfterDeleteHook, type Field, type FieldAccess, type GlobalAfterChangeHook, type PayloadRequest } from 'payload'

type Role = 'admin' | 'editor' | 'author'

function roleOf(user: unknown): Role | undefined {
  return user && typeof user === 'object' && 'role' in user ? (user.role as Role) : undefined
}

export const authenticated: Access = ({ req: { user } }) => Boolean(user)
export const anyone: Access = () => true
export const hasRole = (roles: Role[]): Access => ({ req: { user } }) => roles.includes(roleOf(user) as Role)
export const adminOnly = hasRole(['admin'])
export const editorial = hasRole(['admin', 'editor'])
export const adminFieldOnly: FieldAccess = ({ req: { user } }) => roleOf(user) === 'admin'
export const publishedOrAuthenticated: Access = ({ req: { user } }) => (user ? true : { _status: { equals: 'published' } })

const cyrillic: Record<string, string> = { а: 'a', б: 'b', в: 'v', г: 'g', д: 'd', е: 'e', ё: 'e', ж: 'zh', з: 'z', и: 'i', й: 'y', к: 'k', л: 'l', м: 'm', н: 'n', о: 'o', п: 'p', р: 'r', с: 's', т: 't', у: 'u', ф: 'f', х: 'h', ц: 'ts', ч: 'ch', ш: 'sh', щ: 'sch', ъ: '', ы: 'y', ь: '', э: 'e', ю: 'yu', я: 'ya' }

/** URL-safe slug; transliterates Cyrillic so Russian titles produce readable slugs. */
export function slugify(value: unknown): string {
  if (typeof value !== 'string') return ''
  return value.toLowerCase().split('').map((char) => cyrillic[char] ?? char).join('')
    .normalize('NFKD').replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 96)
}

/** Payload's slug field (sidebar, lockable, auto-generated from `useAsSlug`) with our slugify. */
export const slug = (useAsSlug = 'title'): Field => slugField({ useAsSlug, slugify: ({ valueToSlugify }) => slugify(valueToSlugify) || undefined })

export const seoFields: Field = {
  name: 'seo', type: 'group', label: 'SEO', admin: { description: 'Overrides for search engines and social previews. Empty fields fall back to the title, summary and cover image.' },
  fields: [
    { name: 'title', type: 'text', localized: true, maxLength: 65 },
    { name: 'description', type: 'textarea', localized: true, maxLength: 165 },
    { name: 'image', type: 'upload', relationTo: 'media' },
    { name: 'noIndex', type: 'checkbox', defaultValue: false, label: 'Hide from search engines' },
  ],
}

/**
 * Every page on the site reads from the CMS, and most documents (media, categories,
 * services, globals) appear on several pages at once. Invalidating the whole frontend
 * is cheap for a site this size and guarantees an edit is never served stale.
 */
export function revalidateSite(req: PayloadRequest, reason: string) {
  if (req.context?.disableRevalidate) return
  try {
    revalidatePath('/', 'layout')
    req.payload.logger.info(`Revalidated site: ${reason}`)
  } catch {
    // Outside a Next.js request (seed script, CLI) there is no cache to invalidate.
  }
}

const isAutosave = (req: PayloadRequest) => req.query?.autosave === 'true' || req.query?.autosave === true

export const revalidateAfterChange: CollectionAfterChangeHook = ({ collection, doc, previousDoc, req }) => {
  const hasDrafts = Boolean(collection.versions?.drafts)
  if (!hasDrafts) {
    revalidateSite(req, `${collection.slug} changed`)
    return doc
  }
  // Draft autosaves never change what visitors see.
  if (isAutosave(req)) return doc
  if (doc?._status === 'published' || previousDoc?._status === 'published') revalidateSite(req, `${collection.slug}/${doc?.slug ?? doc?.id} ${doc?._status}`)
  return doc
}

export const revalidateAfterDelete: CollectionAfterDeleteHook = ({ collection, doc, req }) => {
  revalidateSite(req, `${collection.slug}/${doc?.slug ?? doc?.id} deleted`)
  return doc
}

export const revalidateGlobal: GlobalAfterChangeHook = ({ doc, global, req }) => {
  revalidateSite(req, `${global.slug} changed`)
  return doc
}

export const revalidateHooks = { afterChange: [revalidateAfterChange], afterDelete: [revalidateAfterDelete] }
