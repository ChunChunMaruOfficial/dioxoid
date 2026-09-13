import { draftMode } from 'next/headers'
import { NextRequest, NextResponse } from 'next/server'

export async function GET(request: NextRequest) {
  const preview = await draftMode()
  preview.disable()
  const path = request.nextUrl.searchParams.get('path') || ''
  // Only same-site paths — never an open redirect.
  const target = /^\/(?![/\\])/.test(path) ? path : '/en'
  return NextResponse.redirect(new URL(target, request.url))
}
