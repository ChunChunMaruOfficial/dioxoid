'use client'

import Link from 'next/link'
import { useActionState, useEffect } from 'react'

import { submitContact, type ContactState } from '@/app/(frontend)/[lang]/contact/actions'
import type { Locale } from '@/content/site'
import { getUI } from '@/content/ui'

const initialState: ContactState = { status: 'idle', message: '' }

/** The contact page body: intro and form — once sent, only the “Message received” block stays. */
export function ContactForm({ locale, email }: { locale: Locale; email: string }) {
  const [state, action, pending] = useActionState(submitContact, initialState)
  const t = getUI(locale)
  const sent = state.status === 'success'
  // The page gets much shorter: bring the confirmation into view.
  useEffect(() => { if (sent) window.scrollTo({ top: 0 }) }, [sent])
  if (sent) return <section className="formSection formSectionDone"><div className="formSuccess" role="status"><span>✓</span><h2>{t.contact.received}</h2><p>{state.message}</p></div></section>
  return <>
    <section className="contactIntro shell"><h1>{t.contact.title}<br /><span>{t.contact.accent}</span></h1><p>{t.contact.intro} <a href={`mailto:${email}`}>{email}</a></p></section>
    <section className="formSection">
      <form id="contactForm" className="contactForm" action={action} noValidate>
        <input type="hidden" name="locale" value={locale} />
        <div className="formRow"><Field name="firstName" label={t.contact.first} placeholder={t.contact.firstPlaceholder} value={state.fields?.firstName} /><Field name="lastName" label={t.contact.last} placeholder={t.contact.lastPlaceholder} value={state.fields?.lastName} /></div>
        <Field name="email" label={t.contact.email} placeholder={t.contact.emailPlaceholder} type="email" value={state.fields?.email} />
        <div className="formRow"><Field name="company" label={t.contact.company} placeholder={t.contact.companyPlaceholder} value={state.fields?.company} /><Field name="title" label={t.contact.role} placeholder={t.contact.rolePlaceholder} value={state.fields?.title} /></div>
        <label className="field"><span>{t.contact.help}</span><textarea name="message" rows={5} defaultValue={state.fields?.message} placeholder={t.contact.messagePlaceholder} required /></label>
        <input className="honeypot" name="website" tabIndex={-1} autoComplete="off" aria-hidden />
        <label className="consent"><input type="checkbox" name="newsletter" /><span>{t.contact.newsletter}</span></label>
        {state.status === 'error' && <p className="formError" role="alert">{state.message}</p>}
        <button className="submitButton" type="submit" disabled={pending}>{pending ? t.contact.sending : t.contact.send}</button>
        <p className="privacyNote">{t.contact.privacy} <Link href={`/${locale}/privacy`}>{t.contact.privacyLink}</Link></p>
      </form>
    </section>
  </>
}

function Field({ name, label, placeholder, type = 'text', value }: { name: string; label: string; placeholder: string; type?: string; value?: string }) {
  return <label className="field"><span>{label}</span><input name={name} type={type} placeholder={placeholder} defaultValue={value} required={name !== 'title'} /></label>
}
