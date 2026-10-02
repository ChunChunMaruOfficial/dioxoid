import { ClosingFooter } from '@/components/Footer'
import type { LegalPageData } from '@/content/legal'
import type { Locale } from '@/content/site'

/** A paragraph whose every line starts with “— ” is an enumeration, not prose: render it as a list. */
function Block({ text }: { text: string }) {
  const lines = text.split('\n').map((line) => line.trim()).filter(Boolean)
  if (lines.length > 1 && lines.every((line) => line.startsWith('— '))) {
    return <ul className="legalList">{lines.map((line) => <li key={line}>{line.slice(2)}</li>)}</ul>
  }
  return <p>{text}</p>
}

export function LegalPage({ locale, page }: { locale: Locale; page: LegalPageData }) {
  return <main><article className="legalPage shell"><h1>{page.title}</h1><p className="updated">{page.effective}</p>{page.sections.map((section, index) => <section key={`${section.heading}-${index}`}><h2>{section.heading}</h2>{section.body.split(/\n{2,}/).map((block) => <Block key={block} text={block} />)}</section>)}</article><ClosingFooter locale={locale} compact /></main>
}
