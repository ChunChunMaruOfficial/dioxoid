import type { Metadata } from 'next'
import { draftMode } from 'next/headers'
import localFont from 'next/font/local'

import { ConsentNotice } from '@/components/ConsentNotice'
import { Header } from '@/components/Header'
import { PreviewControls } from '@/components/LivePreviewListener'
import { OverscrollColor } from '@/components/OverscrollColor'
import { SmoothScroll } from '@/components/SmoothScroll'
import { isLocale, locales } from '@/content/site'
import { getUI } from '@/content/ui'
import { getFooter, getNavigation, getSiteSettings } from '@/lib/cms'
import { defaultImage } from '@/lib/routing'

import '../../globals.scss'

/*
 * Each font is split by alphabet, and every file declares the characters it covers (unicode-range), so a browser
 * downloads only the files a page actually uses: latin + cyrillic. Latin Extended (accented letters) is not
 * preloaded and usually never fetched — Unbounded's alone is 115 KB.
 * Only the last file of each family keeps the metric-adjusted Arial fallback: a fallback earlier in the list
 * would win the characters the later files are meant for (globals.scss lists them cyrillic → extended → latin).
 * Ranges are the Google Fonts subsets these files were cut from.
 */
const manropeCyrillic = localFont({ src: '../../fonts/manrope-cyrillic.woff2', weight: '200 800', style: 'normal', display: 'swap', variable: '--font-body-cyrillic', adjustFontFallback: false, declarations: [{ prop: 'unicode-range', value: 'U+0301, U+0400-045F, U+0490-0491, U+04B0-04B1, U+2116' }] })
const manropeLatinExt = localFont({ src: '../../fonts/manrope-latin-ext.woff2', weight: '200 800', style: 'normal', display: 'swap', variable: '--font-body-latin-ext', adjustFontFallback: false, preload: false, declarations: [{ prop: 'unicode-range', value: 'U+0100-02BA, U+02BD-02C5, U+02C7-02CC, U+02CE-02D7, U+02DD-02FF, U+1D00-1DBF, U+1E00-1E9F, U+1EF2-1EFF, U+2020, U+20A0-20AB, U+20AD-20C0, U+2113, U+2C60-2C7F, U+A720-A7FF' }] })
const manropeLatin = localFont({ src: '../../fonts/manrope-latin.woff2', weight: '200 800', style: 'normal', display: 'swap', variable: '--font-body-latin', declarations: [{ prop: 'unicode-range', value: 'U+0000-00FF, U+0131, U+0152-0153, U+02BB-02BC, U+02C6, U+02DA, U+02DC, U+0304, U+0308, U+0329, U+2000-206F, U+20AC, U+2122, U+2191, U+2193, U+2212, U+2215, U+FEFF, U+FFFD' }] })
const unboundedCyrillic = localFont({ src: '../../fonts/unbounded-cyrillic.woff2', weight: '200 900', style: 'normal', display: 'swap', variable: '--font-display-cyrillic', adjustFontFallback: false, declarations: [{ prop: 'unicode-range', value: 'U+0301, U+0400-045F, U+0490-0491, U+04B0-04B1, U+2116' }] })
const unboundedLatinExt = localFont({ src: '../../fonts/unbounded-latin-ext.woff2', weight: '200 900', style: 'normal', display: 'swap', variable: '--font-display-latin-ext', adjustFontFallback: false, preload: false, declarations: [{ prop: 'unicode-range', value: 'U+0100-02BA, U+02BD-02C5, U+02C7-02CC, U+02CE-02D7, U+02DD-02FF, U+1D00-1DBF, U+1E00-1E9F, U+1EF2-1EFF, U+2020, U+20A0-20AB, U+20AD-20C0, U+2113, U+2C60-2C7F, U+A720-A7FF' }] })
const unboundedLatin = localFont({ src: '../../fonts/unbounded-latin.woff2', weight: '200 900', style: 'normal', display: 'swap', variable: '--font-display-latin', declarations: [{ prop: 'unicode-range', value: 'U+0000-00FF, U+0131, U+0152-0153, U+02BB-02BC, U+02C6, U+02DA, U+02DC, U+0304, U+0308, U+0329, U+2000-206F, U+20AC, U+2122, U+2191, U+2193, U+2212, U+2215, U+FEFF, U+FFFD' }] })
// Clash Display sets the footer links (400) and “Read next” headings (700), both below the first screen: not preloaded.
const clashDisplay = localFont({
  src: [
    { path: '../../fonts/clash-display-400.woff2', weight: '400', style: 'normal' },
    { path: '../../fonts/clash-display-700.woff2', weight: '700', style: 'normal' },
  ],
  variable: '--font-clash', display: 'swap', preload: false,
})
const fontVariables = [manropeCyrillic, manropeLatinExt, manropeLatin, unboundedCyrillic, unboundedLatinExt, unboundedLatin, clashDisplay].map((font) => font.variable).join(' ')

// Safety net only: every CMS change revalidates the site on demand (collections/shared.ts).
export const revalidate = 300

export function generateStaticParams() { return locales.map((lang) => ({ lang })) }

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const { lang } = await params
  const locale = isLocale(lang) ? lang : 'en'
  const site = await getSiteSettings(locale)
  return {
    metadataBase: new URL(process.env.NEXT_PUBLIC_SERVER_URL || 'https://dioxoid.com'),
    title: { default: site.siteName, template: `%s — ${site.siteName}` },
    description: site.defaultSeoDescription,
    openGraph: { siteName: site.siteName, type: 'website', locale: locale === 'ru' ? 'ru_RU' : 'en_US', images: [defaultImage(locale)] },
    twitter: { card: 'summary_large_image' },
  }
}

/** The root layout: it sits under `[lang]` so every page declares its own language (`<html lang="ru">`). */
export default async function LocaleLayout({ children, params }: { children: React.ReactNode; params: Promise<{ lang: string }> }) {
  const { lang } = await params
  // Unknown prefixes are rejected by each page (after checking CMS redirects), so render the chrome in English.
  const locale = isLocale(lang) ? lang : 'en'
  const [navigation, footer, { isEnabled: previewing }] = await Promise.all([getNavigation(locale), getFooter(locale), draftMode()])
  return <html lang={locale} className={fontVariables} data-scroll-behavior="smooth">
    <body>
      <a href="#main" className="skip-link">{locale === 'ru' ? 'Перейти к содержанию' : 'Skip to main content'}</a>
      <SmoothScroll />
      <OverscrollColor />
      {previewing && <PreviewControls serverURL={process.env.NEXT_PUBLIC_SERVER_URL || 'http://localhost:3000'} label={getUI(locale).preview.label} exitLabel={getUI(locale).preview.exit} />}
      <Header locale={locale} navigation={navigation} contact={footer} />
      <main id="main">{children}</main>
      {/* Both sit at the bottom of the screen, so editors previewing a draft don't get the notice on top of the preview bar. */}
      {!previewing && <ConsentNotice locale={locale} />}
    </body>
  </html>
}
