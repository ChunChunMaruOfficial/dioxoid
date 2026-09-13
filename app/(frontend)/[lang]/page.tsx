import Link from 'next/link'
import type { Metadata } from 'next'

import { ArticleCard, ProjectCard } from '@/components/Cards'
import { ClosingFooter } from '@/components/Footer'
import { ProcessSection } from '@/components/ProcessSection'
import { isLocale } from '@/content/site'
import { getFeaturedCases, getHome, getHomeArticles } from '@/lib/cms'
import { alternates, requireLocale } from '@/lib/routing'
import { getUI } from '@/content/ui'

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const { lang } = await params
  if (!isLocale(lang)) return {}
  const { seo } = await getHome(lang)
  return { title: { absolute: seo.title || 'DIOXOID' }, description: seo.description, alternates: alternates(lang) }
}

export default async function HomePage({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params
  const locale = await requireLocale(lang, `/${lang}`)
  const t = getUI(locale)
  const [home, caseItems, articleItems] = await Promise.all([getHome(locale), getFeaturedCases(locale), getHomeArticles(locale)])
  return <main>
    <section className="hero shell">
      <h1>{home.hero.lineA}{home.hero.accent && <> <em>{home.hero.accent}</em></>}{home.hero.lineB && <><br />{home.hero.lineB}</>}</h1>
      <Link className="button buttonOutline" href={`/${locale}/work`}>{t.home.viewWork}</Link>
      <dl className="stats">{home.stats.map((stat) => <div key={stat.label}><dt>{stat.label}</dt><dd>{stat.value}</dd></div>)}</dl>
    </section>
    <section className="featuredSection">
      <header className="sectionTitle"><h2>{t.home.featured}<br /><em>{t.home.featuredAccent}</em></h2><span className="downArrow" aria-hidden><svg viewBox="0 0 24 32" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M6 12L12 20L18 12" stroke="currentColor" strokeLinecap="round" strokeWidth="1.5" /></svg></span><p>{home.featuredText}</p></header>
      <div className="projectStack shell">{caseItems.map((project, index) => <ProjectCard key={project.slug} project={project} locale={locale} priority={index === 0} />)}</div>
      <div className="centerAction"><Link className="button buttonOutline" href={`/${locale}/work`}>{t.home.allProjects}</Link></div>
    </section>
    {home.processSteps.length > 0 && <ProcessSection locale={locale} steps={home.processSteps} />}
    <section className="journalSection shell">
      <div className="sectionRow"><h2>{t.home.journal}</h2><Link className="button buttonOutline" href={`/${locale}/journal`}>{t.home.allArticles}</Link></div>
      <div className="articleGrid">{articleItems.map((article) => <ArticleCard key={article.slug} article={article} locale={locale} />)}</div>
    </section>
    <ClosingFooter locale={locale} />
  </main>
}
