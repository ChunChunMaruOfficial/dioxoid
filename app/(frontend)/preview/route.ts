import config from '@payload-config'
import { draftMode } from 'next/headers'
import { NextRequest, NextResponse } from 'next/server'
import { getPayload } from 'payload'

import { isLocale } from '@/content/site'

const sections = { cases: 'work', articles: 'journal' } as const

/**
 * Entry point for the admin's Preview button and Live Preview iframe. Access is granted by the
 * editor's Payload session cookie, so no preview secret ever appears in a URL.
 */
export async function GET(request: NextRequest) {
  const { searchParams } = request.nextUrl
  const collection = searchParams.get('collection') as keyof typeof sections | null
  const locale = searchParams.get('locale') || 'en'
  const slug = searchParams.get('slug')

  if (!collection || !(collection in sections) || !isLocale(locale)) return NextResponse.json({ message: 'Invalid preview request.' }, { status: 400 })

  const payload = await getPayload({ config })
  const { user } = await payload.auth({ headers: request.headers })
  if (!user) return new NextResponse('Sign in to the DIOXOID admin to preview drafts.', { status: 401 })

  const preview = await draftMode()
  preview.enable()
  // A brand-new document has no slug until the title is typed — show the index meanwhile.
  const path = `/${locale}/${sections[collection]}${slug ? `/${encodeURIComponent(slug)}` : ''}`
  return NextResponse.redirect(new URL(path, request.url))
}
