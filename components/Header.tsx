'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useEffect, useState } from 'react'

import type { Locale } from '@/content/site'
import type { NavigationData } from '@/lib/cms'
import { getUI } from '@/content/ui'

export function Header({ locale, navigation }: { locale: Locale; navigation: NavigationData }) {
  const pathname = usePathname()
  const [open, setOpen] = useState(false)
  const t = getUI(locale)
  const labelFor = (href: string, fallback: string) => href === '/work' ? t.nav.work : href === '/journal' ? t.nav.journal : href === '/contact' ? t.nav.contact : fallback

  useEffect(() => {
    document.body.dataset.menuOpen = open ? 'true' : 'false'
    document.documentElement.lang = locale
    return () => { delete document.body.dataset.menuOpen }
  }, [locale, open])

  const swapLocale = locale === 'en' ? 'ru' : 'en'
  const localePath = pathname.replace(/^\/(en|ru|de|es|pl)(?=\/|$)/, `/${swapLocale}`)
  const isCurrentRoute = (href: string) => {
    const target = `/${locale}${href}`
    return pathname === target || pathname.startsWith(`${target}/`)
  }

  return (
    <>
      <header className="siteHeader">
        <nav className="desktopNav" aria-label={locale === 'ru' ? 'Основная навигация' : 'Primary navigation'}>
          {navigation.items.map((item) => <Link key={item.href} className={isCurrentRoute(item.href) ? 'active' : undefined} aria-current={isCurrentRoute(item.href) ? 'page' : undefined} href={`/${locale}${item.href}`}>{labelFor(item.href, item.label)}</Link>)}
        </nav>
        <Link className="wordmark" href={`/${locale}`} aria-label={t.nav.homeLabel}>DIOXOID</Link>
        <div className="headerActions">
          <Link className="languageSwitch" href={localePath} aria-label={locale === 'ru' ? 'Переключить на английский' : 'Switch to Russian'}>
            <span className={locale === 'en' ? 'active' : undefined}>EN</span><span>/</span><span className={locale === 'ru' ? 'active' : undefined}>RU</span>
          </Link>
          <Link className="button buttonDark headerCta" href={`/${locale}/contact`}>{t.nav.talk}</Link>
          <button className="menuButton" type="button" aria-label={open ? t.nav.closeMenu : t.nav.openMenu} aria-expanded={open} onClick={() => setOpen(!open)}>
            <span /><span />
          </button>
        </div>
      </header>
      <div className={`menuOverlay ${open ? 'isOpen' : ''}`} aria-hidden={!open}>
        <div className="menuTop">
          <Link className="wordmark" href={`/${locale}`} onClick={() => setOpen(false)}>DIOXOID</Link>
          <Link className="menuLanguage" href={localePath} aria-label={locale === 'ru' ? 'Переключить на английский' : 'Switch to Russian'}><b className={locale === 'en' ? 'active' : undefined}>EN</b><span>/</span><b className={locale === 'ru' ? 'active' : undefined}>RU</b></Link>
          <button className="menuClose" type="button" onClick={() => setOpen(false)} aria-label={t.nav.closeMenu}><span /><span /></button>
        </div>
        <nav className="menuLinks" aria-label={locale === 'ru' ? 'Навигация меню' : 'Menu navigation'}>
          {navigation.items.map((item, index) => <Link key={item.href} className={`menuLink menuLink${index + 1}${isCurrentRoute(item.href) ? ' isActive' : ''}`} aria-current={isCurrentRoute(item.href) ? 'page' : undefined} href={`/${locale}${item.href}`} onClick={() => setOpen(false)}><small>{String(index + 1).padStart(2, '0')}</small>{labelFor(item.href, item.label)}</Link>)}
        </nav>
        <div className="menuMeta"><div><a href="mailto:hello@dioxoid.com?subject=Project%20enquiry&body=Hi%20team%2C%0A%0AI%20have%20a%20project%20idea%20I%27d%20like%20to%20discuss%3A">hello@dioxoid.com</a><a href="tel:+375291809526">+375 (29) 180-95-26</a></div><address><a href="https://maps.google.com/?q=Vera+Khoruzhey+6A+Minsk+Belarus" target="_blank" rel="noreferrer">{locale === 'ru' ? <>ул. Веры Хоружей, 6А, офис 4А<br />Минск 220100, Беларусь</> : <>Vera Khoruzhey 6A, office 4A<br />Minsk 220100, Belarus</>}</a></address></div>
        <div className="menuSocial"><a href="https://linkedin.com" target="_blank" rel="noreferrer">LinkedIn</a><i /> <a href="https://github.com" target="_blank" rel="noreferrer">GitHub</a><i /> <a href="https://instagram.com" target="_blank" rel="noreferrer">Instagram</a></div>
      </div>
    </>
  )
}
