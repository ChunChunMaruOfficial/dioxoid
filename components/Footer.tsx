import Link from 'next/link'

import { HomeLink } from '@/components/HomeLink'
import { Logo } from '@/components/Logo'
import type { Locale } from '@/content/site'
import { getFooter, getNavigation } from '@/lib/cms'
import { getUI } from '@/content/ui'
import { localizeHref } from '@/lib/links'

export async function ClosingFooter({ locale, compact = false }: { locale: Locale; compact?: boolean }) {
  const [content, navigation] = await Promise.all([getFooter(locale), getNavigation(locale)])
  const t = getUI(locale)
  const phoneHref = content.phone.replace(/[^+\d]/g, '')
  const otherLocale = locale === 'ru' ? 'en' : 'ru'
  return (
    <section className={`closing ${compact ? 'closingCompact' : ''}`}>
      {!compact && <div className="closingCta"><p>{t.footer.idea}</p><Link href={`/${locale}/contact`}><span className="arrow" aria-hidden><svg viewBox="0 0 118 58.03" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M4 29.0151L111.5 29.0151M79 4.01514L114 29.0151L79 54.0151" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="8" /></svg><svg className="arrowThin" viewBox="0 0 17 10" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M0 5h16.4M12.8 0.5L16.6 5l-3.8 4.5" stroke="currentColor" strokeWidth="1.5" /></svg></span><b>{t.footer.build}</b></Link></div>}
      {!compact && <div className="directContacts"><a href={`mailto:${content.email}`}>{content.email}</a><span /><a href={`tel:${phoneHref}`}>{content.phone}</a></div>}
      <footer className="footer shell">
        <div className="footerGrid">
          <div className="footerBrand"><HomeLink className="footerLogo" href={`/${locale}`} label={t.nav.homeLabel}><Logo label={content.siteName} /></HomeLink><p>{content.description}</p>{content.availability && <p className="availability"><i /> {t.footer.available}</p>}<address>{content.address.split('\n').filter(Boolean).map((line) => <span key={line}>{line}<br /></span>)}</address>{content.socialLinks.length > 0 && <div className="footerSocial">{content.socialLinks.map((item) => <a key={item.label} href={item.url} target="_blank" rel="noreferrer">{item.label}</a>)}</div>}</div>
          <FooterColumn title={t.footer.navigation} links={[[`/${locale}`, t.footer.home], ...navigation.items.map((item) => [localizeHref(locale, item.href), item.label]), [`/${locale}/presentation`, t.footer.presentation]]} />
          {content.servicesLinks.length > 0 && <FooterColumn title={t.footer.services} links={content.servicesLinks.map((item) => [localizeHref(locale, item.href), item.label])} />}
          <FooterColumn title={t.footer.legal} links={[[`/${locale}/privacy`, t.footer.privacy], [`/${locale}/terms`, t.footer.terms], [`/${locale}/cookies`, t.footer.cookies]]} />
        </div>
        <div className="copyright"><span>© {new Date().getFullYear()} {content.siteName}<span className="rights">. {t.footer.rights}</span></span><span>{locale.toUpperCase()} / <Link href={`/${otherLocale}`} hrefLang={otherLocale}>{otherLocale.toUpperCase()}</Link></span></div>
      </footer>
    </section>
  )
}

function FooterColumn({ title, links }: { title: string; links: string[][] }) {
  return <div className="footerColumn"><strong>{title}</strong>{links.map(([href, label]) => <Link key={label} href={href}>{label}</Link>)}</div>
}
