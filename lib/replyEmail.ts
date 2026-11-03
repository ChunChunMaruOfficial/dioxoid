import { replyEmailLabels } from '@/content/email'
import type { Locale } from '@/content/site'

type Contacts = { siteName: string; email: string; phone: string; address: string }
type Input = { locale: Locale; subject: string; body: string; name: string; message: string; contacts: Contacts }

const escape = (value: string) => value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')
const font = "font-family:Arial,'Helvetica Neue',Helvetica,sans-serif;"

/**
 * The confirmation email for a contact-form sender: the CMS text (paragraphs separated by a blank line,
 * `{name}` → first name), a copy of their message and the studio's contacts. Plain tables and inline
 * styles, so it reads the same in every mail client; a text part goes along with it.
 */
export function renderReplyEmail({ locale, subject, body, name, message, contacts }: Input) {
  const text = body.replace(/\{name\}/g, name).trim()
  const paragraphs = text.split(/\n\s*\n/).map((paragraph) => paragraph.trim()).filter(Boolean)
  const footer = [contacts.email, contacts.phone].filter(Boolean)
  const addressLines = contacts.address.split('\n').map((line) => line.trim()).filter(Boolean)
  const label = replyEmailLabels[locale].message

  const html = `<!doctype html>
<html lang="${locale}">
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>${escape(subject)}</title></head>
<body style="margin:0;padding:0;background:#f5f5e9;">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background:#f5f5e9;">
  <tr><td align="center" style="padding:40px 16px;">
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="max-width:560px;background:#ffffff;border-radius:24px;">
      <tr><td style="padding:36px 40px 0;${font}font-size:20px;font-weight:700;letter-spacing:2px;color:#15141a;">${escape(contacts.siteName)}</td></tr>
      <tr><td style="padding:28px 40px 8px;${font}font-size:16px;line-height:1.6;color:#15141a;">
        ${paragraphs.map((paragraph) => `<p style="margin:0 0 16px;">${escape(paragraph).replace(/\n/g, '<br>')}</p>`).join('\n        ')}
      </td></tr>
      <tr><td style="padding:8px 40px 40px;">
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background:#f5f5e9;border-left:3px solid #e9631a;border-radius:4px;">
          <tr><td style="padding:14px 18px;${font}font-size:14px;line-height:1.6;color:#5d5b64;">
            <div style="margin:0 0 6px;font-weight:700;color:#15141a;">${escape(label)}</div>
            ${escape(message).replace(/\n/g, '<br>')}
          </td></tr>
        </table>
      </td></tr>
    </table>
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="max-width:560px;">
      <tr><td align="center" style="padding:20px 40px 0;${font}font-size:12px;line-height:1.7;color:#8b8890;">
        ${escape(footer.join(' · '))}${addressLines.length ? `<br>${addressLines.map(escape).join(', ')}` : ''}
      </td></tr>
    </table>
  </td></tr>
</table>
</body>
</html>`

  const plain = [text, '', '—', `${label}:`, message, '', contacts.siteName, ...footer, ...addressLines].join('\n')
  return { subject, html, text: plain }
}
