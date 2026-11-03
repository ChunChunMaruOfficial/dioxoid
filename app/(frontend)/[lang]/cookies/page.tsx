import type { Metadata } from 'next'

import { LegalPage } from '@/components/LegalPage'
import { isLocale } from '@/content/site'
import { legalDescriptions } from '@/content/legal'
import { getLegalPage } from '@/lib/cms'
import { pageMetadata, requireLocale } from '@/lib/routing'

type Props = { params: Promise<{ lang: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang } = await params
  if (!isLocale(lang)) return {}
  return pageMetadata(lang, '/cookies', { title: (await getLegalPage(lang, 'cookies')).title, description: legalDescriptions.cookies[lang] })
}

export default async function CookiesPage({ params }: Props) {
  const { lang: param } = await params
  const lang = await requireLocale(param, `/${param}/cookies`)
  return <LegalPage locale={lang} page={await getLegalPage(lang, 'cookies')} />
}
