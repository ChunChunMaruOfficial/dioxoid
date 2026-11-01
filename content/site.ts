// Locales the public site is published in. Payload stores more (see payload.config.ts), but only these are routed.
export const locales = ['en', 'ru'] as const
export type Locale = (typeof locales)[number]

export type CaseStudy = {
  slug: string
  client: string
  industry: string
  categorySlug?: string
  year: string
  title: string
  services: string[]
  metric?: string
  metricDetail: string
  image: string
  imageAlt: string
  heroImage?: string
  heroImageAlt?: string
  overview?: string
  clientName?: string
  role?: string
  timeline?: string
  stack?: string
  /** The live project — the “Visit website” button on the case page. */
  projectUrl?: string
  gallery?: Array<{ image: string; alt: string; caption: string; contained?: boolean }>
  challenge: string
  challengeLead?: string
  challengeParagraphs?: string[]
  approach: Array<{ number: string; title: string; body: string; deliverables?: string[] }>
  results: Array<{ value: string; label: string }>
  seo?: SeoData
}

export type SeoData = { title?: string; description?: string; keywords?: string; image?: string; noIndex?: boolean }

/** Case categories (the /work filter). `code` is what a bundled case names in `industry`. */
export const workCategories = [
  { code: 'EDUCATION', slug: 'education', name: 'Education' },
  { code: 'INDUSTRY', slug: 'industry', name: 'Industry' },
  { code: 'WELLNESS', slug: 'wellness', name: 'Wellness & travel' },
  { code: 'CONSULTING', slug: 'consulting', name: 'Research & consulting' },
] as const

const workCategory = (industry: string) => workCategories.find((item) => item.code === industry.toUpperCase())
/** Maps a bundled case's industry onto its seeded category slug. */
export function industrySlug(industry: string) { return workCategory(industry)?.slug || industry.toLowerCase() }
/** English category name of a bundled case's industry. */
export function categoryName(industry: string) { return workCategory(industry)?.name || industry }

// Real projects. Case copy follows what each live site does; `results` stay empty until there are measured figures.
export const cases: CaseStudy[] = [
  {
    slug: 'navykus',
    client: 'Navykus',
    industry: 'EDUCATION',
    year: '2026',
    title: 'Education platform for an international student community',
    services: ['UX/UI design', 'React', 'Payload CMS', 'Localization'],
    metricDetail: 'A platform for online championships, team search and a catalogue of opportunities in eight languages — with content moderation and a custom content management system.',
    image: '/media/case-navykus-home.webp',
    imageAlt: 'Navykus home page: your start in an international community of active students',
    gallery: [{ image: '/media/case-navykus-championship.webp', alt: 'Navykus championship card with the jury and deadlines', caption: '' }],
    overview: 'Navykus is an international education platform for students aged 10 to 22: online championships built on real business cases, project activities, mentoring and team search. DIOXOID delivered the project end to end — from product logic and design to development, the CMS and automated localisation.',
    clientName: 'Navikus Global Education',
    role: 'Design & development',
    timeline: '2 months',
    stack: 'React · Vite · Payload CMS · Node.js',
    projectUrl: 'https://navykus.com',
    challenge: 'Navykus needed a full platform rather than an information website.',
    challengeLead: 'Build a single platform for a multilingual audience where content ships fast and participant safety is guaranteed.',
    challengeParagraphs: [
      'Navykus needed a full platform rather than an information website: championships with applications and an expert jury, a catalogue of internships, grants and events, and participant profiles for team search. Content is updated weekly and has to go live in eight languages at once, including right-to-left Arabic.',
      'Safety was a separate requirement: most of the audience are minors. Every profile and every proposal has to be reviewed before publication — without adding workload to the team.',
    ],
    approach: [
      { number: '01', title: 'Discovery & strategy', body: 'We defined the key roles on the platform — student, parent, school, expert and partner — and mapped a journey for each: from the first visit to a championship application or a published profile. This shaped the section structure and development priorities.', deliverables: ['Role and user journey map', 'Platform information architecture', 'Content strategy for each audience'] },
      { number: '02', title: 'UX architecture', body: 'We designed catalogues of opportunities and activities with search and filters, championship pages with tracks, jury and judging criteria, and the application and profile forms. The interface is built for eight languages, Arabic included.', deliverables: ['Catalogues with search and filters', 'Championship pages and application forms', 'Interface in 8 languages'] },
      { number: '03', title: 'Visual design', body: 'We created a visual language of glass surfaces, ambient light and motion that conveys the modern character of the project while staying fast on mobile devices.', deliverables: ['Visual concept and UI kit', 'Motion system', 'Responsive layouts for every section'] },
      { number: '04', title: 'Development & launch', body: 'We built the front end on React and Vite and a Payload CMS tailored to the team: a tree of page texts, a media library, a championship archive and a moderation queue with email notifications to participants. New content is translated into eight languages by AI. The platform works as a PWA and ships through automated deployment.', deliverables: ['Payload CMS with moderation and notifications', 'Automated AI translation into 8 languages', 'PWA and CI/CD'] },
    ],
    results: [],
  },
  {
    slug: 'eco-wood-production',
    client: 'Eco Wood',
    industry: 'INDUSTRY',
    year: '2026',
    title: 'Corporate website with an interactive production site map',
    services: ['UX/UI design', 'React', 'Node.js', 'Interactive map'],
    metricDetail: 'A corporate website with an interactive map of the production site and an enquiry configurator that captures the technical parameters of an order.',
    image: '/media/case-eco-wood.jpg',
    imageAlt: 'Aerial view of the Eco Wood Production site',
    overview: 'Eco Wood Production is an industrial group of two plants and a hotel: full-cycle woodworking and cable-drum manufacturing. DIOXOID developed a corporate website that shows the scale of production and turns a client enquiry into a technical request.',
    clientName: 'Eco Wood Production',
    role: 'Design & development',
    timeline: '1 week',
    stack: 'React · Vite · Tailwind CSS · Node.js',
    projectUrl: 'https://factory-map-production.up.railway.app',
    challenge: 'The group works in three lines of business, each with its own audience.',
    challengeLead: 'Show B2B clients the real scale of production and shorten the path from the first visit to a technically precise enquiry.',
    challengeParagraphs: [
      'The group works in three lines of business — woodworking, cable drums and hospitality — each with its own audience: procurement teams, engineers and visiting specialists. The website had to present every line in one structure without overloading visitors.',
      'The price of sawn timber depends on species, section, moisture and volume, so a standard calculator does not apply. The plant needed an enquiry format that holds every order parameter from the start, so the production team can prepare a response without further clarification.',
    ],
    approach: [
      { number: '01', title: 'Discovery & strategy', body: 'We analysed the audience of each line of business and their tasks on the site, identified what builds trust for a B2B client — production capacity, quality control and dispatch times — and built the site structure around it.', deliverables: ['Audience and scenario analysis', 'Site structure by line of business', 'Content structure'] },
      { number: '02', title: 'UX architecture', body: 'An aerial photo of the production site became the main navigation: buildings are interactive and lead to the sections of their lines of business, and the hotel has a plan of its own. The production process is presented as a six-stage route — from the log yard to the finished batch.', deliverables: ['Interactive site map', 'Interactive hotel plan', 'Six-stage production route'] },
      { number: '03', title: 'Visual design', body: 'The visual language rests on photography of the site, a restrained palette and contrasting typography. Key figures — line capacity, quality-control stages and dispatch times — are shown as animated counters.', deliverables: ['Design concept', 'Animated production figures', 'Responsive layouts'] },
      { number: '04', title: 'Development & launch', body: 'We built the site on React and Vite with a Node.js back end. The enquiry configurator captures product type, species, dimensions, volume, moisture, finishing and delivery, accepts a specification as an attachment and sends the summary to the production team. The forms are protected against spam and overload.', deliverables: ['Enquiry configurator with a live summary', 'Specification upload (PDF, DOC, XLS)', 'Email notifications and form protection'] },
    ],
    results: [],
  },
  {
    slug: 'quinta-essentia',
    client: 'Quinta Essentia',
    industry: 'WELLNESS',
    year: '2026',
    title: 'Website for a countryside wellness resort',
    services: ['UX/UI design', 'Next.js', 'Motion design'],
    metricDetail: 'A brand website for a wellness resort in development: the concept, the atmosphere of the place and enquiries from guests, partners and investors.',
    image: '/media/case-quinta-essentia.jpg',
    imageAlt: 'Quinta Essentia countryside resort by the water',
    overview: 'Quinta Essentia is a countryside wellness resort by the water in Belarus that brings together active-longevity programmes, a spa and a medical centre with retreats and mindfulness practices. DIOXOID created a website that presents the project ahead of its opening: it explains the concept, conveys the atmosphere of the place and builds an audience of interested guests, partners and investors.',
    role: 'Design & development',
    stack: 'Next.js · React',
    projectUrl: 'https://quintaessentia.by',
    challenge: 'The Quinta Essentia concept is built on the idea of two shores.',
    challengeLead: 'Present a resort still in development so that it inspires trust and the wish to visit today.',
    challengeParagraphs: [
      'The Quinta Essentia concept is built on the idea of two shores: the Longevity Shore is devoted to diagnostics, recovery and care for the body, the Clarity Shore to silence, meditation and inner restoration. A bridge connects them, and the resort runs on its own working hydroelectric plant, which will house a museum of electricity. A concept this layered cannot be conveyed through a standard hotel template.',
      'The website speaks to several audiences at once — future guests, partners, investors and event organisers — and each of them needs a clear path to get in touch.',
    ],
    approach: [
      { number: '01', title: 'Discovery & strategy', body: 'We shaped the narrative structure of the site: the two shores, the bridge as the architectural focal point, the hydroelectric plant and museum, and the ways to stay. The medical centre, spa, restaurant and accommodation each have their own page.', deliverables: ['Narrative concept', 'Site structure and service pages', 'Scenarios for guests, partners and investors'] },
      { number: '02', title: 'UX architecture', body: 'The site unfolds as a gradual immersion: from the overall idea to specific programmes and ways to stay. The enquiry form takes the purpose of the request into account — a stay, a partnership, investment or an event — and accepts the contact method that suits the visitor: phone, Telegram or WhatsApp.', deliverables: ['User journey from concept to enquiry', 'Segmented enquiry form', 'Navigation across the resort’s services'] },
      { number: '03', title: 'Visual design', body: 'A calm visual language in a natural palette, with video and a panorama of the grounds, conveys the atmosphere of the place. The motion is soft and unhurried, in the rhythm of a countryside retreat.', deliverables: ['Visual concept and typography', 'Video and a panorama of the grounds', 'Motion system'] },
      { number: '04', title: 'Development & launch', body: 'The website is built on Next.js with server rendering for fast loading and reliable indexing. A journal lets the team publish project news and keep the audience engaged until the opening.', deliverables: ['Next.js with server rendering', 'SEO and social sharing markup', 'Project news journal'] },
    ],
    results: [],
  },
  {
    slug: 'crpc-integra',
    client: 'CRPC INTEGRA',
    industry: 'CONSULTING',
    year: '2026',
    title: 'Digital platform for a global research centre',
    services: ['UX/UI design', 'Next.js', 'CMS'],
    metricDetail: 'A research centre website that structures a complex methodology, projects and studies for government and corporate partners — in two languages, with a content management system.',
    image: '/media/case-crpc-integra-home.png',
    imageAlt: 'CRPC INTEGRA home page: the global meta-company',
    gallery: [{ image: '/media/case-crpc-integra-services.webp', alt: 'CRPC INTEGRA services wheel: top-level strategic consulting', caption: '' }],
    overview: 'CRPC INTEGRA is a global research centre that develops a methodology of cognitive reconstruction and runs projects ranging from agricultural clusters in Belarus to a technology hub in Saudi Arabia. DIOXOID developed a digital platform that presents the centre’s ecosystem to governments, corporations, financial institutions and research organisations.',
    role: 'Design & development',
    stack: 'Next.js · React',
    projectUrl: 'https://crpc-integra.com',
    challenge: 'The CRPC INTEGRA methodology comprises seven original concepts, the NEXUS digital platform and dozens of studies.',
    challengeLead: 'Make a large-scale, unconventional methodology clear to government and corporate partners.',
    challengeParagraphs: [
      'The CRPC INTEGRA methodology comprises seven original concepts — from the individual type of thinking to a sovereign human-capital exchange — the NEXUS digital platform and dozens of studies. Without a considered structure, that much material turns into a solid wall of text, while the target audience — public officials, investors and scientists — expects clarity and quick access to the essentials.',
      'The centre publishes news, research and projects regularly, so the platform had to be a publication the team runs itself in Russian and English rather than a static presentation.',
    ],
    approach: [
      { number: '01', title: 'Discovery & strategy', body: 'We structured the content in levels: methodology, the NEXUS platform, partnership, projects, science and publications. For each concept we defined a short thesis for the home page and a full version for its own page.', deliverables: ['Information architecture', 'Hierarchy of concepts and projects', 'Section map'] },
      { number: '02', title: 'UX architecture', body: 'We designed navigation that leads visitors from the big idea to the details: numbered concepts, project cards with “in design” and “in development” statuses, and a dedicated section on partnership protocols — partner categories, forms of cooperation and financial models.', deliverables: ['Navigation scenarios', 'Project cards with statuses', 'Partnership protocols section'] },
      { number: '03', title: 'Visual design', body: 'A strict, institutional aesthetic built for long-form content: large typography, a clear grid and numbering make complex material easier to take in.', deliverables: ['Home and inner page design', 'Typography for long reads', 'Responsive layouts'] },
      { number: '04', title: 'Development & launch', body: 'The platform is built on Next.js with server rendering. A content management system lets the team publish news, research and projects with covers in two languages.', deliverables: ['Next.js with server rendering', 'CMS for news, research and projects', 'Bilingual RU/EN content'] },
    ],
    results: [],
  },
]

/** A /work card: the client name with the case's short description (`metricDetail` — the home card text). */
export type WorkIndexItem = { slug: string; title: string; industry: string; categorySlug: string; services: string; description: string; image: string; imageAlt: string }
export const workProjects: WorkIndexItem[] = cases.map((item) => ({ slug: item.slug, title: item.client, industry: categoryName(item.industry), categorySlug: industrySlug(item.industry), services: item.services.join(' · ').toUpperCase(), description: item.metricDetail, image: item.image, imageAlt: item.imageAlt }))

export type Article = {
  slug: string
  /** Display label of the category (already localized when it comes from the CMS). */
  category: string
  categorySlug?: string
  title: string
  excerpt: string
  date: string
  displayDate: string
  readingTime: string
  image: string
  imageAlt: string
  author: string
  /** Address of the author page (`/[lang]/authors/<slug>`) when the author has a profile in the CMS. */
  authorSlug?: string
  authorRole?: string
  reviewer?: string
  reviewerSlug?: string
  /** Last edit after publishing, ISO date; schema.org dateModified. */
  updated?: string
  /** `updated` as the page shows it (“03 ноября 2026”). */
  updatedDisplay?: string
  body: Array<{ heading?: string; paragraphs: string[] }>
  richText?: unknown
  /** Second-level headings of the rich text, for the table of contents; `id` matches the rendered heading. */
  headings?: Array<{ id: string; text: string }>
  /** “In brief” — the article's answer in 3–5 sentences, shown under the lead. */
  takeaways?: string[]
  faq?: Array<{ question: string; answer: string }>
  sources?: Array<{ label: string; url: string }>
  seo?: SeoData
}

/** Anchor of the second-level heading that is the `index`-th child of an article's rich text root (table of contents ↔ rendered heading). */
export const headingId = (index: number) => `s-${index + 1}`

/** A journal author with a public profile page. */
export type AuthorProfile = {
  slug: string
  name: string
  role?: string
  bio?: string
  photo?: string
  photoAlt?: string
  links: Array<{ label: string; url: string }>
}

export type JournalIndexItem = { articleSlug: string; category: string; categorySlug?: string; title: string; excerpt: string; image: string; imageAlt: string }

export const processSteps = [
  { number: '01', title: 'Research & analysis', body: 'We immerse ourselves in your market, audience, and competitive landscape. Every design decision starts with evidence — not assumptions.', deliverables: ['Competitive audit and benchmarking report', 'User persona and journey mapping', 'Stakeholder interview synthesis', 'Strategic brief and project roadmap'] },
  { number: '02', title: 'Prototyping', body: 'We turn the highest-risk assumptions into working product flows, testing the core journey before expensive implementation begins.', deliverables: ['Information architecture and user flows', 'Interactive product prototype', 'Usability testing and iteration', 'Validated feature priorities'] },
  { number: '03', title: 'UI/UX design', body: 'We create an accessible visual system that gives every screen, state and interaction one coherent product language.', deliverables: ['Responsive interface design', 'Component and pattern library', 'Interaction and motion specification', 'Developer-ready design handoff'] },
  { number: '04', title: 'Development', body: 'Design and engineering work as one product team, delivering secure, reviewable increments instead of a final big-bang release.', deliverables: ['Production frontend and services', 'CMS and third-party integrations', 'Automated deployment pipeline', 'Technical documentation'] },
  { number: '05', title: 'Testing & QA', body: 'We validate the experience across behavior, accessibility, performance, security and the edge cases real users will encounter.', deliverables: ['Automated regression coverage', 'Cross-browser and device testing', 'Accessibility review', 'Release readiness report'] },
  { number: '06', title: 'Launch & support', body: 'We release with observability in place, support the team through adoption, and improve the product using production evidence.', deliverables: ['Production launch plan', 'Monitoring and analytics', 'Post-launch stabilization', 'Continuous improvement roadmap'] },
]

export function isLocale(value: string): value is Locale {
  return locales.includes(value as Locale)
}

