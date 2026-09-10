import Link from 'next/link'
import type { Metadata } from 'next'
import { notFound } from 'next/navigation'

import { ArticleCard, ProjectCard } from '@/components/Cards'
import { ClosingFooter } from '@/components/Footer'
import { ProcessSection } from '@/components/ProcessSection'
import { isLocale } from '@/content/site'
import { getArticles, getCases } from '@/lib/cms'
import { getUI } from '@/content/ui'

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const { lang } = await params
  return lang === 'ru' ? { title: { absolute: 'DIOXOID — студия цифровых продуктов' }, description: 'Проектируем, разрабатываем и поддерживаем цифровые продукты: от проверенного MVP до операционной платформы.' } : { title: { absolute: 'DIOXOID — Digital product studio' }, description: 'DIOXOID designs, builds and supports digital products—from validated MVPs to operational platforms.' }
}

export default async function HomePage({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params
  if (!isLocale(lang)) notFound()
  const t = getUI(lang)
  const [caseItems, articleItems] = await Promise.all([getCases(lang), getArticles(lang)])
  return <main>
    <section className="hero shell">
      <h1>{t.home.heroA} <em>{t.home.heroAccent}</em><br />{t.home.heroB}</h1>
      <Link className="button buttonOutline" href={`/${lang}/work`}>{t.home.viewWork}</Link>
      <dl className="stats"><div><dt>{t.home.since}</dt><dd>2019</dd></div><div><dt>{t.home.shipped}</dt><dd>60+</dd></div><div><dt>{t.home.mvp}</dt><dd>{lang === 'ru' ? '6 недель' : '6 weeks'}</dd></div><div><dt>{t.home.clients}</dt><dd>80%</dd></div></dl>
    </section>
    <section className="featuredSection">
      <header className="sectionTitle"><h2>{t.home.featured}<br /><em>{t.home.featuredAccent}</em></h2><span className="downArrow" aria-hidden><svg viewBox="0 0 24 32" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M6 12L12 20L18 12" stroke="currentColor" strokeLinecap="round" strokeWidth="1.5" /></svg></span><p>{t.home.featuredText}</p></header>
      <div className="projectStack shell">{caseItems.slice(0, 3).map((project, index) => <ProjectCard key={project.slug} project={project} locale={lang} priority={index === 0} />)}</div>
      <div className="centerAction"><Link className="button buttonOutline" href={`/${lang}/work`}>{t.home.allProjects}</Link></div>
    </section>
    <ProcessSection locale={lang} />
    <section className="journalSection shell">
      <div className="sectionRow"><h2>{t.home.journal}</h2><Link className="button buttonOutline" href={`/${lang}/journal`}>{t.home.allArticles}</Link></div>
      <div className="articleGrid">{articleItems.slice(0, 3).map((article) => <ArticleCard key={article.slug} article={article} locale={lang} />)}</div>
    </section>
    <ClosingFooter locale={lang} />
  </main>
}
