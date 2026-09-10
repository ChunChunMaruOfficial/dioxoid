import Link from 'next/link'

import type { Locale } from '@/content/site'
import { getFooter } from '@/lib/cms'
import { getUI } from '@/content/ui'

export async function ClosingFooter({ locale, compact = false }: { locale: Locale; compact?: boolean }) {
  const content = await getFooter(locale)
  const t = getUI(locale)
  const phoneHref = content.phone.replace(/[^+\d]/g, '')
  const address = locale === 'ru' ? 'ул. Веры Хоружей, 6А, офис 4А\nМинск 220100, Беларусь' : content.address
  return (
    <section className={`closing ${compact ? 'closingCompact' : ''}`}>
      {!compact && <hr className="closingDivider" />}
      {!compact && <div className="closingCta"><p>{t.footer.idea}</p><Link href={`/${locale}/contact`}><span className="arrow" aria-hidden><svg viewBox="0 0 118 58.03" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M4 29.0151L84 29.0151M79 4.01514L114 29.0151L79 54.0151" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="8" /></svg></span><b>{t.footer.build}</b></Link></div>}
      {!compact && <div className="directContacts"><a href={`mailto:${content.email}`}>{content.email}</a><span /><a href={`tel:${phoneHref}`}>{content.phone}</a></div>}
      <footer className="footer shell">
        <div className="footerGrid">
          <div className="footerBrand"><strong>DIOXOID</strong><p>{locale === 'ru' ? t.footer.description : content.description}</p>{content.availability && <p className="availability"><i /> {t.footer.available}</p>}<address>{address.split('\n').map((line) => <span key={line}>{line}<br /></span>)}</address><div className="footerSocial">{(content.socialLinks.length ? content.socialLinks : [{ label: 'LinkedIn', url: 'https://linkedin.com' }, { label: 'GitHub', url: 'https://github.com' }, { label: 'Instagram', url: 'https://instagram.com' }]).map((item) => <a key={item.label} href={item.url} target="_blank" rel="noreferrer">{item.label}</a>)}</div></div>
          <FooterColumn title={t.footer.navigation} links={[[`/${locale}`, t.footer.home], [`/${locale}/work`, t.nav.work], [`/${locale}/journal`, t.nav.journal], [`/${locale}/contact`, t.nav.contact]]} />
          <FooterColumn title={t.footer.services} links={[[`/${locale}/contact`, locale === 'ru' ? 'Разработка MVP' : 'MVP development'], [`/${locale}/contact`, locale === 'ru' ? 'Продуктовая разработка' : 'Product engineering'], [`/${locale}/contact`, locale === 'ru' ? 'ИИ и автоматизация' : 'AI and automation'], [`/${locale}/contact`, locale === 'ru' ? 'Поддержка и развитие' : 'Support and maintenance']]} />
          <FooterColumn title={t.footer.legal} links={[[`/${locale}/privacy`, t.footer.privacy], [`/${locale}/terms`, t.footer.terms], [`/${locale}/cookies`, t.footer.cookies]]} />
        </div>
        <div className="copyright"><span>{t.footer.copyright}</span><span>{locale.toUpperCase()} / RU</span></div>
      </footer>
    </section>
  )
}

function FooterColumn({ title, links }: { title: string; links: string[][] }) {
  return <div className="footerColumn"><strong>{title}</strong>{links.map(([href, label]) => <Link key={label} href={href}>{label}</Link>)}</div>
}
