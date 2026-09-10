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
  return <main><section className="contactIntro shell"><h1>{t.contact.title}<br /><a href="#contactForm"><span className="arrow" aria-hidden><svg viewBox="0 0 118 58.03" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M4 29.0151L84 29.0151M79 4.01514L114 29.0151L79 54.0151" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="8" /></svg></span><b>{t.contact.talkPlain}</b></a></h1><span>{t.contact.intro}</span></section><section className="formSection"><ContactForm locale={lang} /></section><ClosingFooter locale={lang} compact /></main>
}
