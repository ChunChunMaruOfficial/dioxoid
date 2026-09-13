import type { Metadata } from 'next'

import { redirectOrNotFound } from '@/lib/routing'

const decodeSegment = (segment: string) => { try { return decodeURIComponent(segment) } catch { return segment } }

type Props = { params: Promise<{ lang: string; notFound: string[] }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang } = await params
  return lang === 'ru' ? { title: 'Страница не найдена' } : { title: 'Page not found' }
}

/** Any unmatched URL: follow a redirect configured in the CMS, otherwise 404. */
export default async function CatchAllPage({ params }: Props) {
  const { lang, notFound } = await params
  return redirectOrNotFound(`/${[lang, ...notFound].map(decodeSegment).join('/')}`)
}
