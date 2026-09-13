import { ClosingFooter } from '@/components/Footer'
import type { LegalPageData } from '@/content/legal'
import type { Locale } from '@/content/site'

export function LegalPage({ locale, page }: { locale: Locale; page: LegalPageData }) {
  return <main><article className="legalPage shell"><h1>{page.title}</h1><p className="updated">{page.effective}</p>{page.sections.map((section, index) => <section key={`${section.heading}-${index}`}><h2>{section.heading}</h2>{section.body.split(/\n{2,}/).map((paragraph) => <p key={paragraph}>{paragraph}</p>)}</section>)}</article><ClosingFooter locale={locale} compact /></main>
}
