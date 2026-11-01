import { legalSlugs } from '@/content/legal'
import { locales, type Locale } from '@/content/site'
import { getUI } from '@/content/ui'
import { getArticles, getCases, getSiteSettings } from '@/lib/cms'

// Regenerated whenever CMS content changes (see collections/shared.ts).
export const revalidate = 3600

const origin = () => (process.env.NEXT_PUBLIC_SERVER_URL || 'https://dioxoid.com').replace(/\/+$/, '')

const summary: Record<Locale, { heading: string; about: string; services: string[]; sections: { cases: string; journal: string; contact: string; legal: string } }> = {
  en: {
    heading: 'About (English)',
    about: 'DIOXOID is a digital product studio in Minsk, Belarus. We design, build and support digital products end to end: MVPs for startups, internal systems and automation for companies, and websites — product strategy, UX/UI design, development and launch in one team. Languages: English and Russian.',
    services: ['MVP design and development for startups', 'Internal systems, CRM and automation for businesses', 'Corporate websites and platforms', 'Product discovery, proof of concept and UX research'],
    sections: { cases: 'Case studies', journal: 'Journal', contact: 'Contact', legal: 'Policies' },
  },
  ru: {
    heading: 'О студии (русский)',
    about: 'DIOXOID — продуктовая студия в Минске (Беларусь). Проектируем, разрабатываем и поддерживаем цифровые продукты под ключ: MVP для стартапов, внутренние системы и автоматизацию для компаний, сайты — продуктовая стратегия, UX/UI-дизайн, разработка и запуск в одной команде. Языки: русский и английский.',
    services: ['Проектирование и разработка MVP для стартапов', 'Внутренние системы, CRM и автоматизация процессов', 'Корпоративные сайты и платформы', 'Discovery-фаза, proof of concept и UX-исследования'],
    sections: { cases: 'Кейсы', journal: 'Журнал', contact: 'Контакты', legal: 'Документы' },
  },
}

/** One line for a link: whitespace collapsed, cut at a word boundary. */
function line(value: string | undefined, max = 220): string {
  const text = (value || '').replace(/\s+/g, ' ').trim()
  return text.length > max ? `${text.slice(0, max - 1).replace(/[\s,;:]+\S*$/, '')}…` : text
}

/**
 * llms.txt (https://llmstxt.org): a plain-text map of the site for AI assistants and crawlers that read it —
 * what the studio does, the cases and the articles, each with its address and a one-line summary.
 */
export async function GET() {
  const base = origin()
  const parts: string[] = []
  for (const locale of locales) {
    const [site, cases, articles] = await Promise.all([getSiteSettings(locale), getCases(locale), getArticles(locale)])
    const t = summary[locale]
    const ui = getUI(locale)
    if (locale === locales[0]) parts.push(`# ${site.siteName}`, '', `> ${site.defaultSeoDescription || t.about}`, '')
    parts.push(`## ${t.heading}`, '', t.about, '', ...t.services.map((item) => `- ${item}`), '')
    parts.push(`## ${t.sections.cases} (${locale})`, '', ...cases.map((item) => `- [${item.client}: ${item.title}](${base}/${locale}/work/${item.slug}): ${line(item.overview || item.metricDetail)}`), '')
    if (articles.length) parts.push(`## ${t.sections.journal} (${locale})`, '', ...articles.map((item) => `- [${item.title}](${base}/${locale}/journal/${item.slug}): ${line(item.excerpt)}`), '')
    parts.push(`## ${t.sections.contact} (${locale})`, '', `- [${ui.nav.contact}](${base}/${locale}/contact): hello@dioxoid.com`, `- [${ui.nav.work}](${base}/${locale}/work)`, `- [${ui.nav.journal}](${base}/${locale}/journal)`, '')
    parts.push(`## ${t.sections.legal} (${locale})`, '', ...legalSlugs.map((slug) => `- ${base}/${locale}/${slug}`), '')
  }
  return new Response(parts.join('\n'), { headers: { 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'public, s-maxage=3600, stale-while-revalidate=86400' } })
}
