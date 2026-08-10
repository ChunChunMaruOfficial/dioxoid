import { notFound } from 'next/navigation'
import { LegalPage } from '@/components/LegalPage'
import { isLocale } from '@/content/site'

export default async function Privacy({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params; if (!isLocale(lang)) notFound()
  const russian = [
    { heading: 'Какие данные мы получаем', body: 'Когда вы обращаетесь в DIOXOID, мы получаем данные из формы: имя, адрес электронной почты, компанию, должность и сообщение. Мы также обрабатываем стандартные технические данные запроса, необходимые для безопасности и стабильной работы сайта.' },
    { heading: 'Как мы используем данные', body: 'Мы используем информацию из обращения, чтобы ответить вам, оценить возможный проект и сохранить историю деловой переписки. Рассылка отправляется только после явного согласия, которое можно отозвать в любое время.' },
    { heading: 'Хранение и передача', body: 'Мы храним деловые обращения только столько, сколько разумно необходимо для коммуникации, выполнения юридических обязанностей и обеспечения безопасности. Мы не продаём персональные данные. Поставщики инфраструктуры и электронной почты обрабатывают ограниченный объём данных от нашего имени на основании соответствующих договоров.' },
    { heading: 'Ваши права', body: 'Вы можете запросить доступ, исправление или удаление персональных данных по адресу hello@dioxoid.com. Мы проверим запрос и ответим в срок, установленный применимым законодательством.' },
  ]
  return <LegalPage locale={lang} title={lang === 'ru' ? 'Политика конфиденциальности' : 'Privacy policy'} sections={lang === 'ru' ? russian : [
    { heading: 'Information we receive', body: 'When you contact DIOXOID, we receive the information you provide in the form, including your name, email address, company, role and message. We also receive ordinary technical request data needed to keep the website secure and reliable.' },
    { heading: 'How we use it', body: 'We use enquiry information to respond, assess a potential engagement and maintain a record of business correspondence. Newsletter messages are sent only when you explicitly opt in, and you may withdraw that choice at any time.' },
    { heading: 'Retention and sharing', body: 'We retain business enquiries only as long as reasonably necessary for communication, legal obligations and security. We do not sell personal information. Infrastructure and email providers process limited data on our behalf under appropriate contractual safeguards.' },
    { heading: 'Your choices', body: 'You may request access, correction or deletion of your personal information by emailing hello@dioxoid.com. We will verify and respond to eligible requests within the period required by applicable law.' },
  ]} />
}
