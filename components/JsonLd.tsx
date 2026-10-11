import { socialLinks } from '@/content/social'
import type { Article, Locale } from '@/content/site'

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
        ...(article.date ? { datePublished: article.date } : {}),
        ...(article.image ? { image: absolute(article.image) } : {}),
        author: article.author ? { '@type': 'Person', name: article.author } : { '@id': `${origin()}/#organization` },
        publisher: { '@type': 'Organization', '@id': `${origin()}/#organization`, name: 'DIOXOID', logo: `${origin()}/icon.png` },
      },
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
