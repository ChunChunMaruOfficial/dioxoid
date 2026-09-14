import type { Metadata } from 'next'

import { ClosingFooter } from '@/components/Footer'
import { JournalSearch } from '@/components/SearchFilter'
import { isLocale } from '@/content/site'
import { alternates, requireLocale } from '@/lib/routing'
import { getJournalIndex } from '@/lib/cms'
import { getUI } from '@/content/ui'

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> { const { lang } = await params; if (!isLocale(lang)) return {}; return { alternates: alternates(lang, '/journal'), ...(lang === 'ru' ? { title: 'Журнал', description: 'Практические материалы о продуктовой стратегии, дизайне и разработке.' } : { title: 'Journal', description: 'Practical writing about product strategy, design and engineering.' }) } }

export default async function JournalPage({ params }: { params: Promise<{ lang: string }> }) {
  const { lang: param } = await params
  const lang = await requireLocale(param, `/${param}/journal`)
  const t = getUI(lang)
  const { items, categories } = await getJournalIndex(lang)
  return <main><section className="pageIntro journalIntro shell"><h1>{t.journal.titleA}{t.journal.titleB}</h1><span>{t.journal.intro}</span></section>
    <JournalSearch items={items} categories={categories} locale={lang} />
    <ClosingFooter locale={lang} />
  </main>
}
