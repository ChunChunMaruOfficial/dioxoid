import Link from 'next/link'

import type { Locale } from '@/content/site'
import { getFooter, getNavigation } from '@/lib/cms'
import { getUI } from '@/content/ui'
import { localizeHref } from '@/lib/links'

export async function ClosingFooter({ locale, compact = false }: { locale: Locale; compact?: boolean }) {
  const [content, navigation] = await Promise.all([getFooter(locale), getNavigation(locale)])
  const t = getUI(locale)
  const phoneHref = content.phone.replace(/[^+\d]/g, '')
  return (
    <section className={`closing ${compact ? 'closingCompact' : ''}`}>
      {!compact && <hr className="closingDivider" />}
      {!compact && <div className="closingCta"><p>{t.footer.idea}</p><Link href={`/${locale}/contact`}><span className="arrow" aria-hidden><svg viewBox="0 0 118 58.03" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M4 29.0151L84 29.0151M79 4.01514L114 29.0151L79 54.0151" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="8" /></svg></span><b>{t.footer.build}</b></Link></div>}
      {!compact && <div className="directContacts"><a href={`mailto:${content.email}`}>{content.email}</a><span /><a href={`tel:${phoneHref}`}>{content.phone}</a></div>}
      <footer className="footer shell">
        <div className="footerGrid">
          <div className="footerBrand"><strong>{content.siteName}</strong><p>{content.description}</p>{content.availability && <p className="availability"><i /> {t.footer.available}</p>}<address>{content.address.split('\n').filter(Boolean).map((line) => <span key={line}>{line}<br /></span>)}</address>{content.socialLinks.length > 0 && <div className="footerSocial">{content.socialLinks.map((item) => <a key={item.label} href={item.url} target="_blank" rel="noreferrer">{item.label}</a>)}</div>}</div>
          <FooterColumn title={t.footer.navigation} links={[[`/${locale}`, t.footer.home], ...navigation.items.map((item) => [localizeHref(locale, item.href), item.label])]} />
          {content.servicesLinks.length > 0 && <FooterColumn title={t.footer.services} links={content.servicesLinks.map((item) => [localizeHref(locale, item.href), item.label])} />}
          <FooterColumn title={t.footer.legal} links={[[`/${locale}/privacy`, t.footer.privacy], [`/${locale}/terms`, t.footer.terms], [`/${locale}/cookies`, t.footer.cookies]]} />
        </div>
        <div className="copyright"><span>© {new Date().getFullYear()} {content.siteName}. {t.footer.rights}</span><span>EN / RU</span></div>
      </footer>
    </section>
  )
}

function FooterColumn({ title, links }: { title: string; links: string[][] }) {
  return <div className="footerColumn"><strong>{title}</strong>{links.map(([href, label]) => <Link key={label} href={href}>{label}</Link>)}</div>
}
