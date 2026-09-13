import type { Locale } from '@/content/site'

export const isExternal = (href: string) => /^[a-z][a-z\d+.-]*:/i.test(href)

/** CMS links are stored without the language (/work) so one menu serves every locale. */
export const localizeHref = (locale: Locale, href: string) => (isExternal(href) || href.startsWith('#') ? href : `/${locale}${href === '/' ? '' : href}`)
