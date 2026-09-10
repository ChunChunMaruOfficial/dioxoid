import { NextRequest, NextResponse } from 'next/server'

// Russian-speaking / CIS regions that should land on the Russian version.
// Everything else falls back to English. Adjust this list as needed.
const RU_COUNTRIES = new Set(['RU', 'BY', 'KZ', 'KG', 'TJ', 'UZ', 'AM', 'AZ', 'MD', 'TM'])

function prefersRussian(request: NextRequest): boolean {
  // 1. Edge geo — Vercel adds this header on every request, no geolocation prompt.
  const country =
    request.headers.get('x-vercel-ip-country') ||
    request.headers.get('cf-ipcountry') ||
    ''
  if (country) return RU_COUNTRIES.has(country.toUpperCase())

  // 2. Local dev / unknown edge: fall back to the browser's language preference.
  const accept = request.headers.get('accept-language')?.toLowerCase() || ''
  return /(^|[,;\s])ru\b/.test(accept)
}

export function middleware(request: NextRequest) {
  const locale = prefersRussian(request) ? 'ru' : 'en'
  const url = request.nextUrl.clone()
  url.pathname = `/${locale}`
  return NextResponse.redirect(url)
}

// Only run on the bare root — never touch localized pages, the Payload admin,
// API routes, static assets or files with an extension.
export const config = {
  matcher: '/',
}
