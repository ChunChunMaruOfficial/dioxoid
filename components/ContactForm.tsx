'use client'

import { useActionState } from 'react'

import { submitContact, type ContactState } from '@/app/(frontend)/[lang]/contact/actions'
import type { Locale } from '@/content/site'
import { getUI } from '@/content/ui'

const initialState: ContactState = { status: 'idle', message: '' }

export function ContactForm({ locale }: { locale: Locale }) {
  const [state, action, pending] = useActionState(submitContact, initialState)
  const t = getUI(locale)
  if (state.status === 'success') return <div className="formSuccess" role="status"><span>✓</span><h2>{t.contact.received}</h2><p>{state.message}</p></div>
  return <form id="contactForm" className="contactForm" action={action} noValidate>
    <input type="hidden" name="locale" value={locale} />
    <div className="formRow"><Field name="firstName" label={t.contact.first} placeholder={locale === 'ru' ? 'например, Александр' : 'e.g. Alexander'} value={state.fields?.firstName} /><Field name="lastName" label={t.contact.last} placeholder={locale === 'ru' ? 'например, Ковалёв' : 'e.g. Kovalev'} value={state.fields?.lastName} /></div>
    <Field name="email" label="Email" placeholder={locale === 'ru' ? 'например, alexander@example.com' : 'e.g. alexander@example.com'} type="email" value={state.fields?.email} />
    <div className="formRow"><Field name="company" label={t.contact.company} placeholder={locale === 'ru' ? 'например, Dioxoid Corp' : 'e.g. Dioxoid Corp'} value={state.fields?.company} /><Field name="title" label={t.contact.role} placeholder={locale === 'ru' ? 'например, продакт-менеджер' : 'e.g. Product Manager'} value={state.fields?.title} /></div>
    <label className="field"><span>{t.contact.help}</span><textarea name="message" rows={5} defaultValue={state.fields?.message} placeholder={t.contact.messagePlaceholder} required /></label>
    <input className="honeypot" name="website" tabIndex={-1} autoComplete="off" aria-hidden />
    <label className="consent"><input type="checkbox" name="newsletter" /><span>{t.contact.newsletter}</span></label>
    {state.status === 'error' && <p className="formError" role="alert">{state.message}</p>}
    <button className="submitButton" type="submit" disabled={pending}>{pending ? t.contact.sending : t.contact.send}</button>
    <p className="privacyNote">{t.contact.privacy}</p>
  </form>
}

function Field({ name, label, placeholder, type = 'text', value }: { name: string; label: string; placeholder: string; type?: string; value?: string }) {
  return <label className="field"><span>{label}</span><input name={name} type={type} placeholder={placeholder} defaultValue={value} required={name !== 'title'} /></label>
}
