'use server'

import nodemailer from 'nodemailer'
import { headers } from 'next/headers'
import { getPayload } from 'payload'
import { z } from 'zod'

import config from '@payload-config'
import type { Locale } from '@/content/site'
import { getFooter, getReplyEmail } from '@/lib/cms'
import { renderReplyEmail } from '@/lib/replyEmail'

export type ContactState = { status: 'idle' | 'success' | 'error'; message: string; fields?: Record<string, string> }

const schema = z.object({
  firstName: z.string().trim().min(2, 'Enter your first name').max(80),
  lastName: z.string().trim().min(2, 'Enter your last name').max(80),
  email: z.email('Enter a valid email address'),
  company: z.string().trim().min(2, 'Enter your company').max(120),
  title: z.string().trim().max(120).optional(),
  message: z.string().trim().min(20, 'Please add a little more detail').max(5000),
  newsletter: z.boolean(),
  locale: z.enum(['en', 'ru']),
  website: z.string().max(0),
})

export async function submitContact(_: ContactState, formData: FormData): Promise<ContactState> {
  const fields = Object.fromEntries(['firstName', 'lastName', 'email', 'company', 'title', 'message'].map((key) => [key, String(formData.get(key) || '')]))
  const isRussian = formData.get('locale') === 'ru'
  const thanks = isRussian ? 'Спасибо. Мы ответим в течение одного рабочего дня.' : 'Thank you. We will reply within one business day.'
  // Bots fill the hidden field; pretend it worked so they don't retry.
  if (String(formData.get('website') || '')) return { status: 'success', message: thanks }
  const { email: siteEmail } = await getFooter(isRussian ? 'ru' : 'en')
  const unavailable = isRussian ? `Сервис отправки временно недоступен. Напишите нам на ${siteEmail}.` : `Message delivery is temporarily unavailable. Please email ${siteEmail}.`
  const parsed = schema.safeParse({ ...fields, newsletter: formData.get('newsletter') === 'on', locale: formData.get('locale'), website: String(formData.get('website') || '') })
  if (!parsed.success) return { status: 'error', message: isRussian ? 'Проверьте обязательные поля и добавьте больше деталей.' : (parsed.error.issues[0]?.message || 'Please check the form.'), fields }

  let stored = false
  try {
    const requestHeaders = await headers()
    const forwardedFor = requestHeaders.get('x-forwarded-for')?.split(',')[0]?.trim()
    const payload = await getPayload({ config })
    const recent = await payload.find({
      collection: 'contact-requests',
      where: { and: [{ email: { equals: parsed.data.email } }, { createdAt: { greater_than: new Date(Date.now() - 10 * 60 * 1000).toISOString() } }] },
      limit: 1,
      depth: 0,
      overrideAccess: true,
    })
    if (recent.totalDocs > 0) return { status: 'error', message: isRussian ? 'Мы уже получили недавнее сообщение с этого адреса. Пожалуйста, подождите несколько минут.' : 'We already received a recent message from this email. Please wait a few minutes before sending another.', fields }
    const { website: _honeypot, ...contactData } = parsed.data
    void _honeypot
    await payload.create({
      collection: 'contact-requests',
      data: { ...contactData, status: 'new', ...(forwardedFor ? { sourceIp: forwardedFor } : {}) },
      overrideAccess: true,
    })
    stored = true
  } catch (error) {
    // Still try email below; only fail the submission if neither channel worked.
    console.error('Contact request could not be stored', error)
  }

  const { SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASSWORD, SMTP_FROM, CONTACT_TO_EMAIL } = process.env
  if (SMTP_HOST && SMTP_USER && SMTP_PASSWORD) {
    const transport = nodemailer.createTransport({ host: SMTP_HOST, port: Number(SMTP_PORT || 587), secure: Number(SMTP_PORT) === 465, auth: { user: SMTP_USER, pass: SMTP_PASSWORD }, disableFileAccess: true, disableUrlAccess: true })
    const from = SMTP_FROM || SMTP_USER
    try {
      await transport.sendMail({
        from,
        to: CONTACT_TO_EMAIL || siteEmail,
        replyTo: parsed.data.email,
        subject: `New DIOXOID enquiry from ${parsed.data.firstName} ${parsed.data.lastName}`,
        text: [`Name: ${parsed.data.firstName} ${parsed.data.lastName}`, `Email: ${parsed.data.email}`, `Company: ${parsed.data.company}`, `Title: ${parsed.data.title || '—'}`, `Newsletter: ${parsed.data.newsletter ? 'Yes' : 'No'}`, '', parsed.data.message].join('\n'),
      })
    } catch (error) {
      console.error('Contact notification email failed', error)
      if (!stored) return { status: 'error', message: unavailable, fields }
    }
    await sendConfirmation(transport, from, parsed.data)
  } else if (!stored) {
    return { status: 'error', message: unavailable, fields }
  }
  return { status: 'success', message: thanks }
}

/** “We have received your enquiry” to the sender, with the text from Site settings → Enquiries. Never fails the submission. */
async function sendConfirmation(transport: nodemailer.Transporter, from: string, data: { firstName: string; email: string; message: string; locale: Locale }) {
  try {
    const [reply, footer] = await Promise.all([getReplyEmail(data.locale), getFooter(data.locale)])
    if (!reply.enabled) return
    const email = renderReplyEmail({ locale: data.locale, subject: reply.subject, body: reply.body, name: data.firstName, message: data.message, contacts: footer })
    await transport.sendMail({ from, to: data.email, replyTo: footer.email, subject: email.subject, text: email.text, html: email.html })
  } catch (error) {
    console.error('Contact confirmation email failed', error)
  }
}
