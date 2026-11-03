import Link from 'next/link'

import { Logo } from '@/components/Logo'
import { PresentationDeck } from '@/components/PresentationDeck'
import type { Block, Card, Slide } from '@/content/presentation'
import type { Locale } from '@/content/site'
import type { FooterData } from '@/lib/cms'

type Contacts = Pick<FooterData, 'siteName' | 'email' | 'phone'> & { locale: Locale; cta: string }

const paragraphs = (text?: string | string[]) => (Array.isArray(text) ? text : text ? [text] : []).map((line) => <p key={line}>{line}</p>)

function CardView({ card }: { card: Card }) {
  const tone = card.tone || 'grey'
  return (
    <article className={`slCard tone-${tone}${card.head ? ' hasHead' : ''}`}>
      {card.head && card.title && <h4 className="slCardHead">{card.title}</h4>}
      <div className="slCardBody">
        {card.num && <span className="slCardNum">{card.num}</span>}
        {!card.head && card.title && <h4>{card.title}</h4>}
        {card.sub && <h4>{card.sub}</h4>}
        {paragraphs(card.text)}
        {card.items && <ul>{card.items.map((item) => <li key={item}>{item}</li>)}</ul>}
        {card.foot && <p className="slCardFoot"><span>{card.foot[0]}</span><b>{card.foot[1]}</b></p>}
      </div>
    </article>
  )
}

function BlockView({ block, contacts }: { block: Block; contacts: Contacts }) {
  switch (block.k) {
    case 'label': return <p className="slLabel">{block.text}</p>
    case 'flow': return (
      <ol className={`slFlow size-${block.size || 'm'}${block.arrows ? ' hasArrows' : ''}`}>
        {block.items.map((item) => <li key={item.text} className={`tone-${item.tone || 'grey'}`}>{item.text}</li>)}
      </ol>
    )
    case 'cards': return <div className={`slCards size-${block.size || 'm'}`} style={{ '--cols': block.cols || block.items.length } as React.CSSProperties}>{block.items.map((card) => <CardView key={`${card.num}${card.title}`} card={card} />)}</div>
    case 'note': return (
      <div className={`slNote tone-${block.tone || 'plain'}${block.big ? ' isBig' : ''}${block.center ? ' isCenter' : ''}`}>
        {block.title && <h4>{block.title}</h4>}
        {paragraphs(block.text)}
        {block.items && <ul>{block.items.map((item) => <li key={item}>{item}</li>)}</ul>}
        {block.chips && <ul className="slChips">{block.chips.map((item) => <li key={item}>{item}</li>)}</ul>}
      </div>
    )
    case 'steps': return <ol className="slSteps">{block.items.map((step) => <li key={step.label}><span>{step.label}</span><div><h4>{step.title}</h4><p>{step.text}</p></div></li>)}</ol>
    case 'row': return <div className="slRow" style={{ gridTemplateColumns: (block.widths || block.cols.map(() => 1)).map((width) => `minmax(0, ${width}fr)`).join(' ') }}>{block.cols.map((col, index) => <div key={index} className="slCol">{col.map((item, i) => <BlockView key={i} block={item} contacts={contacts} />)}</div>)}</div>
    case 'contacts': {
      // The public address, also in the PDF (printed from whatever host renders the page).
      const host = 'dioxoid.com'
      return (
        <div className="slContacts">
          <a href={`mailto:${contacts.email}`}>{contacts.email}</a>
          <a href={`tel:${contacts.phone.replace(/[^+\d]/g, '')}`}>{contacts.phone}</a>
          <a href={`https://${host}/${contacts.locale}`}>{host}</a>
          <Link className="slCta" href={`/${contacts.locale}/contact`}>{contacts.cta}</Link>
        </div>
      )
    }
  }
}

function SlideView({ slide, index, total, tag, contacts }: { slide: Slide; index: number; total: number; tag: string; contacts: Contacts }) {
  const top = <header className="slTop"><Logo label={contacts.siteName} /><span>{tag}</span></header>
  const counter = <span className="slCounter">{String(index + 1).padStart(2, '0')} / {String(total).padStart(2, '0')}</span>
  if (slide.kind === 'cover') {
    return (
      <div className="sl slCover">
        {top}
        <div className="slCoverMain">
          <h2>{slide.title}</h2>
          <p className="slCoverSub">{slide.sub}</p>
        </div>
        <div className="slCoverFoot">
          <p>{slide.lead}</p>
          <ul>{slide.tags.map((tag) => <li key={tag}>{tag}</li>)}</ul>
        </div>
        {counter}
      </div>
    )
  }
  const blocks = slide.blocks.map((block, i) => <BlockView key={i} block={block} contacts={contacts} />)
  const heading = <><h2 className="slTitle">{slide.title}</h2>{slide.lead && <p className="slLead">{slide.lead}</p>}</>
  if (slide.layout === 'split') {
    // Left: the heading and everything before the first list; right: the list and what follows it.
    const cut = slide.blocks.findIndex((block) => block.k === 'label' || block.k === 'steps')
    return (
      <div className="sl slSplit">
        {top}
        <div className="slSplitGrid">
          <div className="slCol slSplitLead">{heading}{blocks.slice(0, cut)}</div>
          <div className="slCol">{blocks.slice(cut)}</div>
        </div>
        {counter}
      </div>
    )
  }
  return <div className="sl">{top}{heading}<div className="slBody">{blocks}</div>{counter}</div>
}

export function Presentation({ slides, tag, contacts, labels }: { slides: Slide[]; tag: string; contacts: Contacts; labels: { show: string; pdf: string; pdfHref: string; prev: string; next: string; close: string } }) {
  return (
    <PresentationDeck labels={labels}>
      {slides.map((slide, index) => <section key={index} className="slFrame" id={`slide-${index + 1}`} aria-label={`${index + 1} / ${slides.length}`}><SlideView slide={slide} index={index} total={slides.length} tag={tag} contacts={contacts} /></section>)}
    </PresentationDeck>
  )
}
