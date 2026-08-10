import { ClosingFooter } from '@/components/Footer'
import type { Locale } from '@/content/site'
import { getUI } from '@/content/ui'

export function LegalPage({ locale, title, sections }: { locale: Locale; title: string; sections: Array<{ heading: string; body: string }> }) {
  return <main><article className="legalPage shell"><h1>{title}</h1><p className="updated">{getUI(locale).updated}</p>{sections.map((section) => <section key={section.heading}><h2>{section.heading}</h2><p>{section.body}</p></section>)}</article><ClosingFooter locale={locale} compact /></main>
}
