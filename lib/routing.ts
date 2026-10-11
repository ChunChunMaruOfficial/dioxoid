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

/** Page metadata from CMS SEO overrides, falling back to the document's own title/summary/image. */
export function seoMetadata(locale: Locale, path: string, seo: SeoData | undefined, fallback: { title: string; description?: string; image?: string; type?: 'website' | 'article'; locales?: readonly Locale[] }): Metadata {
  const title = seo?.title || fallback.title
  const description = seo?.description || fallback.description
  const image = seo?.image || fallback.image
  return {
    title,
    description,
    ...(seo?.keywords ? { keywords: seo.keywords } : {}),
    alternates: alternates(locale, path, fallback.locales),
    openGraph: { title, description, type: fallback.type || 'website', ...(image ? { images: [{ url: image }] } : {}) },
    ...(seo?.noIndex ? { robots: { index: false, follow: true } } : {}),
  }
}
