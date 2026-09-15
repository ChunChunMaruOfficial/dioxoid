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
  gallery?: Array<{ image: string; alt: string; caption: string; contained?: boolean }>
  challenge: string
  challengeLead?: string
  challengeParagraphs?: string[]
  approach: Array<{ number: string; title: string; body: string; deliverables?: string[] }>
  results: Array<{ value: string; label: string }>
  seo?: SeoData
}

export type SeoData = { title?: string; description?: string; image?: string; noIndex?: boolean }

const coreCases: CaseStudy[] = [
  {
    slug: 'incard-payment-infrastructure',
    client: 'Nexus Pay',
    industry: 'FINTECH',
    year: '2024',
    title: 'Payment infrastructure redesign',
    services: ['Design', 'Next.js', 'NestJS', 'QA'],
    metric: '3× faster checkout',
    metricDetail: 'We brought payments, transaction history and reporting into one dashboard. Before, it was four disconnected systems.',
    image: '/media/project-incard.png',
    imageAlt: 'Dark payment operations interface with transaction analytics',
    heroImage: '/media/case-nexus-hero.png',
    overview: 'End-to-end digital banking platform for seamless cross-border payments. Built with modular banking infrastructure, strict security standards and instant merchant settlement.',
    clientName: 'FinBridge Corp',
    role: 'Design & Dev',
    timeline: '8 months',
    stack: 'React · Node · AWS',
    gallery: [
      { image: '/media/case-nexus-gallery-1.png', alt: 'Global transaction performance ledger console', caption: 'Figure 1.0 · Global transaction performance ledger console view' },
      { image: '/media/case-nexus-gallery-2.png', alt: 'Mobile settlement and client balance interface', caption: 'Figure 1.1 · Integrated client balance check and batch settlement portal mockup', contained: true },
      { image: '/media/case-nexus-gallery-3.png', alt: 'Nexus Pay visual design system', caption: 'Figure 1.2 · Design system typography scales, brand styles and custom visual guidelines' },
    ],
    challenge: 'Legacy financial infrastructure often bottlenecks growing companies, forcing manual compliance queues, delayed payment reconciliations, and complex cross-border ledger structures. FinBridge needed a partner to completely redesign their core platform, modernizing it into an intuitive, high-velocity digital core.',
    challengeLead: 'Modernizing legacy merchant settlement flows to compete in an instant-payment world.',
    challengeParagraphs: [
      'Legacy financial infrastructure often bottlenecks growing companies, forcing manual compliance queues, delayed payment reconciliations, and complex cross-border ledger structures. FinBridge needed a partner to completely redesign their core platform, modernizing it into an intuitive, high-velocity digital core.',
      'We worked directly with their technical founders to map existing compliance pipelines, identify transaction bottlenecks, and map out a user journey designed for immediate clarity. The resulting payment application needed to look robust and highly credible, while offering an effortless consumer-level checkout experience.',
    ],
    approach: [
      { number: '01', title: 'Discovery & strategy', body: "We immersed ourselves in FinBridge's current transactional ledger mechanics and operational compliance rules. Through close partner alignment, we formulated a strategic roadmap targeting a 3× increase in settlement velocity.", deliverables: ['Infrastructure mapping & technical audit', 'Risk modeling & ledger transaction flows', 'Strategic feature prioritization brief'] },
      { number: '02', title: 'UX architecture', body: 'Drafting scalable interfaces to handle mass transaction queries and intuitive batch payouts. We iterated rapidly on clickable wireframes, validating performance models directly against daily operator workflows.', deliverables: ['Low-fidelity system mapping & flows', 'Operator interactive design testing', 'Transaction batch execution prototype'] },
      { number: '03', title: 'Visual design system', body: 'Designing a high-craft visual identity built specifically for heavy fin-ops tasks. We engineered a scalable design system from scratch, ensuring perfect grid systems, color accessibility, and high data density.', deliverables: ['High-fidelity accessible UI system', 'Component-driven chart and table assets', 'Dark/Light state compliance matrices'] },
      { number: '04', title: 'Development & launch', body: 'Writing robust Next.js and NestJS microservices backed by performant React architectures. We audited security protocols and automated key ledger events to prevent synchronization drift.', deliverables: ['Sleek production-ready frontend codebase', 'Automated compliance event monitoring', 'Post-launch telemetry analytics integration'] },
    ],
    results: [
      { value: '3×', label: 'faster checkout' },
      { value: '2.1M', label: 'first-year GMV' },
      { value: '99.9%', label: 'uptime' },
      { value: '4.8★', label: 'app store rating' },
    ],
  },
  {
    slug: 'mobius-commerce-platform',
    client: 'Möbius',
    industry: 'E-COMMERCE',
    year: '2023',
    title: 'End-to-end commerce platform',
    services: ['Design', 'React', 'Node.js', 'DevOps'],
    metric: '2.1M first-year GMV',
    metricDetail: 'We built the whole store: from product pages to checkout, payments and the customer account.',
    image: '/media/project-mobius.png',
    imageAlt: 'Fashion campaign for a modern commerce experience',
    challenge: 'The team needed to validate a new category, launch the customer experience and give operations a dependable back office without committing to an inflexible enterprise platform.',
    approach: [
      { number: '01', title: 'Shape the commercial model', body: 'We translated margin, fulfilment and acquisition assumptions into a product scope that could prove the business case in one season.' },
      { number: '02', title: 'Design the whole journey', body: 'Customer discovery, merchandising, checkout and post-purchase operations were designed as one connected service.' },
      { number: '03', title: 'Launch in controlled releases', body: 'Incremental releases allowed the operations team to learn with real orders while platform capabilities expanded behind stable interfaces.' },
      { number: '04', title: 'Scale what converted', body: 'Analytics informed merchandising, campaign landing pages and fulfilment automation after the first repeatable demand patterns emerged.' },
    ],
    results: [
      { value: '2.1M', label: 'first-year GMV' },
      { value: '11 mo', label: 'to category leadership' },
      { value: '34%', label: 'repeat purchase rate' },
      { value: '1.8 s', label: 'median page load' },
    ],
  },
  {
    slug: 'vitra-connected-care',
    client: 'Vitra Health',
    industry: 'HEALTHTECH',
    year: '2024',
    title: 'Patient portal & telehealth suite',
    services: ['Design', 'Flutter', 'Firebase', 'QA'],
    metric: '94% patient satisfaction',
    metricDetail: 'We brought doctor booking, test results and online consultations into one clear service.',
    image: '/media/project-vitra.png',
    imageAlt: 'Mobile patient portal interface on a green background',
    challenge: 'Patients were coordinating appointments, documents and follow-ups across disconnected channels. Clinicians needed a clearer workflow without adding another administrative burden.',
    approach: [
      { number: '01', title: 'Research care journeys', body: 'Interviews with patients, clinicians and coordinators identified where uncertainty—not a lack of features—caused missed appointments and support calls.' },
      { number: '02', title: 'Prototype accessible flows', body: 'We tested booking, document sharing and video visits with patients across age groups and different levels of digital confidence.' },
      { number: '03', title: 'Engineer for trust', body: 'Permission boundaries, audit events and resilient call states were designed into the technical architecture from the start.' },
      { number: '04', title: 'Support adoption', body: 'A staged rollout, staff playbooks and behavioral analytics helped teams adopt the service without interrupting care.' },
    ],
    results: [
      { value: '94%', label: 'patient satisfaction' },
      { value: '72', label: 'net promoter score' },
      { value: '−41%', label: 'missed appointments' },
      { value: '68%', label: 'fewer support calls' },
    ],
  },
  {
    slug: 'verdant-growth-platform',
    client: 'Verdant',
    industry: 'PRODUCT',
    year: '2025',
    title: 'Growth intelligence platform',
    services: ['Product strategy', 'UX/UI design', 'Next.js', 'Data visualization'],
    metric: '18.5% growth rate',
    metricDetail: 'One operational view replaced five reporting tools.',
    image: '/media/work-verdant.png',
    imageAlt: 'Verdant growth analytics dashboard on a dark background',
    challenge: 'Commercial teams were piecing together acquisition, revenue and project health across several tools. Reports arrived too late to change the outcome and gave leaders no shared version of performance.',
    approach: [
      { number: '01', title: 'Define decision metrics', body: 'We started with the weekly decisions leaders needed to make and traced each metric back to an accountable source.' },
      { number: '02', title: 'Prototype operational views', body: 'Role-based prototypes balanced executive visibility with the drill-down detail required by product and commercial teams.' },
      { number: '03', title: 'Build the data layer', body: 'Normalized event definitions and monitored pipelines made the dashboard dependable enough to use in planning and reviews.' },
      { number: '04', title: 'Embed the operating rhythm', body: 'Alerts, review templates and ownership rules turned the platform into a working management system rather than another report.' },
    ],
    results: [{ value: '18.5%', label: 'growth rate' }, { value: '5→1', label: 'reporting systems' }, { value: '−72%', label: 'report preparation' }, { value: '2.4M', label: 'tracked users' }],
  },
]

const mockCaseSpecs = [
  { slug: 'atlas-logistics-control', client: 'Atlas', industry: 'PRODUCT', year: '2025', title: 'Logistics control tower', image: '/media/work-nexus.png', metric: '−38% handling time' },
  { slug: 'northstar-credit-platform', client: 'Northstar', industry: 'FINTECH', year: '2025', title: 'Credit decisioning platform', image: '/media/work-medflow.png', metric: '4.2× faster decisions' },
  { slug: 'kinetic-operations-suite', client: 'Kinetic', industry: 'COMMERCE', year: '2024', title: 'Retail operations suite', image: '/media/work-craftable.png', metric: '+27% order accuracy' },
  { slug: 'luma-care-coordination', client: 'Luma', industry: 'HEALTH', year: '2025', title: 'Care coordination system', image: '/media/work-verdant.png', metric: '−44% admin time' },
  { slug: 'orion-revenue-intelligence', client: 'Orion', industry: 'PRODUCT', year: '2026', title: 'Revenue intelligence workspace', image: '/media/project-incard.png', metric: '+19% conversion' },
  { slug: 'fable-marketplace', client: 'Fable', industry: 'COMMERCE', year: '2024', title: 'Curated commerce marketplace', image: '/media/project-mobius.png', metric: '1.6M first-year GMV' },
  { slug: 'pulse-clinical-insights', client: 'Pulse', industry: 'HEALTH', year: '2026', title: 'Clinical insights platform', image: '/media/project-vitra.png', metric: '92% team adoption' },
  { slug: 'meridian-treasury', client: 'Meridian', industry: 'FINTECH', year: '2025', title: 'Treasury automation product', image: '/media/work-nexus.png', metric: '99.99% reconciliation' },
] as const

const mockCases: CaseStudy[] = mockCaseSpecs.map((item, index) => {
  const base = coreCases[index % coreCases.length]
  return {
    ...base,
    ...item,
    services: [...base.services],
    metricDetail: 'A concept case study created to demonstrate the complete portfolio browsing experience.',
    imageAlt: `${item.client} digital product interface`,
    overview: `${item.title} designed as a focused, production-ready digital product for a modern operations team.`,
    clientName: `${item.client} Group`,
    gallery: undefined,
    heroImage: undefined,
    challengeLead: `Turning a fragmented operational workflow into one dependable product system.`,
    challengeParagraphs: [base.challenge, 'The team aligned product, design and engineering around a measurable release plan, then validated the critical workflow before scaling the platform.'],
    approach: base.approach.map((step) => ({ ...step, deliverables: step.deliverables || ['Research synthesis', 'Validated product flow', 'Production delivery plan'] })),
  }
})

export const cases: CaseStudy[] = [...coreCases, ...mockCases]

/** A /work card: the client name with the case's short description (`metricDetail` — the home card text). */
export type WorkIndexItem = { slug: string; title: string; industry: string; categorySlug: string; services: string; description: string; image: string; imageAlt: string }
const caseDetail = (slug: string) => cases.find((item) => item.slug === slug)?.metricDetail || ''
export const workProjects: WorkIndexItem[] = [
  { slug: 'incard-payment-infrastructure', title: 'Nexus Pay', industry: 'Fintech', categorySlug: 'fintech', services: 'DESIGN · NEXT.JS · NESTJS · QA', description: caseDetail('incard-payment-infrastructure'), image: '/media/work-nexus.png', imageAlt: 'Nexus Pay financial operations interface' },
  { slug: 'mobius-commerce-platform', title: 'Möbius', industry: 'Health', categorySlug: 'health', services: 'DESIGN · FLUTTER · FIREBASE · QA', description: caseDetail('mobius-commerce-platform'), image: '/media/work-medflow.png', imageAlt: 'MedFlow campaign image with a fashion model' },
  { slug: 'vitra-connected-care', title: 'Vitra Health', industry: 'Product', categorySlug: 'product', services: 'DESIGN · REACT · NODE.JS · DEVOPS', description: caseDetail('vitra-connected-care'), image: '/media/work-craftable.png', imageAlt: 'Craftable connected-care product interface' },
  { slug: 'verdant-growth-platform', title: 'Verdant', industry: 'Branding', categorySlug: 'branding', services: 'DESIGN · TAILWIND · NEXT.JS', description: caseDetail('verdant-growth-platform'), image: '/media/work-verdant.png', imageAlt: 'Verdant green analytics dashboard' },
  ...mockCases.map((item) => ({ slug: item.slug, title: item.client, industry: item.industry[0] + item.industry.slice(1).toLowerCase(), categorySlug: item.industry.toLowerCase(), services: item.services.join(' · ').toUpperCase(), description: item.metricDetail, image: item.image, imageAlt: item.imageAlt })),
]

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
  reviewer?: string
  body: Array<{ heading?: string; paragraphs: string[] }>
  richText?: unknown
  sources?: Array<{ label: string; url: string }>
  seo?: SeoData
}

export const articles: Article[] = [
  {
    slug: 'why-react-nextjs-nestjs-2026', category: 'Tech',
    title: 'Why React, Next.js and NestJS are our default stack in 2026',
    excerpt: 'How we made our architecture decisions and why we chose exactly these technologies for building products',
    date: '2026-01-24', displayDate: '24 Jan 2026', readingTime: '8 min',
    image: '/media/article-ai.png', imageAlt: 'Abstract connected technology system', author: 'DIOXOID Engineering',
    body: [
      { paragraphs: ['A default stack is not a claim that one tool is best for every product. It is a way to make routine decisions once, preserve engineering attention for the hard parts, and build operational knowledge that compounds from one release to the next.', 'React gives our teams a broad, stable component model. Next.js supplies the production framework around it: routing, server rendering, metadata, image delivery and a clear path from static content to dynamic product surfaces. NestJS becomes useful when a domain needs an independent service boundary, long-running processes or multiple clients beyond the web application.'] },
      { heading: 'The boundary matters more than the logo', paragraphs: ['For content-heavy products, Next.js Server Components can read directly from a CMS or database without creating an internal REST layer. For complex transactional domains, a dedicated NestJS service can own workflows and invariants. We do not add that service merely to make a diagram look more “enterprise.”', 'The deciding questions are operational: Who owns the data? Which clients need it? Does the workflow require queues, independent scaling or a release cadence separate from the web application? If those answers are unclear, keeping the boundary inside one application is usually the more responsible choice.'] },
      { heading: 'Where we choose differently', paragraphs: ['A highly interactive internal tool may be better served by a lean React application. A content site can be simpler with Next.js and a headless CMS alone. A compute-heavy service may belong in Python or Go. Technology selection should reduce product risk, not advertise technical taste.', 'Our stack is therefore a starting hypothesis. Discovery validates it against security, team capability, integration constraints, expected traffic and the cost of operating the system after launch.'] },
    ],
  },
  {
    slug: 'mvp-strategy-six-weeks', category: 'Development',
    title: 'MVP strategy: shipping a digital product in six weeks',
    excerpt: 'A step-by-step process from idea to launch, focused on the key metrics',
    date: '2026-02-12', displayDate: '12 Feb 2026', readingTime: '6 min',
    image: '/media/article-mvp.png', imageAlt: 'Product planning session with sketches and notes', author: 'DIOXOID Product',
    body: [
      { paragraphs: ['Six weeks is enough to release something valuable when the team is solving one well-defined problem. It is not enough to compress a year-long roadmap into a smaller calendar. The difference is scope discipline.', 'Before design starts, write down the user, the moment of need and the observable change the product must create. If a feature does not help test that chain, it is a candidate for the next release.'] },
      { heading: 'Keep the complete journey', paragraphs: ['An MVP should be narrow, but it should not be broken. A customer must be able to arrive, understand the offer, complete the core task and know what happens next. Cutting an entire supporting workflow is often safer than leaving every workflow half-finished.', 'We protect trust, accessibility, analytics and basic operational tooling. Those are not polish. Without them, teams cannot safely serve users or learn from the release.'] },
      { heading: 'Use evidence to earn scope', paragraphs: ['Agree on success signals before implementation. Combine product analytics with support conversations and direct observation. Review them every week, and only expand scope when the current behavior is understood.', 'A strong six-week release is not the end of development. It is a credible first version with enough structural quality to support the next decision.'] },
    ],
  },
  {
    slug: 'clean-code-as-investment', category: 'Development',
    title: 'Clean code as an investment: why we do not build disposables',
    excerpt: 'How code review and refactoring speed up development in the long run',
    date: '2026-03-03', displayDate: '03 Mar 2026', readingTime: '7 min',
    image: '/media/article-clean-code.png', imageAlt: 'Code displayed on a dark engineering workstation', author: 'DIOXOID Engineering',
    body: [
      { paragraphs: ['“We will rewrite it later” is rarely a technical plan. By the time a product proves valuable, the team is serving customers, protecting revenue and shipping commitments. A rewrite must then compete with the exact opportunities the first release created.', 'This does not mean early products need elaborate architecture. It means the code should communicate its domain, automate critical checks and leave replaceable boundaries around decisions that are likely to change.'] },
      { heading: 'Measure the cost of change', paragraphs: ['Code quality becomes visible in lead time, defect escape rate and the amount of coordination required for a small change. A system is becoming expensive when engineers must rediscover the same rules, touch unrelated areas or rely on manual release rituals.', 'Useful engineering practices are proportional: typed contracts at integration boundaries, tests around business invariants, observable production behavior and short documentation for decisions that are not obvious from the code.'] },
      { heading: 'Build for the second year', paragraphs: ['The goal is not abstract perfection. It is preserving the ability to respond when the product learns something new. We accept tactical compromises when their impact is explicit, contained and recorded—not when they silently become the architecture.', 'Maintainability is a product capability. It determines how quickly a team can turn new evidence into a safer, better experience.'] },
    ],
  },
  {
    slug: 'ux-research-shapes-the-product', category: 'Design',
    title: 'How to run UX research that actually shapes the product',
    excerpt: 'Methods and tools for qualitative and quantitative research',
    date: '2026-03-18', displayDate: '18 Mar 2026', readingTime: '9 min',
    image: '/media/journal-ux.png', imageAlt: 'Product research analytics shown on a dark monitor', author: 'DIOXOID Design',
    body: [
      { paragraphs: ['Research creates value when it changes a decision. A polished report that confirms what a team already planned may be informative, but it has not reduced product risk.', 'Start by naming the decision, the uncertainty behind it and the evidence that would cause the team to choose differently. This keeps interviews, analytics and usability sessions focused on consequences rather than collecting opinions.'] },
      { heading: 'Combine behavior with explanation', paragraphs: ['Product analytics reveal where behavior changes; interviews and observation help explain why. Neither source is complete alone. Triangulating them prevents a loud anecdote or a clean chart from becoming false certainty.', 'Recruit participants who have recently experienced the relevant situation. Ask them to reconstruct concrete events and show existing workarounds instead of predicting what they might do with a hypothetical feature.'] },
      { heading: 'Make the output operational', paragraphs: ['Bring product, design and engineering into synthesis. Record the evidence, confidence and implication for each finding, then connect it to a specific backlog, prototype or measurement change.', 'The strongest research repository is not the largest one. It is the one a team can revisit when the next decision exposes the same assumption.'] },
    ],
  },
]

export type JournalIndexItem = { articleSlug: string; category: string; categorySlug?: string; title: string; excerpt: string; image: string; imageAlt: string }
export const journalIndex: JournalIndexItem[] = [
  { articleSlug: 'why-react-nextjs-nestjs-2026', category: 'Tech', title: 'Why this stack', excerpt: 'What each part of the stack handles, where its limits are and at what point we switch tools.', image: '/media/journal-stack.png', imageAlt: 'React, Next.js and NestJS architecture diagram' },
  { articleSlug: 'mvp-strategy-six-weeks', category: 'Development', title: 'A product in six weeks', excerpt: 'What goes into the first version, what waits for the second, and why that choice decides the fate of the release.', image: '/media/journal-mvp.png', imageAlt: 'Product team collaborating around a table' },
  { articleSlug: 'clean-code-as-investment', category: 'Development', title: 'The price of quick fixes', excerpt: 'What rushed code really costs: we count it in engineering hours and in money in the second year.', image: '/media/journal-clean.png', imageAlt: 'Engineering workstation displaying source code' },
  { articleSlug: 'ux-research-shapes-the-product', category: 'Design', title: 'Research that changes the product', excerpt: 'How interviews, analytics and tests turn into product decisions instead of reports nobody opens.', image: '/media/journal-ux.png', imageAlt: 'Research analytics dashboard on a monitor' },
]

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

const industrySlugs: Record<string, string> = { FINTECH: 'fintech', 'E-COMMERCE': 'commerce', COMMERCE: 'commerce', HEALTHTECH: 'health', HEALTH: 'health', PRODUCT: 'product', BRANDING: 'branding' }
/** Maps the bundled case-study industries onto the seeded category slugs. */
export function industrySlug(industry: string) { return industrySlugs[industry.toUpperCase()] || industry.toLowerCase() }
