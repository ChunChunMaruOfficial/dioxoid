import { socialLinks } from '@/content/social'
import type { Article, AuthorProfile, CaseStudy, Locale } from '@/content/site'

const origin = () => (process.env.NEXT_PUBLIC_SERVER_URL || 'https://dioxoid.com').replace(/\/+$/, '')
const absolute = (url: string) => url.startsWith('http') ? url : `${origin()}${url.startsWith('/') ? '' : '/'}${url}`

/** schema.org data for search engines; `<` is escaped so CMS text can't close the script tag. */
function JsonLd({ data }: { data: object }) {
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, '\\u003c') }} />
}

const organization = (siteName: string, description: string) => ({
  '@type': 'Organization',
  '@id': `${origin()}/#organization`,
  name: siteName,
  url: origin(),
  logo: `${origin()}/icon.png`,
  description,
  email: 'hello@dioxoid.com',
  address: { '@type': 'PostalAddress', streetAddress: 'Vera Khoruzhey 6A, office 4A', addressLocality: 'Minsk', postalCode: '220100', addressCountry: 'BY' },
  sameAs: socialLinks.map((link) => link.url),
})

/** The studio and the site itself, on the home page. */
export function OrganizationJsonLd({ locale, siteName, description }: { locale: Locale; siteName: string; description: string }) {
  return <JsonLd data={{
    '@context': 'https://schema.org',
    '@graph': [
      organization(siteName, description),
      { '@type': 'WebSite', '@id': `${origin()}/#website`, url: origin(), name: siteName, inLanguage: locale, publisher: { '@id': `${origin()}/#organization` } },
    ],
  }} />
}

const authorURL = (locale: Locale, slug: string) => `${origin()}/${locale}/authors/${slug}`

/** A named person; linked to their author page when they have one, so every article points at the same entity. */
const person = (locale: Locale, name: string, slug?: string, role?: string) => ({
  '@type': 'Person',
  name,
  ...(slug ? { '@id': `${authorURL(locale, slug)}#person`, url: authorURL(locale, slug) } : {}),
  ...(role ? { jobTitle: role } : {}),
  worksFor: { '@id': `${origin()}/#organization` },
})

/** An author page: the person, their profiles elsewhere and the studio they work for. */
export function AuthorJsonLd({ locale, author }: { locale: Locale; author: AuthorProfile }) {
  const url = authorURL(locale, author.slug)
  return <JsonLd data={{
    '@context': 'https://schema.org',
    '@type': 'ProfilePage',
    mainEntity: {
      ...person(locale, author.name, author.slug, author.role),
      ...(author.bio ? { description: author.bio } : {}),
      ...(author.photo ? { image: absolute(author.photo) } : {}),
      ...(author.links.length ? { sameAs: author.links.map((link) => link.url) } : {}),
    },
    url,
    inLanguage: locale,
  }} />
}

/** A journal article, with breadcrumbs back to the journal. */
export function ArticleJsonLd({ locale, article, journalLabel }: { locale: Locale; article: Article; journalLabel: string }) {
  const url = `${origin()}/${locale}/journal/${article.slug}`
  return <JsonLd data={{
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'BlogPosting',
        mainEntityOfPage: url,
        headline: article.title,
        description: article.excerpt,
        inLanguage: locale,
        ...(article.category ? { articleSection: article.category } : {}),
        ...(article.date ? { datePublished: article.date, dateModified: article.updated || article.date } : {}),
        ...(article.image ? { image: absolute(article.image) } : {}),
        author: article.author ? person(locale, article.author, article.authorSlug, article.authorRole) : { '@id': `${origin()}/#organization` },
        ...(article.reviewer ? { reviewedBy: person(locale, article.reviewer, article.reviewerSlug) } : {}),
        publisher: { '@type': 'Organization', '@id': `${origin()}/#organization`, name: 'DIOXOID', logo: `${origin()}/icon.png` },
      },
      ...(article.faq?.length ? [{
        '@type': 'FAQPage',
        mainEntity: article.faq.map((item) => ({ '@type': 'Question', name: item.question, acceptedAnswer: { '@type': 'Answer', text: item.answer } })),
      }] : []),
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'DIOXOID', item: `${origin()}/${locale}` },
          { '@type': 'ListItem', position: 2, name: journalLabel, item: `${origin()}/${locale}/journal` },
          { '@type': 'ListItem', position: 3, name: article.title, item: url },
        ],
      },
    ],
  }} />
}

/** A case study: the project as a piece of work by the studio, with breadcrumbs back to /work. */
export function CaseJsonLd({ locale, project, workLabel }: { locale: Locale; project: CaseStudy; workLabel: string }) {
  const url = `${origin()}/${locale}/work/${project.slug}`
  const name = `${project.client} — ${project.title}`
  return <JsonLd data={{
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'CreativeWork',
        '@id': `${url}#case`,
        mainEntityOfPage: url,
        name,
        ...(project.overview ? { description: project.overview } : {}),
        inLanguage: locale,
        ...(project.year ? { dateCreated: project.year } : {}),
        ...(project.image ? { image: absolute(project.heroImage || project.image) } : {}),
        ...(project.services.length ? { keywords: project.services.join(', ') } : {}),
        creator: { '@id': `${origin()}/#organization` },
        ...(project.projectUrl ? { about: { '@type': 'WebSite', name: project.client, url: project.projectUrl } } : {}),
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'DIOXOID', item: `${origin()}/${locale}` },
          { '@type': 'ListItem', position: 2, name: workLabel, item: `${origin()}/${locale}/work` },
          { '@type': 'ListItem', position: 3, name, item: url },
        ],
      },
    ],
  }} />
}
