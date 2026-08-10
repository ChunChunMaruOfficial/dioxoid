import type { Metadata } from 'next'
import { notFound } from 'next/navigation'

import { ContactForm } from '@/components/ContactForm'
import { ClosingFooter } from '@/components/Footer'
import { isLocale } from '@/content/site'
import { getUI } from '@/content/ui'

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> { const { lang } = await params; return lang === 'ru' ? { title: 'Контакты', description: 'Расскажите DIOXOID о продукте, который хотите создать или улучшить.' } : { title: 'Contact', description: 'Tell DIOXOID about the product you want to build or improve.' } }

export default async function ContactPage({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params
  if (!isLocale(lang)) notFound()
  const t = getUI(lang)
  return <main><section className="contactIntro shell"><p>{t.contact.eyebrow}</p><h1>{t.contact.title}<br /><em>{t.contact.talk}</em></h1><span>{t.contact.intro}</span></section><section className="formSection"><ContactForm locale={lang} /></section><ClosingFooter locale={lang} compact /></main>
}
