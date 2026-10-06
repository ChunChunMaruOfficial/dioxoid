import type { MetadataRoute } from 'next'

import { legalSlugs } from '@/content/legal'
import { locales, type Locale } from '@/content/site'
import { getPublishedSlugs } from '@/lib/cms'

// Regenerated whenever CMS content changes (see collections/shared.ts).
export const revalidate = 3600

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const origin = (process.env.NEXT_PUBLIC_SERVER_URL || 'https://dioxoid.com').replace(/\/+$/, '')
  const { cases, articles } = await getPublishedSlugs()
  const languages = (path: string, available: readonly Locale[]) => Object.fromEntries(available.map((lang) => [lang, `${origin}/${lang}${path}`]))
  const all = (path: string, priority: number, lastModified?: string, available: readonly Locale[] = locales) => available.map((lang) => ({ url: `${origin}/${lang}${path}`, priority, alternates: { languages: languages(path, available) }, ...(lastModified ? { lastModified: new Date(lastModified) } : {}) }))
  return [
    ...all('', 1),
    ...['/work', '/journal', '/contact'].flatMap((path) => all(path, 0.8)),
    ...legalSlugs.flatMap((slug) => all(`/${slug}`, 0.3)),
    ...cases.flatMap((item) => all(`/work/${item.slug}`, 0.7, item.updatedAt)),
    ...articles.flatMap((item) => all(`/journal/${item.slug}`, 0.7, item.updatedAt, item.locales)),
  ]
}
