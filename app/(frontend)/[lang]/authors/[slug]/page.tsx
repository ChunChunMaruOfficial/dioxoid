import type { Metadata } from 'next'
import Image from 'next/image'

import { ArticleCard } from '@/components/Cards'
import { ClosingFooter } from '@/components/Footer'
import { AuthorJsonLd } from '@/components/JsonLd'
import { isLocale } from '@/content/site'
import { getAuthor, getAuthorSlugs } from '@/lib/cms'
import { pageMetadata, redirectOrNotFound, requireLocale } from '@/lib/routing'
import { getUI } from '@/content/ui'

type Props = { params: Promise<{ lang: string; slug: string }> }

export async function generateStaticParams() {
  return getAuthorSlugs()
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang, slug } = await params
  if (!isLocale(lang)) return {}
  const author = await getAuthor(lang, slug)
  if (!author) return {}
  const { profile } = author
  const languages = (await getAuthorSlugs()).filter((entry) => entry.slug === slug).map((entry) => entry.lang)
  const title = profile.role ? `${profile.name} — ${profile.role}` : profile.name
  // Without a bio the page still needs a description of its own, not the site-wide one.
  const fallback = lang === 'ru' ? `${profile.name}: статьи в журнале DIOXOID о продуктовой разработке, дизайне и технологиях.` : `${profile.name}: articles in the DIOXOID journal on product development, design and engineering.`
  return pageMetadata(lang, `/authors/${slug}`, { title, description: profile.bio || fallback, image: profile.photo, imageAlt: profile.photoAlt || profile.name, type: 'profile', locales: languages })
}

/** Who writes the journal: name, role, experience and public profiles, with everything they published. */
export default async function AuthorPage({ params }: Props) {
  const { lang: param, slug } = await params
  const lang = await requireLocale(param, `/${param}/authors/${slug}`)
  const author = await getAuthor(lang, slug)
  if (!author) return redirectOrNotFound(`/${lang}/authors/${slug}`)
  const { profile, articles } = author
  const t = getUI(lang)
  return <>
    <AuthorJsonLd locale={lang} author={profile} />
    <section className="authorPage shell">
      <header className="authorHeader">
        {profile.photo && <div className="authorPhoto"><Image src={profile.photo} alt={profile.photoAlt || profile.name} fill sizes="160px" /></div>}
        <div>
          <div className="articleMeta"><b>{t.journal.authorEyebrow}</b></div>
          <h1>{profile.name}</h1>
          {profile.role && <p className="authorRole">{profile.role}</p>}
          {profile.bio && <p className="authorBio">{profile.bio}</p>}
          {profile.links.length > 0 && <ul className="authorLinks" aria-label={t.journal.profiles}>{profile.links.map((link) => <li key={link.url}><a href={link.url} target="_blank" rel="me noreferrer">{link.label}</a></li>)}</ul>}
        </div>
      </header>
      <h2>{t.journal.authorArticles}</h2>
      <div className="articleGrid">{articles.map((item) => <ArticleCard key={item.slug} article={item} locale={lang} />)}</div>
    </section>
    <ClosingFooter locale={lang} />
  </>
}
