import { processSteps, type Locale } from './site'

export type ProcessStep = { number: string; title: string; body: string; deliverables: string[] }
export type HomeData = {
  hero: { lineA: string; accent: string; lineB: string }
  stats: Array<{ label: string; value: string }>
  featuredText: string
  processSteps: ProcessStep[]
  seo: { title?: string; description?: string }
}

const en: HomeData = {
  hero: { lineA: 'Products,', accent: 'not', lineB: 'not websites' },
  stats: [{ label: 'Since', value: '2019' }, { label: 'Projects', value: '60+' }, { label: 'MVP launch', value: '6 weeks' }, { label: 'Still with us', value: '80%' }],
  featuredText: 'Products we designed, built and still maintain.',
  processSteps,
  seo: { title: 'DIOXOID — Digital product studio', description: 'DIOXOID designs, builds and supports digital products—from validated MVPs to operational platforms.' },
}

const ruSteps = [
  { title: 'Исследование и анализ', body: 'Мы погружаемся в ваш рынок, изучаем аудиторию и конкурентов. Каждое дизайн-решение основано на данных, а не на предположениях.', deliverables: ['Аудит конкурентов и сравнительный отчёт', 'Портреты пользователей и карты пути', 'Итоги интервью с заинтересованными сторонами', 'Стратегический бриф и дорожная карта проекта'] },
  { title: 'Прототипирование', body: 'Превращаем самые рискованные гипотезы в рабочие сценарии и проверяем основной путь до начала дорогой разработки.', deliverables: ['Архитектура и пользовательские потоки', 'Интерактивный прототип', 'Юзабилити-тестирование', 'Проверенные приоритеты'] },
  { title: 'UI/UX-дизайн', body: 'Создаём доступную визуальную систему, объединяющую все экраны, состояния и взаимодействия продукта.', deliverables: ['Адаптивный дизайн интерфейса', 'Библиотека компонентов', 'Спецификация анимаций', 'Макеты для разработки'] },
  { title: 'Разработка', body: 'Дизайн и разработка работают одной командой и выпускают безопасные, проверяемые итерации.', deliverables: ['Продакшен-интерфейс и сервисы', 'CMS и интеграции', 'Автоматизация поставки', 'Техническая документация'] },
  { title: 'Тестирование и QA', body: 'Проверяем поведение, доступность, производительность, безопасность и реальные пограничные сценарии.', deliverables: ['Автоматические проверки', 'Тесты браузеров и устройств', 'Аудит доступности', 'Отчёт готовности'] },
  { title: 'Запуск и поддержка', body: 'Запускаем с мониторингом, помогаем команде освоить продукт и развиваем его на основе данных.', deliverables: ['План запуска', 'Мониторинг и аналитика', 'Стабилизация после релиза', 'План непрерывного развития'] },
]

const ru: HomeData = {
  hero: { lineA: 'Продукты,', accent: 'не', lineB: 'а не сайты' },
  stats: [{ label: 'Работаем с', value: '2019' }, { label: 'Проектов', value: '60+' }, { label: 'Запуск MVP', value: '6 недель' }, { label: 'Остаются с нами', value: '80%' }],
  featuredText: 'Продукты, которые мы спроектировали, создали и продолжаем поддерживать.',
  processSteps: processSteps.map((step, index) => ({ ...step, ...ruSteps[index] })),
  seo: { title: 'DIOXOID — студия цифровых продуктов', description: 'Проектируем, разрабатываем и поддерживаем цифровые продукты: от проверенного MVP до операционной платформы.' },
}

export const homeContent: Record<Locale, HomeData> = { en, ru }
