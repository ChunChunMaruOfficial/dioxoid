'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'

/** Link to the home page; on the home page itself it glides back up to the hero instead. */
export function HomeLink({ href, className, label, children }: { href: string; className?: string; label?: string; children: React.ReactNode }) {
  const pathname = usePathname()
  const onClick = (event: React.MouseEvent<HTMLAnchorElement>) => {
    if (pathname.replace(/\/$/, '') !== href || event.metaKey || event.ctrlKey || event.shiftKey || event.button !== 0) return
    event.preventDefault()
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    window.scrollTo({ top: 0, behavior: reduced ? 'instant' : 'smooth' })
  }
  return <Link className={className} href={href} aria-label={label} onClick={onClick}>{children}</Link>
}
