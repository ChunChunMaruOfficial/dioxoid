import Image from 'next/image'
import Link from 'next/link'
import { Fragment } from 'react'

import type { Article, CaseStudy, JournalIndexItem, Locale, WorkIndexItem } from '@/content/site'

// Images are required in the CMS, but a deleted media item leaves the relation empty.
function CardImage({ src, alt, sizes, priority }: { src: string; alt: string; sizes: string; priority?: boolean }) {
  return src ? <Image src={src} alt={alt} fill sizes={sizes} priority={priority} /> : null
}

export function ProjectCard({ project, locale, priority = false }: { project: CaseStudy; locale: Locale; priority?: boolean }) {
  return (
    <article className="projectCard">
      <Link className="projectImage" href={`/${locale}/work/${project.slug}`} tabIndex={-1} aria-hidden>
        <CardImage src={project.image} alt={project.imageAlt || project.title || 'Project image'} sizes="(max-width: 768px) 100vw, 1280px" priority={priority} />
      </Link>
      <div className="projectInfo">
        <h3><Link href={`/${locale}/work/${project.slug}`}>{project.title}</Link></h3>
        {project.metricDetail && <p>{project.metricDetail}</p>}
      </div>
    </article>
  )
}

export function ArticleCard({ article, locale }: { article: Article; locale: Locale }) {
  return (
    <article className="articleCard">
      <Link className="articleImage" href={`/${locale}/journal/${article.slug}`}><CardImage src={article.image} alt={article.imageAlt || article.title || 'Article image'} sizes="(max-width: 720px) 100vw, (max-width: 1100px) 50vw, 400px" /></Link>
      <div className="articleMeta"><b>{article.category}</b><i />{article.displayDate}<i />{article.readingTime}</div>
      <h3><Link href={`/${locale}/journal/${article.slug}`}>{article.title}</Link></h3>
      <p>{article.excerpt}</p>
    </article>
  )
}

export function WorkIndexCard({ item, locale, priority = false }: { item: WorkIndexItem; locale: Locale; priority?: boolean }) {
  // Services come as one "DESIGN · NEXT.JS · QA" string; phones lay the parts out as separate tags.
  const services = item.services.split('·').map((part) => part.trim()).filter(Boolean)
  return <article className="indexCard projectIndexCard"><Link className="indexImage" href={`/${locale}/work/${item.slug}`}><CardImage src={item.image} alt={item.imageAlt || item.title || 'Project image'} priority={priority} sizes="(max-width: 720px) calc(100vw - 32px), 50vw" /></Link><div className="indexInfo"><h3><Link href={`/${locale}/work/${item.slug}`}>{item.title}</Link></h3><p>{services.map((part, index) => <Fragment key={index}>{index > 0 && <i aria-hidden> · </i>}<span>{part}</span></Fragment>)}</p></div></article>
}

export function JournalIndexCard({ item, locale }: { item: JournalIndexItem; locale: Locale }) {
  return <article className="indexCard journalIndexCard"><Link className="indexImage" href={`/${locale}/journal/${item.articleSlug}`}><CardImage src={item.image} alt={item.imageAlt || item.title || 'Article image'} sizes="(max-width: 720px) calc(100vw - 32px), 50vw" /></Link><div className="indexInfo"><h3><Link href={`/${locale}/journal/${item.articleSlug}`}>{item.title}</Link></h3><p>{item.excerpt}</p></div></article>
}
