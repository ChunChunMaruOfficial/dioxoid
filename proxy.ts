import { NextRequest, NextResponse } from 'next/server'

// The one host search engines should index (canonical, hreflang and the sitemap all use it).
const CANONICAL = new URL(process.env.NEXT_PUBLIC_SERVER_URL || 'https://dioxoid.com')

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

export function proxy(request: NextRequest) {
  // www.dioxoid.com served the same pages as dioxoid.com: one permanent redirect so search engines see one site.
  // Only reads are redirected — a form posted on the www host keeps working instead of turning into a GET.
  const host = (request.headers.get('x-forwarded-host') || request.headers.get('host') || '').split(':')[0].toLowerCase()
  if (host === `www.${CANONICAL.hostname}` && (request.method === 'GET' || request.method === 'HEAD')) {
    const url = new URL(`${request.nextUrl.pathname}${request.nextUrl.search}`, CANONICAL.origin)
    return NextResponse.redirect(url, 301)
  }

  if (request.nextUrl.pathname !== '/') return NextResponse.next()
  const locale = prefersRussian(request) ? 'ru' : 'en'
  const url = request.nextUrl.clone()
  url.pathname = `/${locale}`
  return NextResponse.redirect(url)
}

// Every page and route, but never build assets or optimized images: they are only requested from pages
// that were already redirected to the canonical host.
export const config = {
  matcher: ['/((?!_next/static|_next/image).*)'],
}
