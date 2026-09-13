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

/** Canonical + hreflang links for a locale-independent path such as `/work/nexus`. */
export function alternates(locale: Locale, path = ''): Metadata['alternates'] {
  return { canonical: `/${locale}${path}`, languages: Object.fromEntries(locales.map((code) => [code, `/${code}${path}`])) }
}

/** Page metadata from CMS SEO overrides, falling back to the document's own title/summary/image. */
export function seoMetadata(locale: Locale, path: string, seo: SeoData | undefined, fallback: { title: string; description?: string; image?: string; type?: 'website' | 'article' }): Metadata {
  const title = seo?.title || fallback.title
  const description = seo?.description || fallback.description
  const image = seo?.image || fallback.image
  return {
    title,
    description,
    alternates: alternates(locale, path),
    openGraph: { title, description, type: fallback.type || 'website', ...(image ? { images: [{ url: image }] } : {}) },
    ...(seo?.noIndex ? { robots: { index: false, follow: true } } : {}),
  }
}
