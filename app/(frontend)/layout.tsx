import type { Metadata } from 'next'
import localFont from 'next/font/local'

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

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SERVER_URL || 'https://dioxoid.com'),
  title: { default: 'DIOXOID — Digital product studio', template: '%s — DIOXOID' },
  description: 'DIOXOID designs, builds and supports digital products—from validated MVPs to operational platforms.',
  openGraph: { siteName: 'DIOXOID', type: 'website' },
}

export default function FrontendLayout({ children }: { children: React.ReactNode }) {
  return <html lang="en" className={`${manrope.variable} ${unbounded.variable}`} data-scroll-behavior="smooth"><body>{children}</body></html>
}
