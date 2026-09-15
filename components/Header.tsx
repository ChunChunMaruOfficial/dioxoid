'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { Fragment, useEffect, useState } from 'react'

import type { Locale } from '@/content/site'
import type { FooterData, NavigationData } from '@/lib/cms'
import { getUI } from '@/content/ui'
import { Logo } from '@/components/Logo'
import { isExternal, localizeHref } from '@/lib/links'

// The logo intro plays once per visit, not again when the header remounts (e.g. on a language switch).
let introPlayed = false

/** Replays the logo animation on mouse hover — unless it is still running. */
function waveLogo(event: React.PointerEvent<HTMLAnchorElement>) {
  if (event.pointerType !== 'mouse') return
  const logo = event.currentTarget.querySelector('.logo')
  if (!logo || logo.getAnimations({ subtree: true }).some((animation) => animation.playState === 'running')) return
  logo.classList.remove('logoIntro', 'logoWave')
  void logo.getBoundingClientRect()
  logo.classList.add('logoWave')
}

export function Header({ locale, navigation, contact }: { locale: Locale; navigation: NavigationData; contact: FooterData }) {
  const pathname = usePathname()
  const [open, setOpen] = useState(false)
  const [intro] = useState(() => !introPlayed)
  useEffect(() => { introPlayed = true }, [])
  const t = getUI(locale)
  const hrefFor = (href: string) => localizeHref(locale, href)
  const addressLines = contact.address.split('\n').filter(Boolean)

  useEffect(() => {
    document.body.dataset.menuOpen = open ? 'true' : 'false'
    document.documentElement.lang = locale
    return () => { delete document.body.dataset.menuOpen }
  }, [locale, open])

  // Anchor the CTA's orange fill to the cursor: it grows from where the pointer enters and retracts to where it leaves.
  const trackFill = (event: React.PointerEvent<HTMLAnchorElement>) => {
    const button = event.currentTarget
    const rect = button.getBoundingClientRect()
    const x = event.clientX - rect.left
    const y = event.clientY - rect.top
    const reach = Math.hypot(Math.max(x, rect.width - x), Math.max(y, rect.height - y))
    button.style.setProperty('--fill-x', `${x}px`)
    button.style.setProperty('--fill-y', `${y}px`)
    button.style.setProperty('--fill-d', `${Math.ceil(reach * 2) + 2}px`)
  }

  const swapLocale = locale === 'en' ? 'ru' : 'en'
  const localePath = pathname.replace(/^\/(en|ru|de|es|pl)(?=\/|$)/, `/${swapLocale}`)
  const isCurrentRoute = (href: string) => {
    if (isExternal(href)) return false
    const target = hrefFor(href)
    return pathname === target || (href !== '/' && pathname.startsWith(`${target}/`))
  }

  return (
    <>
      <header className="siteHeader">
        <nav className="desktopNav" aria-label={locale === 'ru' ? 'Основная навигация' : 'Primary navigation'}>
          {navigation.items.map((item) => <Link key={item.href} className={isCurrentRoute(item.href) ? 'active' : undefined} aria-current={isCurrentRoute(item.href) ? 'page' : undefined} href={hrefFor(item.href)}>{item.label}</Link>)}
        </nav>
        <Link className="wordmark" href={`/${locale}`} aria-label={t.nav.homeLabel} onPointerEnter={waveLogo}><Logo label={contact.siteName} className={intro ? 'logoIntro' : undefined} /></Link>
        <div className="headerActions">
          <Link className="languageSwitch" href={localePath} aria-label={locale === 'ru' ? 'Переключить на английский' : 'Switch to Russian'}>
            <span className={locale === 'en' ? 'active' : undefined}>EN</span><span className="separator" aria-hidden>/</span><span className={locale === 'ru' ? 'active' : undefined}>RU</span>
          </Link>
          <Link className="button buttonDark headerCta" href={`/${locale}/contact`} onPointerEnter={trackFill} onPointerLeave={trackFill}>{t.nav.talk}</Link>
          <button className="menuButton" type="button" aria-label={open ? t.nav.closeMenu : t.nav.openMenu} aria-expanded={open} onClick={() => setOpen(!open)}>
            <span /><span />
          </button>
        </div>
      </header>
      <div className={`menuOverlay ${open ? 'isOpen' : ''}`} aria-hidden={!open}>
        <div className="menuTop">
          <Link className="wordmark" href={`/${locale}`} aria-label={t.nav.homeLabel} onClick={() => setOpen(false)}><Logo label={contact.siteName} /></Link>
          <Link className="menuLanguage" href={localePath} aria-label={locale === 'ru' ? 'Переключить на английский' : 'Switch to Russian'}><b className={locale === 'en' ? 'active' : undefined}>EN</b><span>/</span><b className={locale === 'ru' ? 'active' : undefined}>RU</b></Link>
          <button className="menuClose" type="button" onClick={() => setOpen(false)} aria-label={t.nav.closeMenu}><span /><span /></button>
        </div>
        <nav className="menuLinks" aria-label={locale === 'ru' ? 'Навигация меню' : 'Menu navigation'}>
          {navigation.items.map((item, index) => <Link key={item.href} className={`menuLink menuLink${index + 1}${isCurrentRoute(item.href) ? ' isActive' : ''}`} aria-current={isCurrentRoute(item.href) ? 'page' : undefined} href={hrefFor(item.href)} onClick={() => setOpen(false)}><small>{String(index + 1).padStart(2, '0')}</small>{item.label}</Link>)}
        </nav>
        <div className="menuMeta"><address><a href={`https://maps.google.com/?q=${encodeURIComponent(addressLines.join(', '))}`} target="_blank" rel="noreferrer">{addressLines.map((line, index) => <span key={line}>{index > 0 && <br />}{line}</span>)}</a></address><div><a href={`mailto:${contact.email}?subject=${encodeURIComponent(t.nav.mailSubject)}&body=${encodeURIComponent(t.nav.mailBody)}`}>{contact.email}</a><a href={`tel:${contact.phone.replace(/[^+\d]/g, '')}`}>{contact.phone}</a></div></div>
        <Link className="menuCta" href={`/${locale}/contact`} onClick={() => setOpen(false)}>{t.nav.talk}</Link>
        <div className="menuSocial">{contact.socialLinks.map((item, index) => <Fragment key={item.label}>{index > 0 && <><i /> </>}<a href={item.url} target="_blank" rel="noreferrer">{item.label}</a></Fragment>)}</div>
      </div>
    </>
  )
}
