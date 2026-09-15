import type { Metadata } from 'next'

import { ContactForm } from '@/components/ContactForm'
import { ClosingFooter } from '@/components/Footer'
import { isLocale } from '@/content/site'
import { getFooter } from '@/lib/cms'
import { alternates, requireLocale } from '@/lib/routing'
import { getUI } from '@/content/ui'

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> { const { lang } = await params; if (!isLocale(lang)) return {}; return { alternates: alternates(lang, '/contact'), ...(lang === 'ru' ? { title: 'Контакты', description: 'Расскажите DIOXOID о продукте, который хотите создать или улучшить.' } : { title: 'Contact', description: 'Tell DIOXOID about the product you want to build or improve.' }) } }

export default async function ContactPage({ params }: { params: Promise<{ lang: string }> }) {
  const { lang: param } = await params
  const lang = await requireLocale(param, `/${param}/contact`)
  const t = getUI(lang)
  const { email } = await getFooter(lang)
  return <main><section className="contactIntro shell"><h1>{t.contact.title}<br /><span>{t.contact.accent}</span></h1><p>{t.contact.intro} <a href={`mailto:${email}`}>{email}</a></p></section><section className="formSection"><ContactForm locale={lang} /></section><ClosingFooter locale={lang} compact /></main>
}
