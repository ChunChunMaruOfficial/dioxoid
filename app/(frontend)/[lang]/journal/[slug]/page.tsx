import type { Metadata } from 'next'
import Image from 'next/image'
import { draftMode } from 'next/headers'
import { redirect } from 'next/navigation'
import Link from 'next/link'

import { ArticleBody, ArticleBrief, ArticleFaq, ArticleToc } from '@/components/ArticleBody'
import { ArticleCard } from '@/components/Cards'
import { ClosingFooter } from '@/components/Footer'
import { ArticleJsonLd } from '@/components/JsonLd'
import { isLocale, locales } from '@/content/site'
import { getArticle, getArticles, getPublishedSlugs } from '@/lib/cms'
import { redirectOrNotFound, requireLocale, seoMetadata } from '@/lib/routing'
import { getUI } from '@/content/ui'

type Props = { params: Promise<{ lang: string; slug: string }> }

export async function generateStaticParams() {
  const { articles } = await getPublishedSlugs()
  return articles.flatMap(({ slug, locales: written = locales }) => written.map((lang) => ({ lang, slug })))
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang, slug } = await params
  if (!isLocale(lang)) return {}
  const { isEnabled: previewing } = await draftMode()
  const [article, { articles }] = await Promise.all([getArticle(lang, slug, previewing), getPublishedSlugs()])
  if (!article) return {}
  const written = articles.find((item) => item.slug === slug)?.locales || [lang]
  return { ...seoMetadata(lang, `/journal/${slug}`, article.seo, { title: article.title, description: article.excerpt, image: article.image, imageAlt: article.imageAlt, type: 'article', locales: written, publishedTime: article.date, modifiedTime: article.updated, authors: article.author ? [article.author] : undefined }), ...(article.author ? { authors: [{ name: article.author }] } : {}) }
}

/** An author's name, linked to their page when they have one. */
const Person = ({ name, slug, locale }: { name: string; slug?: string; locale: string }) => slug ? <Link href={`/${locale}/authors/${slug}`} rel="author">{name}</Link> : <>{name}</>

export default async function ArticlePage({ params }: Props) {
  const { lang: param, slug } = await params
  const lang = await requireLocale(param, `/${param}/journal/${slug}`)
  const { isEnabled: previewing } = await draftMode()
  const article = await getArticle(lang, slug, previewing)
  if (!article) {
    // Written in the other language only (e.g. after the language switch): this language's journal instead of a 404.
    if ((await getPublishedSlugs()).articles.some((item) => item.slug === slug)) redirect(`/${lang}/journal`)
    return redirectOrNotFound(`/${lang}/journal/${slug}`)
  }
  const t = getUI(lang)
  const related = (await getArticles(lang)).filter((item) => item.slug !== article.slug).slice(0, 2)
  return <>
    <ArticleJsonLd locale={lang} article={article} journalLabel={t.nav.journal} />
    <article className="articlePage">
      <header className="articleHeader shell">
        <div className="articleMeta"><b>{article.category}</b><i />{article.displayDate}<i />{article.readingTime}</div>
        <h1>{article.title}</h1>
        <p>{article.excerpt}</p>
        {article.author && <span>{t.journal.by}: <Person name={article.author} slug={article.authorSlug} locale={lang} />{article.authorRole && <>, {article.authorRole}</>}{article.reviewer && <> · {t.journal.reviewedBy}: <Person name={article.reviewer} slug={article.reviewerSlug} locale={lang} /></>}{article.updated && <> · {t.journal.updated}: <time dateTime={article.updated}>{article.updatedDisplay || article.updated}</time></>}</span>}
      </header>
      {article.image && <div className="articleLeadImage"><Image src={article.image} alt={article.imageAlt} fill preload sizes="100vw" /></div>}
      <div className="articleBody">
        <ArticleBrief items={article.takeaways || []} label={t.journal.brief} />
        <ArticleToc headings={article.headings || []} label={t.journal.toc} />
        <ArticleBody article={article} />
        <ArticleFaq items={article.faq || []} label={t.journal.faq} />
        {!!article.sources?.length && <aside className="articleSources"><h2>{t.journal.sources}</h2><ol>{article.sources.map((source) => <li key={source.url}><a href={source.url} target="_blank" rel="noreferrer">{source.label}</a></li>)}</ol></aside>}
      </div>
    </article>
    {related.length > 0 && <section className="related shell"><h2>{t.journal.continue}</h2><div className="articleGrid">{related.map((item) => <ArticleCard key={item.slug} article={item} locale={lang} />)}</div></section>}
    <ClosingFooter locale={lang} />
  </>
}
