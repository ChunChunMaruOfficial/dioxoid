import type { Metadata } from 'next'
import localFont from 'next/font/local'

import { OverscrollColor } from '@/components/OverscrollColor'
import { SmoothScroll } from '@/components/SmoothScroll'

import '../globals.scss'

const manrope = localFont({
  src: [
    { path: '../fonts/manrope-latin.woff2', weight: '200 800', style: 'normal' },
    { path: '../fonts/manrope-latin-ext.woff2', weight: '200 800', style: 'normal' },
    { path: '../fonts/manrope-cyrillic.woff2', weight: '200 800', style: 'normal' },
  ],
  variable: '--font-body', display: 'swap',
})
const unbounded = localFont({
  src: [
    { path: '../fonts/unbounded-latin.woff2', weight: '200 900', style: 'normal' },
    { path: '../fonts/unbounded-latin-ext.woff2', weight: '200 900', style: 'normal' },
    { path: '../fonts/unbounded-cyrillic.woff2', weight: '200 900', style: 'normal' },
  ],
  variable: '--font-display', display: 'swap',
})
const clashDisplay = localFont({
  src: [
    { path: '../fonts/clash-display-400.woff2', weight: '400', style: 'normal' },
    { path: '../fonts/clash-display-500.woff2', weight: '500', style: 'normal' },
    { path: '../fonts/clash-display-600.woff2', weight: '600', style: 'normal' },
    { path: '../fonts/clash-display-700.woff2', weight: '700', style: 'normal' },
  ],
  variable: '--font-clash', display: 'swap',
})

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SERVER_URL || 'https://dioxoid.com'),
  title: { default: 'DIOXOID — Digital product studio', template: '%s — DIOXOID' },
  description: 'DIOXOID designs, builds and supports digital products—from validated MVPs to operational platforms.',
  openGraph: { siteName: 'DIOXOID', type: 'website' },
}

export default function FrontendLayout({ children }: { children: React.ReactNode }) {
  return <html lang="en" className={`${manrope.variable} ${unbounded.variable} ${clashDisplay.variable}`} data-scroll-behavior="smooth"><body><a href="#main" className="skip-link">Skip to main content</a><SmoothScroll /><OverscrollColor />{children}</body></html>
}
