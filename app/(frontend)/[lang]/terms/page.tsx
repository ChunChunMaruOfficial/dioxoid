import type { Metadata } from 'next'

import { LegalPage } from '@/components/LegalPage'
import { isLocale } from '@/content/site'
import { legalDescriptions } from '@/content/legal'
import { getLegalPage } from '@/lib/cms'
import { alternates, requireLocale } from '@/lib/routing'

type Props = { params: Promise<{ lang: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang } = await params
  if (!isLocale(lang)) return {}
  return { title: (await getLegalPage(lang, 'terms')).title, description: legalDescriptions.terms[lang], alternates: alternates(lang, '/terms') }
}

export default async function TermsPage({ params }: Props) {
  const { lang: param } = await params
  const lang = await requireLocale(param, `/${param}/terms`)
  return <LegalPage locale={lang} page={await getLegalPage(lang, 'terms')} />
}
