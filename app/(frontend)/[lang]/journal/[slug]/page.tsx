import type { Metadata } from 'next'
import Image from 'next/image'
import { notFound } from 'next/navigation'
import { draftMode } from 'next/headers'
import { RichText } from '@payloadcms/richtext-lexical/react'

import { ArticleCard } from '@/components/Cards'
import { ClosingFooter } from '@/components/Footer'
import { articles, isLocale, locales } from '@/content/site'
import { getArticle, getArticles } from '@/lib/cms'
import { categoryLabel, getUI } from '@/content/ui'

type Props = { params: Promise<{ lang: string; slug: string }> }
export function generateStaticParams() { return locales.flatMap((lang) => articles.map(({ slug }) => ({ lang, slug }))) }
export async function generateMetadata({ params }: Props): Promise<Metadata> { const { lang, slug } = await params; if (!isLocale(lang)) return {}; const article = await getArticle(lang, slug); return article ? { title: article.title, description: article.excerpt, authors: [{ name: article.author }] } : {} }

export default async function ArticlePage({ params }: Props) {
  const { lang, slug } = await params
  if (!isLocale(lang)) notFound()
  const { isEnabled: previewing } = await draftMode()
  const article = await getArticle(lang, slug, previewing)
  if (!article) notFound()
  const t = getUI(lang)
  const related = (await getArticles(lang)).filter((item) => item.slug !== article.slug).slice(0, 2)
  return <main><article className="articlePage"><header className="articleHeader shell"><div className="articleMeta"><b>{categoryLabel(lang, article.category)}</b><i />{article.displayDate}<i />{article.readingTime}</div><h1>{article.title}</h1><p>{article.excerpt}</p><span>{t.journal.by}: {article.author}</span></header><div className="articleLeadImage"><Image src={article.image} alt={article.imageAlt} fill priority sizes="100vw" /></div><div className="articleBody">{article.richText ? <RichText data={article.richText as Parameters<typeof RichText>[0]['data']} /> : article.body.map((section, index) => <section key={section.heading || index}>{section.heading && <h2>{section.heading}</h2>}{section.paragraphs.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}</section>)}</div></article><section className="related shell"><h2>{t.journal.continue}</h2><div className="articleGrid">{related.map((item) => <ArticleCard key={item.slug} article={item} locale={lang} />)}</div></section><ClosingFooter locale={lang} /></main>
}
