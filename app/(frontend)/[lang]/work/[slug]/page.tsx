import type { Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'
import { draftMode } from 'next/headers'

import { ClosingFooter } from '@/components/Footer'
import { CaseJsonLd } from '@/components/JsonLd'
import { MetricValue } from '@/components/MetricValue'
import { ProcessSection } from '@/components/ProcessSection'
import { isLocale, locales } from '@/content/site'
import { getCase, getCases, getPublishedSlugs } from '@/lib/cms'
import { redirectOrNotFound, requireLocale, seoMetadata } from '@/lib/routing'
import { getUI } from '@/content/ui'

type Props = { params: Promise<{ lang: string; slug: string }> }

export async function generateStaticParams() {
  const { cases } = await getPublishedSlugs()
  return locales.flatMap((lang) => cases.map(({ slug }) => ({ lang, slug })))
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang, slug } = await params
  if (!isLocale(lang)) return {}
  const { isEnabled: previewing } = await draftMode()
  const project = await getCase(lang, slug, previewing)
  return project ? seoMetadata(lang, `/work/${slug}`, project.seo, { title: `${project.client} — ${project.title}`, description: project.overview || project.challenge || project.metricDetail, image: project.heroImage || project.image, imageAlt: (project.heroImage && project.heroImageAlt) || project.imageAlt }) : {}
}

/** “Два слова” → the second one in the accent colour. */
const Accent = ({ words }: { words: string[] }) => <>{words[0]} <em>{words[1]}</em></>

/** “FINTECH” → “Fintech”; names already in mixed case stay as they are. */
const sentenceCase = (value: string) => value === value.toUpperCase() ? value.charAt(0) + value.slice(1).toLowerCase() : value

/** “Figure 1.0 · Caption” → the figure number stands out on phones. */
function Caption({ text }: { text: string }) {
  const match = text.match(/^(.+?\d)(\s[·—–-]\s.*)$/)
  return <figcaption>{match ? <><b>{match[1]}</b>{match[2]}</> : text}</figcaption>
}

export default async function CasePage({ params }: Props) {
  const { lang: param, slug } = await params
  const lang = await requireLocale(param, `/${param}/work/${slug}`)
  const { isEnabled: previewing } = await draftMode()
  const project = await getCase(lang, slug, previewing)
  if (!project) return redirectOrNotFound(`/${lang}/work/${slug}`)
  const t = getUI(lang)
  const published = await getCases(lang)
  const currentIndex = published.findIndex((item) => item.slug === project.slug)
  const next = published.length ? published[(currentIndex + 1) % published.length] : undefined
  const heroImage = project.heroImage || project.image
  const paragraphs = project.challengeParagraphs
  // Desktop order; phones pair them up as client · category / timeline · stack (see .caseStats).
  const meta = [
    { key: 'client', label: t.case.client, value: project.clientName },
    { key: 'timeline', label: t.case.timeline, value: project.timeline },
    { key: 'stack', label: t.case.stack, value: project.stack?.replace(/\s*·\s*/g, ' / ') },
    { key: 'category', label: t.case.category, value: [sentenceCase(project.industry), project.year].filter(Boolean).join(' / ') },
  ].filter((item) => item.value)
  const steps = project.approach.map((step) => ({ ...step, deliverables: step.deliverables || [] }))
  return <>
    <CaseJsonLd locale={lang} project={project} workLabel={t.nav.work} />
    <section className="caseHero shell">
      <div className="caseIntro"><h1>{project.client}</h1>{project.overview && <p className="caseOverview">{project.overview}</p>}{project.projectUrl && <a className="button buttonOutline caseVisit" href={project.projectUrl} target="_blank" rel="noopener">{t.case.visit}<svg viewBox="0 0 16 16" fill="none" aria-hidden xmlns="http://www.w3.org/2000/svg"><path d="M4.5 11.5L11.5 4.5M5.5 4.5H11.5V10.5" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.6" /></svg></a>}</div>
      {meta.length > 0 && <dl className="caseStats">{meta.map((item) => <div key={item.key} className={`caseStat-${item.key}`}><dt>{item.label}</dt><dd>{item.value}</dd></div>)}</dl>}
      {heroImage && <div className="caseHeroImage"><Image src={heroImage} alt={(project.heroImage && project.heroImageAlt) || project.imageAlt} fill preload sizes="(max-width: 720px) calc(100vw - 32px), 1280px" /></div>}
    </section>
    {Boolean(project.challengeLead || paragraphs) && <section className="caseChallenge shell"><h2><Accent words={t.case.challenge} /></h2>{project.challengeLead && <strong>{project.challengeLead}</strong>}{paragraphs?.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}</section>}
    {/* The design names this “Our approach” on desktop and reuses the home page's “How we work?” on phones. */}
    {steps.length > 0 && <ProcessSection className="caseProcess" locale={lang} steps={steps} label={t.case.approach.join(' ')} title={<><span className="caseProcessWide"><Accent words={t.case.approach} /></span><span className="caseProcessNarrow">{lang === 'ru' ? <>Как <em>мы</em> работаем?</> : <>How <em>we</em> work?</>}</span></>} />}
    {!!project.gallery?.length && <section className="caseGallery"><div className="shell">{project.gallery.map((item, index) => <figure key={`${item.image}-${index}`} className={item.contained ? 'contained' : ''}><div><Image src={item.image} alt={item.alt} fill sizes={item.contained ? '(max-width: 720px) calc(100vw - 32px), 800px' : '(max-width: 720px) calc(100vw - 32px), 1280px'} /></div>{item.caption && <Caption text={item.caption} />}</figure>)}</div></section>}
    {project.results.length > 0 && <section className="caseResults"><div className="shell"><h2><Accent words={t.case.results} /></h2><p>{t.case.measured}</p><div className="resultsGrid">{project.results.map((result, index) => <article key={`${result.label}-${index}`}><span>{result.label}</span><strong><MetricValue value={result.value} /></strong></article>)}</div></div></section>}
    {next && next.slug !== project.slug && <Link className="nextProject shell" href={`/${lang}/work/${next.slug}`}><span>{t.case.next}</span><strong>{next.client}<svg viewBox="0 0 32 24" fill="none" aria-hidden xmlns="http://www.w3.org/2000/svg"><path d="M6.66553 12H25.3343M16 19.0006L25.3343 12L16 4.99902" stroke="currentColor" strokeLinecap="round" strokeWidth="2.5" /></svg></strong></Link>}
    <ClosingFooter locale={lang} />
  </>
}
