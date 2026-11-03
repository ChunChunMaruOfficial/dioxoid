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
  return pageMetadata(lang, '/privacy', { title: (await getLegalPage(lang, 'privacy')).title, description: legalDescriptions.privacy[lang] })
}

export default async function PrivacyPage({ params }: Props) {
  const { lang: param } = await params
  const lang = await requireLocale(param, `/${param}/privacy`)
  return <LegalPage locale={lang} page={await getLegalPage(lang, 'privacy')} />
}
