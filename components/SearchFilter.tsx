'use client'

import { useMemo, useState } from 'react'

import { JournalIndexCard, WorkIndexCard } from '@/components/Cards'
import type { JournalIndexItem, Locale, WorkIndexItem } from '@/content/site'
import { categoryLabel, getUI } from '@/content/ui'

export function WorkSearch({ items, locale }: { items: WorkIndexItem[]; locale: Locale }) {
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState('All')
  const [visibleCount, setVisibleCount] = useState(4)
  const t = getUI(locale)
  const categories = ['All', 'Fintech', 'Health', 'Commerce', 'Product', 'Branding'].map((value) => ({ value: locale === 'ru' && value !== 'All' ? categoryLabel(locale, value) : value, label: value === 'All' ? t.work.all : categoryLabel(locale, value) }))
  const filtered = useMemo(() => items.filter((item) => {
    return item.title.toLowerCase().includes(query.trim().toLowerCase()) && (category === 'All' || item.industry === category)
  }), [category, items, query])
  const changeQuery = (value: string) => { setQuery(value); setVisibleCount(4) }
  const changeCategory = (value: string) => { setCategory(value); setVisibleCount(4) }
  const visible = filtered.slice(0, visibleCount)
  return <><Controls query={query} setQuery={changeQuery} category={category} setCategory={changeCategory} categories={categories} placeholder={t.work.search} filterLabel={locale === 'ru' ? 'Фильтры проектов' : 'Project filters'} /><div className="staggeredIndex shell shellWide">{visible.map((item, index) => <WorkIndexCard key={item.slug} item={item} locale={locale} priority={index === 0} />)}</div>{filtered.length > 0 && <div className="workLoadMore">{visibleCount < filtered.length && <button className="button buttonOutline" type="button" onClick={() => setVisibleCount((count) => Math.min(filtered.length, count + 4))}>{t.work.more}</button>}<p>{visible.length} {t.work.of} {filtered.length} {t.work.projects}</p></div>}{filtered.length === 0 && <EmptyState message={t.work.empty} />}</>
}

export function JournalSearch({ items, locale }: { items: JournalIndexItem[]; locale: Locale }) {
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState('All')
  const [visibleCount, setVisibleCount] = useState(4)
  const t = getUI(locale)
  const categories = ['All', 'Tech', 'Design', 'Development', 'Business'].map((value) => ({ value, label: value === 'All' ? t.journal.all : categoryLabel(locale, value) }))
  const filtered = useMemo(() => items.filter((item) => item.title.toLowerCase().includes(query.trim().toLowerCase()) && (category === 'All' || item.category === category)), [category, items, query])
  const changeQuery = (value: string) => { setQuery(value); setVisibleCount(4) }
  const changeCategory = (value: string) => { setCategory(value); setVisibleCount(4) }
  const visible = filtered.slice(0, visibleCount)
  return <><Controls query={query} setQuery={changeQuery} category={category} setCategory={changeCategory} categories={categories} placeholder={t.journal.search} filterLabel={locale === 'ru' ? 'Фильтры статей' : 'Article filters'} /><div className="staggeredIndex shell">{visible.map((item) => <JournalIndexCard key={item.articleSlug} item={item} locale={locale} />)}</div>{filtered.length > 0 && <div className="workLoadMore">{visibleCount < filtered.length && <button className="button buttonOutline" type="button" onClick={() => setVisibleCount((count) => Math.min(filtered.length, count + 4))}>{t.journal.more}</button>}<p>{visible.length} {t.journal.of} {filtered.length} {t.journal.articles}</p></div>}{filtered.length === 0 && <EmptyState message={t.journal.empty} />}</>
}

function Controls({ query, setQuery, category, setCategory, categories, placeholder, filterLabel }: { query: string; setQuery: (value: string) => void; category: string; setCategory: (value: string) => void; categories: Array<{ value: string; label: string }>; placeholder: string; filterLabel: string }) {
  return <div className="controlBar"><label className="searchField"><svg viewBox="0 0 20 20" fill="none" aria-hidden xmlns="http://www.w3.org/2000/svg"><path d="M17.5 17.5L13.8835 13.8835M9.16667 15.8333C5.48477 15.8333 2.5 12.8486 2.5 9.16667C2.5 5.48477 5.48477 2.5 9.16667 2.5C12.8486 2.5 15.8333 5.48477 15.8333 9.16667C15.8333 12.8486 12.8486 15.8333 9.16667 15.8333Z" stroke="currentColor" strokeLinecap="round" strokeWidth="2" /></svg><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder={placeholder} aria-label={placeholder.replace('…', '')} /></label><div className="filterRow" role="group" aria-label={filterLabel}>{categories.map((item) => <button key={item.value} className={category === item.value ? 'active' : ''} type="button" onClick={() => setCategory(item.value)}>{item.label}</button>)}</div></div>
}

function EmptyState({ message }: { message: string }) { return <p className="emptyState">{message}</p> }
