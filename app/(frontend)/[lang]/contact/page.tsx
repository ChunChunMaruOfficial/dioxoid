import type { Metadata } from 'next'

import { ContactForm } from '@/components/ContactForm'
import { ClosingFooter } from '@/components/Footer'
import { isLocale } from '@/content/site'
import { getFooter } from '@/lib/cms'
import { alternates, requireLocale } from '@/lib/routing'

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> { const { lang } = await params; if (!isLocale(lang)) return {}; return { alternates: alternates(lang, '/contact'), ...(lang === 'ru' ? { title: 'Контакты', description: 'Расскажите DIOXOID о продукте, который хотите создать или улучшить.' } : { title: 'Contact', description: 'Tell DIOXOID about the product you want to build or improve.' }) } }

export default async function ContactPage({ params }: { params: Promise<{ lang: string }> }) {
  const { lang: param } = await params
  const lang = await requireLocale(param, `/${param}/contact`)
  const { email } = await getFooter(lang)
  return <main><ContactForm locale={lang} email={email} /><ClosingFooter locale={lang} compact /></main>
}
