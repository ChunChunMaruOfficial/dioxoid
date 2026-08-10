import type { Metadata } from 'next'
import { notFound } from 'next/navigation'

import { ClosingFooter } from '@/components/Footer'
import { JournalSearch } from '@/components/SearchFilter'
import { isLocale } from '@/content/site'
import { getJournalIndex } from '@/lib/cms'
import { getUI } from '@/content/ui'

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> { const { lang } = await params; return lang === 'ru' ? { title: 'Журнал', description: 'Практические материалы о продуктовой стратегии, дизайне и разработке.' } : { title: 'Journal', description: 'Practical writing about product strategy, design and engineering.' } }

export default async function JournalPage({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params
  if (!isLocale(lang)) notFound()
  const t = getUI(lang)
  const entries = await getJournalIndex(lang)
  return <main><section className="pageIntro shell"><p>{t.journal.eyebrow}</p><h1>{t.journal.titleA}<em>{t.journal.titleB}</em></h1><span>{t.journal.intro}</span></section>
    <JournalSearch items={entries} locale={lang} />
    <ClosingFooter locale={lang} />
  </main>
}
