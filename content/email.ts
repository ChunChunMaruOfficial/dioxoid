import type { Locale } from './site'

/**
 * The confirmation email a visitor receives after sending the contact form — the defaults for
 * Site settings → Enquiries. `{name}` is replaced with the sender's first name.
 */
export const replyEmailDefaults: Record<Locale, { subject: string; body: string }> = {
  en: {
    subject: 'We have received your enquiry',
    body: 'Hello, {name}!\n\nThank you for contacting DIOXOID. We have received your enquiry, and our managers are already reviewing it.\n\nWe usually reply within one business day. If you would like to add something, simply reply to this email.\n\nKind regards,\nThe DIOXOID team',
  },
  ru: {
    subject: 'Мы получили вашу заявку',
    body: 'Здравствуйте, {name}!\n\nСпасибо, что обратились в DIOXOID. Мы получили вашу заявку, и наши менеджеры уже её рассматривают.\n\nОбычно мы отвечаем в течение одного рабочего дня. Если хотите что-то добавить, просто ответьте на это письмо.\n\nС уважением,\nкоманда DIOXOID',
  },
}

/** Labels inside the email that are not edited in the CMS. */
export const replyEmailLabels: Record<Locale, { message: string }> = {
  en: { message: 'Your message' },
  ru: { message: 'Ваше сообщение' },
}
