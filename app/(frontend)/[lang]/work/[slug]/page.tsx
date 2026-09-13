import type { Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'
import { draftMode } from 'next/headers'
import { RichText } from '@payloadcms/richtext-lexical/react'

import { ClosingFooter } from '@/components/Footer'
import { CaseApproach } from '@/components/CaseApproach'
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
  return project ? seoMetadata(lang, `/work/${slug}`, project.seo, { title: project.caseTitle || project.title, description: project.overview || project.challenge || project.metricDetail, image: project.heroImage || project.image }) : {}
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
  return <main>
    <section className="caseHero shell"><h1>{project.caseTitle || project.client}</h1>{project.overview && <p className="caseOverview">{project.overview}</p>}{project.clientName ? <dl className="caseStats"><div><dt>{t.case.client}</dt><dd>{project.clientName}</dd></div>{project.role && <div><dt>{t.case.role}</dt><dd>{project.role}</dd></div>}{project.timeline && <div><dt>{t.case.timeline}</dt><dd>{project.timeline}</dd></div>}{project.stack && <div><dt>{t.case.stack}</dt><dd>{project.stack}</dd></div>}<div><dt>{t.case.category}</dt><dd>{[project.industry.toUpperCase(), project.year].filter(Boolean).join(' · ')}</dd></div></dl> : <div className="caseServices">{project.services.map((service) => <span key={service}>{service}</span>)}</div>}{heroImage && <div className="caseHeroImage"><Image src={heroImage} alt={(project.heroImage && project.heroImageAlt) || project.imageAlt} fill priority sizes="(max-width: 768px) calc(100vw - 40px), 1280px" /></div>}</section>
    {Boolean(project.challengeLead || paragraphs || project.challengeRichText) && <section className="caseChallenge"><div className="shell"><h2>{lang === 'ru' ? <>Зада<em>ча</em></> : <>The <em>challenge</em></>}</h2>{project.challengeLead && <strong>{project.challengeLead}</strong>}{paragraphs ? paragraphs.map((paragraph) => <p key={paragraph}>{paragraph}</p>) : project.challengeRichText ? <RichText data={project.challengeRichText as Parameters<typeof RichText>[0]['data']} disableContainer /> : null}</div></section>}
    {project.approach.length > 0 && <CaseApproach steps={project.approach} locale={lang} />}
    {!!project.gallery?.length && <section className="caseGallery"><div className="shell">{project.gallery.map((item, index) => <figure key={`${item.image}-${index}`} className={item.contained ? 'contained' : ''}><div><Image src={item.image} alt={item.alt} fill sizes={item.contained ? '(max-width: 768px) calc(100vw - 80px), 800px' : '(max-width: 768px) calc(100vw - 40px), 1280px'} /></div>{item.caption && <figcaption>{item.caption}</figcaption>}</figure>)}</div></section>}
    {project.results.length > 0 && <section className="caseResults"><div className="shell"><h2>{lang === 'ru' ? <>Резуль<em>таты</em></> : <>The <em>results</em></>}</h2><p>{t.case.measured}</p><div className="resultsGrid">{project.results.map((result, index) => <article key={`${result.label}-${index}`}><span>{result.label}</span><strong>{result.value}</strong></article>)}</div></div></section>}
    {next && next.slug !== project.slug && <Link className="nextProject shell" href={`/${lang}/work/${next.slug}`}><span>{t.case.next}</span><strong>{next.client}<svg viewBox="0 0 32 24" fill="none" aria-hidden xmlns="http://www.w3.org/2000/svg"><path d="M6.66553 12H25.3343M16 19.0006L25.3343 12L16 4.99902" stroke="currentColor" strokeLinecap="round" strokeWidth="2.5" /></svg></strong></Link>}
    <ClosingFooter locale={lang} />
  </main>
}
