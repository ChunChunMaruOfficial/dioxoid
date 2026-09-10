import type { Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { draftMode } from 'next/headers'

import { ClosingFooter } from '@/components/Footer'
import { CaseApproach } from '@/components/CaseApproach'
import { cases, isLocale, locales } from '@/content/site'
import { getCase } from '@/lib/cms'
import { getUI } from '@/content/ui'

type Props = { params: Promise<{ lang: string; slug: string }> }
export function generateStaticParams() { return locales.flatMap((lang) => cases.map(({ slug }) => ({ lang, slug }))) }
export async function generateMetadata({ params }: Props): Promise<Metadata> { const { lang, slug } = await params; if (!isLocale(lang)) return {}; const project = await getCase(lang, slug); return project ? { title: project.title, description: project.challenge } : {} }

export default async function CasePage({ params }: Props) {
  const { lang, slug } = await params
  if (!isLocale(lang)) notFound()
  const { isEnabled: previewing } = await draftMode()
  const project = await getCase(lang, slug, previewing)
  if (!project) notFound()
  const t = getUI(lang)
  const currentIndex = cases.findIndex((item) => item.slug === project.slug)
  const next = cases[(Math.max(currentIndex, 0) + 1) % cases.length]
  return <main>
    <section className="caseHero shell"><h1>{project.caseTitle || project.client}</h1>{project.overview && <p className="caseOverview">{project.overview}</p>}{project.clientName ? <dl className="caseStats"><div><dt>{t.case.client}</dt><dd>{project.clientName}</dd></div><div><dt>{t.case.role}</dt><dd>{project.role}</dd></div><div><dt>{t.case.timeline}</dt><dd>{project.timeline}</dd></div><div><dt>{t.case.stack}</dt><dd>{project.stack}</dd></div><div><dt>{t.case.category}</dt><dd>{project.industry} · {project.year}</dd></div></dl> : <div className="caseServices">{project.services.map((service) => <span key={service}>{service}</span>)}</div>}<div className="caseHeroImage"><Image src={project.gallery ? '/media/case-nexus-hero.png' : project.image} alt={project.imageAlt} fill priority sizes="(max-width: 768px) calc(100vw - 40px), 1280px" /></div></section>
    <section className="caseChallenge"><div className="shell"><h2>{lang === 'ru' ? <>Зада<em>ча</em></> : <>The <em>challenge</em></>}</h2><strong>{project.challengeLead || 'Building a simpler product without making the underlying work simplistic.'}</strong>{(project.challengeParagraphs || [project.challenge]).map((paragraph) => <p key={paragraph}>{paragraph}</p>)}</div></section>
    <CaseApproach steps={project.approach} locale={lang} />
    {project.gallery && <section className="caseGallery"><div className="shell">{project.gallery.map((item) => <figure key={item.image} className={item.contained ? 'contained' : ''}><div><Image src={item.image} alt={item.alt} fill sizes={item.contained ? '(max-width: 768px) calc(100vw - 80px), 800px' : '(max-width: 768px) calc(100vw - 40px), 1280px'} /></div><figcaption>{item.caption}</figcaption></figure>)}</div></section>}
    <section className="caseResults"><div className="shell"><h2>{lang === 'ru' ? <>Резуль<em>таты</em></> : <>The <em>results</em></>}</h2><p>{t.case.measured}</p><div className="resultsGrid">{project.results.map((result) => <article key={result.label}><span>{result.label}</span><strong>{result.value}</strong></article>)}</div></div></section>
    <Link className="nextProject shell" href={`/${lang}/work/${next.slug}`}><span>{t.case.next}</span><strong>{next.client}<svg viewBox="0 0 32 24" fill="none" aria-hidden xmlns="http://www.w3.org/2000/svg"><path d="M6.66553 12H25.3343M16 19.0006L25.3343 12L16 4.99902" stroke="currentColor" strokeLinecap="round" strokeWidth="2.5" /></svg></strong></Link>
    <ClosingFooter locale={lang} />
  </main>
}
