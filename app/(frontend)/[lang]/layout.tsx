import { notFound } from 'next/navigation'

import { Header } from '@/components/Header'
import { LivePreviewListener } from '@/components/LivePreviewListener'
import { isLocale, locales } from '@/content/site'
import { getNavigation } from '@/lib/cms'

export const revalidate = 300

export function generateStaticParams() { return locales.map((lang) => ({ lang })) }

export default async function LocaleLayout({ children, params }: { children: React.ReactNode; params: Promise<{ lang: string }> }) {
  const { lang } = await params
  if (!isLocale(lang)) notFound()
  const navigation = await getNavigation(lang)
  return <><LivePreviewListener serverURL={process.env.NEXT_PUBLIC_SERVER_URL || 'http://localhost:3000'} /><Header locale={lang} navigation={navigation} /><main id="main">{children}</main></>
}
