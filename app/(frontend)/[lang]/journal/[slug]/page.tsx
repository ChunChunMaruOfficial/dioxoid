import type { Metadata } from 'next'
import Image from 'next/image'
import { draftMode } from 'next/headers'
import { RichText } from '@payloadcms/richtext-lexical/react'

import { ArticleCard } from '@/components/Cards'
import { ClosingFooter } from '@/components/Footer'
import { isLocale, locales } from '@/content/site'
import { getArticle, getArticles, getPublishedSlugs } from '@/lib/cms'
import { redirectOrNotFound, requireLocale, seoMetadata } from '@/lib/routing'
import { getUI } from '@/content/ui'

type Props = { params: Promise<{ lang: string; slug: string }> }

export async function generateStaticParams() {
  const { articles } = await getPublishedSlugs()
  return locales.flatMap((lang) => articles.map(({ slug }) => ({ lang, slug })))
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang, slug } = await params
  if (!isLocale(lang)) return {}
  const { isEnabled: previewing } = await draftMode()
  const article = await getArticle(lang, slug, previewing)
  if (!article) return {}
  return { ...seoMetadata(lang, `/journal/${slug}`, article.seo, { title: article.title, description: article.excerpt, image: article.image, type: 'article' }), ...(article.author ? { authors: [{ name: article.author }] } : {}) }
}

export default async function ArticlePage({ params }: Props) {
  const { lang: param, slug } = await params
  const lang = await requireLocale(param, `/${param}/journal/${slug}`)
  const { isEnabled: previewing } = await draftMode()
  const article = await getArticle(lang, slug, previewing)
  if (!article) return redirectOrNotFound(`/${lang}/journal/${slug}`)
  const t = getUI(lang)
  const related = (await getArticles(lang)).filter((item) => item.slug !== article.slug).slice(0, 2)
  return <main>
    <article className="articlePage">
      <header className="articleHeader shell"><div className="articleMeta"><b>{article.category}</b><i />{article.displayDate}<i />{article.readingTime}</div><h1>{article.title}</h1><p>{article.excerpt}</p>{article.author && <span>{t.journal.by}: {article.author}{article.reviewer && <> · {t.journal.reviewedBy}: {article.reviewer}</>}</span>}</header>
      {article.image && <div className="articleLeadImage"><Image src={article.image} alt={article.imageAlt} fill priority sizes="100vw" /></div>}
      <div className="articleBody">
        {article.richText ? <RichText data={article.richText as Parameters<typeof RichText>[0]['data']} disableContainer /> : article.body.map((section, index) => <section key={section.heading || index}>{section.heading && <h2>{section.heading}</h2>}{section.paragraphs.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}</section>)}
        {!!article.sources?.length && <aside className="articleSources"><h2>{t.journal.sources}</h2><ol>{article.sources.map((source) => <li key={source.url}><a href={source.url} target="_blank" rel="noreferrer">{source.label}</a></li>)}</ol></aside>}
      </div>
    </article>
    {related.length > 0 && <section className="related shell"><h2>{t.journal.continue}</h2><div className="articleGrid">{related.map((item) => <ArticleCard key={item.slug} article={item} locale={lang} />)}</div></section>}
    <ClosingFooter locale={lang} />
  </main>
}
