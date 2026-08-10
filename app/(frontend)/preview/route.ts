import { draftMode } from 'next/headers'
import { NextRequest, NextResponse } from 'next/server'

import { isLocale } from '@/content/site'

export async function GET(request: NextRequest) {
  const { searchParams } = request.nextUrl
  const secret = searchParams.get('secret')
  const collection = searchParams.get('collection')
  const locale = searchParams.get('locale') || 'en'
  const slug = searchParams.get('slug')

  if (!process.env.PREVIEW_SECRET || secret !== process.env.PREVIEW_SECRET || !slug || !isLocale(locale) || !['cases', 'articles'].includes(collection || '')) {
    return NextResponse.json({ message: 'Invalid preview request.' }, { status: 401 })
  }

  const preview = await draftMode()
  preview.enable()
  const section = collection === 'cases' ? 'work' : 'journal'
  return NextResponse.redirect(new URL(`/${locale}/${section}/${encodeURIComponent(slug)}`, request.url))
}
