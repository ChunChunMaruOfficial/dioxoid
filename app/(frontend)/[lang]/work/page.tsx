import type { Metadata } from 'next'

import { ClosingFooter } from '@/components/Footer'
import { WorkSearch } from '@/components/SearchFilter'
import { isLocale } from '@/content/site'
import { alternates, requireLocale } from '@/lib/routing'
import { getWorkIndex } from '@/lib/cms'
import { getUI } from '@/content/ui'

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> { const { lang } = await params; if (!isLocale(lang)) return {}; return { alternates: alternates(lang, '/work'), ...(lang === 'ru' ? { title: 'Проекты', description: 'Цифровые продукты, спроектированные и разработанные DIOXOID.' } : { title: 'Work', description: 'Digital products designed and engineered by DIOXOID.' }) } }

export default async function WorkPage({ params }: { params: Promise<{ lang: string }> }) {
  const { lang: param } = await params
  const lang = await requireLocale(param, `/${param}/work`)
  const t = getUI(lang)
  const { items, categories } = await getWorkIndex(lang)
  return <main><section className="pageIntro shell"><h1>{t.work.title} <em>{t.work.accent}</em></h1><span>{t.work.intro}</span></section>
    <WorkSearch items={items} categories={categories} locale={lang} />
    <ClosingFooter locale={lang} />
  </main>
}
