import 'server-only'

import type { Metadata } from 'next'
import { notFound, permanentRedirect, redirect } from 'next/navigation'

import { isLocale, locales, type Locale, type SeoData } from '@/content/site'
import { findRedirect } from '@/lib/cms'

/** Follows an editor-defined redirect for `path`, or renders the 404 page. */
export async function redirectOrNotFound(path: string): Promise<never> {
  const match = await findRedirect(path)
  if (match) {
    if (match.permanent) permanentRedirect(match.to)
    redirect(match.to)
  }
  notFound()
}

/** Narrows the `[lang]` segment; unknown prefixes still get a chance to match a redirect. */
export async function requireLocale(lang: string, path: string): Promise<Locale> {
  if (isLocale(lang)) return lang
  return redirectOrNotFound(path)
}

/** Canonical + hreflang links for a path such as `/work/nexus`, in the languages it exists in (all by default), English as x-default. */
export function alternates(locale: Locale, path = '', available: readonly Locale[] = locales): Metadata['alternates'] {
  const languages = Object.fromEntries(available.map((code) => [code, `/${code}${path}`]))
  return { canonical: `/${locale}${path}`, languages: { ...languages, 'x-default': languages.en || languages[available[0]] } }
}

const SITE = 'DIOXOID'
/** Shared card for pages without a picture of their own (1200×630, public/og.png and og-ru.png). */
export const defaultImage = (locale: Locale) => ({ url: locale === 'ru' ? '/og-ru.png' : '/og.png', width: 1200, height: 630, alt: SITE })
const ogLocale: Record<Locale, string> = { en: 'en_US', ru: 'ru_RU' }

/** Search snippets show about 160 characters: longer text is cut at a word boundary instead of mid-word by the engine. */
export function snippet(value: string | undefined, max = 160): string | undefined {
  const text = value?.replace(/\s+/g, ' ').trim()
  if (!text || text.length <= max) return text || undefined
  return `${text.slice(0, max - 1).replace(/[\s,;:—–-]+\S*$/, '')}…`
}

type PageMeta = {
  title: string
  description?: string
  image?: string
  imageAlt?: string
  type?: 'website' | 'article' | 'profile'
  locales?: readonly Locale[]
  /** Use the title as is, without “ — DIOXOID” (the home page). */
  absolute?: boolean
  /** Articles: ISO dates and author names for article:* tags. */
  publishedTime?: string
  modifiedTime?: string
  authors?: string[]
  noIndex?: boolean
  keywords?: string
  /** The description was written by an editor for this page: keep it whole. */
  exactDescription?: boolean
}

/**
 * Title, description, canonical + hreflang, Open Graph and the social card for one page.
 * Open Graph is spelled out in full on every page: Next replaces a layout's `openGraph` object instead of merging it,
 * so a page that sets only its image would otherwise lose the site name, locale and address.
 */
export function pageMetadata(locale: Locale, path: string, page: PageMeta): Metadata {
  // Titles past ~70 characters get cut in results; long ones drop the brand suffix rather than the meaning.
  const absolute = page.absolute || `${page.title} — ${SITE}`.length > 70
  const description = page.exactDescription ? page.description?.trim() || undefined : snippet(page.description)
  const images = [page.image ? { url: page.image, ...(page.imageAlt ? { alt: page.imageAlt } : {}) } : defaultImage(locale)]
  const article = page.type === 'article' ? { publishedTime: page.publishedTime, modifiedTime: page.modifiedTime || page.publishedTime, authors: page.authors } : {}
  return {
    title: absolute ? { absolute: page.title } : page.title,
    ...(description ? { description } : {}),
    ...(page.keywords ? { keywords: page.keywords } : {}),
    alternates: alternates(locale, path, page.locales),
    openGraph: { title: page.title, ...(description ? { description } : {}), url: `/${locale}${path}`, siteName: SITE, locale: ogLocale[locale], type: page.type || 'website', images, ...article },
    twitter: { card: 'summary_large_image', title: page.title, ...(description ? { description } : {}), images },
    ...(page.noIndex ? { robots: { index: false, follow: true } } : {}),
  }
}

/** Page metadata from CMS SEO overrides, falling back to the document's own title/summary/image. */
export function seoMetadata(locale: Locale, path: string, seo: SeoData | undefined, fallback: Omit<PageMeta, 'noIndex' | 'keywords' | 'exactDescription'>): Metadata {
  return pageMetadata(locale, path, {
    ...fallback,
    title: seo?.title || fallback.title,
    // An editor's own description is kept as written; only the automatic fallback is shortened.
    description: seo?.description || fallback.description,
    exactDescription: Boolean(seo?.description),
    image: seo?.image || fallback.image,
    keywords: seo?.keywords,
    noIndex: seo?.noIndex,
  })
}
