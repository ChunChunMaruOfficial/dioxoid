import type { Metadata } from 'next'
import { notFound } from 'next/navigation'

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const { lang } = await params
  return lang === 'ru' ? { title: 'Страница не найдена' } : { title: 'Page not found' }
}

export default function CatchAllPage() {
  notFound()
}
