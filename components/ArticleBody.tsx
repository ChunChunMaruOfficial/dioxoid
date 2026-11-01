import { RichText, type JSXConvertersFunction } from '@payloadcms/richtext-lexical/react'
import type { JSX } from 'react'

import { headingId } from '@/content/site'
import type { Article } from '@/content/site'

type RichTextData = Parameters<typeof RichText>[0]['data']

/**
 * Second-level headings get stable anchors (`#s-N`, N = position among the root's children) so the
 * table of contents, deep links from search results and AI assistants' citations land on the section.
 */
const converters: JSXConvertersFunction = ({ defaultConverters }) => ({
  ...defaultConverters,
  heading: ({ node, nodesToJSX, childIndex }) => {
    const Tag = node.tag as keyof JSX.IntrinsicElements
    const children = nodesToJSX({ nodes: node.children })
    return <Tag {...(node.tag === 'h2' ? { id: headingId(childIndex) } : {})}>{children}</Tag>
  },
})

/** The article text: CMS rich text with anchored headings, or the bundled sections while the database is away. */
export function ArticleBody({ article }: { article: Article }) {
  if (article.richText) return <RichText data={article.richText as RichTextData} converters={converters} disableContainer />
  return article.body.map((section, index) => <section key={section.heading || index}>{section.heading && <h2>{section.heading}</h2>}{section.paragraphs.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}</section>)
}

/** “In brief”: the article's answer in a few sentences, right under the lead — what snippets and AI answers quote. */
export function ArticleBrief({ items, label }: { items: string[]; label: string }) {
  if (!items.length) return null
  return <aside className="articleBrief" aria-label={label}><b>{label}</b><ul>{items.map((item) => <li key={item}>{item}</li>)}</ul></aside>
}

/** Table of contents from the second-level headings. */
export function ArticleToc({ headings, label }: { headings: Array<{ id: string; text: string }>; label: string }) {
  if (headings.length < 3) return null
  return <nav className="articleToc" aria-label={label}><b>{label}</b><ol>{headings.map((item) => <li key={item.id}><a href={`#${item.id}`}>{item.text}</a></li>)}</ol></nav>
}

/** Questions and answers at the end of the article (marked up as FAQPage in `ArticleJsonLd`). */
export function ArticleFaq({ items, label }: { items: Array<{ question: string; answer: string }>; label: string }) {
  if (!items.length) return null
  return <section className="articleFaq"><h2>{label}</h2>{items.map((item) => <details key={item.question}><summary><h3>{item.question}</h3></summary><p>{item.answer}</p></details>)}</section>
}
