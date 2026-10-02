'use client'

import Link from 'next/link'
import { useEffect, useState } from 'react'

import type { Locale } from '@/content/site'
import { getUI } from '@/content/ui'

/** Bump when the policy changes materially: visitors who accepted an older version see the notice again. */
const NOTICE_VERSION = '2026-10-02'
const KEY = 'dioxoid.notice'

function stored(): string | null {
  try { return window.localStorage.getItem(KEY) } catch { return null }
}

/**
 * The notice every visitor sees once: the site stores nothing but this answer, so there is a single
 * “OK” and no preference panel. The answer lives in local storage — it never reaches the server.
 */
export function ConsentNotice({ locale }: { locale: Locale }) {
  // Rendered after mount only: the server cannot know whether this visitor has already accepted.
  const [open, setOpen] = useState(false)
  const t = getUI(locale).notice

  useEffect(() => {
    if (stored() === NOTICE_VERSION) return
    const timer = window.setTimeout(() => setOpen(true), 600)
    return () => window.clearTimeout(timer)
  }, [])

  const accept = () => {
    try { window.localStorage.setItem(KEY, NOTICE_VERSION) } catch { /* private mode: the notice returns next visit */ }
    setOpen(false)
  }

  if (!open) return null
  return <div className="notice" role="region" aria-label={t.label}>
    <p>{t.text} <Link href={`/${locale}/privacy`}>{t.link}</Link>{t.after}</p>
    <button type="button" className="noticeOk" onClick={accept}>{t.accept}</button>
  </div>
}
