import Link from 'next/link'
import type { Metadata } from 'next'

import { ArticleCard, ProjectCard } from '@/components/Cards'
import { ClosingFooter } from '@/components/Footer'
import { ProcessSection } from '@/components/ProcessSection'
import type { HomeData } from '@/content/home'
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

/** “Line A” / “Line B” with the accent word highlighted inside Line B; older content keeps the accent on line A. */
function HeroTitle({ hero }: { hero: HomeData['hero'] }) {
  const { lineA, accent, lineB } = hero
  const at = accent ? lineB.search(new RegExp(`(^|\\s)${accent.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}(?=\\s|$)`, 'i')) : -1
  if (at < 0) return <h1>{lineA}{accent && <> <em>{accent}</em></>}{lineB && <><br />{lineB}</>}</h1>
  const start = at + (lineB[at] === ' ' ? 1 : 0)
  return <h1>{lineA}<br />{lineB.slice(0, start)}<em>{lineB.slice(start, start + accent.length)}</em>{lineB.slice(start + accent.length)}</h1>
}

/** “60+”, “6 weeks”, “80%”: the figure at full size, the unit smaller. */
function StatValue({ value }: { value: string }) {
  const match = value.match(/^([\d\s.,]*\d)(.*)$/)
  if (!match || !match[2]) return <dd>{value}</dd>
  return <dd>{match[1]}<small>{match[2]}</small></dd>
}

export default async function HomePage({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params
  const locale = await requireLocale(lang, `/${lang}`)
  const t = getUI(locale)
  const [home, caseItems, articleItems] = await Promise.all([getHome(locale), getFeaturedCases(locale), getHomeArticles(locale)])
  return <main>
    <section className="hero shell">
      <HeroTitle hero={home.hero} />
      <Link className="button buttonOutline" href={`/${locale}/work`}>{t.home.viewWork}</Link>
      <dl className="stats">{home.stats.map((stat) => <div key={stat.label}><dt>{stat.label}</dt><StatValue value={stat.value} /></div>)}</dl>
    </section>
    <section className="featuredSection">
      <header className="sectionTitle"><h2>{t.home.featured}<br /><em>{t.home.featuredAccent}</em></h2><p>{home.featuredText}</p></header>
      <div className="projectStack shell">{caseItems.map((project, index) => <ProjectCard key={project.slug} project={project} locale={locale} priority={index === 0} />)}</div>
      <div className="centerAction"><Link className="button buttonOutline" href={`/${locale}/work`}>{t.home.allProjects}</Link></div>
    </section>
    {home.processSteps.length > 0 && <ProcessSection locale={locale} steps={home.processSteps} />}
    <section className="journalSection shell">
      <div className="sectionRow"><h2>{t.home.journal}</h2><Link className="button buttonOutline" href={`/${locale}/journal`}>{t.home.allArticles}</Link></div>
      <div className="articleGrid">{articleItems.map((article) => <ArticleCard key={article.slug} article={article} locale={locale} />)}</div>
      <div className="journalMore"><Link className="button buttonOutline" href={`/${locale}/journal`}>{t.home.allArticles}</Link></div>
    </section>
    <ClosingFooter locale={locale} />
  </main>
}
