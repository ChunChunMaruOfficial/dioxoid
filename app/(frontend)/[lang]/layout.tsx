import type { Metadata } from 'next'
import { draftMode } from 'next/headers'

import { ConsentNotice } from '@/components/ConsentNotice'
import { Header } from '@/components/Header'
import { PreviewControls } from '@/components/LivePreviewListener'
import { isLocale, locales } from '@/content/site'
import { getUI } from '@/content/ui'
import { getFooter, getNavigation, getSiteSettings } from '@/lib/cms'

// Safety net only: every CMS change revalidates the site on demand (collections/shared.ts).
export const revalidate = 300

export function generateStaticParams() { return locales.map((lang) => ({ lang })) }

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const { lang } = await params
  const locale = isLocale(lang) ? lang : 'en'
  const site = await getSiteSettings(locale)
  return { title: { default: site.siteName, template: `%s — ${site.siteName}` }, description: site.defaultSeoDescription, openGraph: { siteName: site.siteName, locale: locale === 'ru' ? 'ru_RU' : 'en_US' } }
}

export default async function LocaleLayout({ children, params }: { children: React.ReactNode; params: Promise<{ lang: string }> }) {
  const { lang } = await params
  // Unknown prefixes are rejected by each page (after checking CMS redirects), so render the chrome in English.
  const locale = isLocale(lang) ? lang : 'en'
  const [navigation, footer, { isEnabled: previewing }] = await Promise.all([getNavigation(locale), getFooter(locale), draftMode()])
  return <>
    {previewing && <PreviewControls serverURL={process.env.NEXT_PUBLIC_SERVER_URL || 'http://localhost:3000'} label={getUI(locale).preview.label} exitLabel={getUI(locale).preview.exit} />}
    <Header locale={locale} navigation={navigation} contact={footer} />
    <main id="main">{children}</main>
    {/* Both sit at the bottom of the screen, so editors previewing a draft don't get the notice on top of the preview bar. */}
    {!previewing && <ConsentNotice locale={locale} />}
  </>
}
