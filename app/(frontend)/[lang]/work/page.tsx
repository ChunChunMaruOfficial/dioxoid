import type { Metadata } from 'next'
import { notFound } from 'next/navigation'

import { ClosingFooter } from '@/components/Footer'
import { WorkSearch } from '@/components/SearchFilter'
import { isLocale } from '@/content/site'
import { getWorkIndex } from '@/lib/cms'
import { getUI } from '@/content/ui'

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> { const { lang } = await params; return lang === 'ru' ? { title: 'Проекты', description: 'Цифровые продукты, спроектированные и разработанные DIOXOID.' } : { title: 'Work', description: 'Digital products designed and engineered by DIOXOID.' } }

export default async function WorkPage({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params
  if (!isLocale(lang)) notFound()
  const t = getUI(lang)
  const projects = await getWorkIndex(lang)
  return <main><section className="pageIntro shell"><p>{t.work.eyebrow}</p><h1>{t.work.title} <em>{t.work.accent}</em></h1><span>{t.work.intro}</span></section>
    <WorkSearch items={projects} locale={lang} />
    <ClosingFooter locale={lang} />
  </main>
}
