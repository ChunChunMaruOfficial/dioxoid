import type { MetadataRoute } from 'next'
import { articles, cases, locales } from '@/content/site'

export default function sitemap(): MetadataRoute.Sitemap {
  const origin = process.env.NEXT_PUBLIC_SERVER_URL || 'https://dioxoid.com'
  const staticPaths = ['', '/work', '/journal', '/contact', '/privacy', '/terms', '/cookies']
  return [
    ...locales.flatMap((lang) => staticPaths.map((path) => ({ url: `${origin}/${lang}${path}`, lastModified: new Date('2026-08-09'), changeFrequency: path ? 'monthly' as const : 'weekly' as const, priority: path ? .7 : 1 }))),
    ...locales.flatMap((lang) => cases.map((item) => ({ url: `${origin}/${lang}/work/${item.slug}`, lastModified: new Date('2026-08-09'), changeFrequency: 'monthly' as const, priority: .8 }))),
    ...locales.flatMap((lang) => articles.map((item) => ({ url: `${origin}/${lang}/journal/${item.slug}`, lastModified: new Date(item.date), changeFrequency: 'monthly' as const, priority: .7 }))),
  ]
}
