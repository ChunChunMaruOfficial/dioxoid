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
  return <><Controls query={query} setQuery={changeQuery} category={category} setCategory={changeCategory} categories={categories} placeholder={t.work.search} filterLabel={locale === 'ru' ? 'Фильтры проектов' : 'Project filters'} /><div className="staggeredIndex shell">{visible.map((item, index) => <WorkIndexCard key={item.slug} item={item} locale={locale} priority={index === 0} />)}</div>{filtered.length > 0 && <div className="workLoadMore">{visibleCount < filtered.length && <button className="button buttonOutline" type="button" onClick={() => setVisibleCount((count) => Math.min(filtered.length, count + 4))}>{t.work.more}</button>}<p>{visible.length} {t.work.of} {filtered.length} {t.work.projects}</p></div>}{filtered.length === 0 && <EmptyState message={t.work.empty} />}</>
}

export function JournalSearch({ items, locale }: { items: JournalIndexItem[]; locale: Locale }) {
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState('All')
  const t = getUI(locale)
  const categories = ['All', 'Tech', 'Design', 'Development', 'Business'].map((value) => ({ value, label: value === 'All' ? t.journal.all : categoryLabel(locale, value) }))
  const filtered = useMemo(() => items.filter((item) => item.title.toLowerCase().includes(query.trim().toLowerCase()) && (category === 'All' || item.category === category)), [category, items, query])
  return <><Controls query={query} setQuery={setQuery} category={category} setCategory={setCategory} categories={categories} placeholder={t.journal.search} filterLabel={locale === 'ru' ? 'Фильтры статей' : 'Article filters'} /><div className="staggeredIndex shell">{filtered.map((item) => <JournalIndexCard key={item.articleSlug} item={item} locale={locale} />)}</div>{filtered.length === 0 && <EmptyState message={t.journal.empty} />}</>
}

function Controls({ query, setQuery, category, setCategory, categories, placeholder, filterLabel }: { query: string; setQuery: (value: string) => void; category: string; setCategory: (value: string) => void; categories: Array<{ value: string; label: string }>; placeholder: string; filterLabel: string }) {
  return <div className="controlBar"><label className="searchField"><span aria-hidden>⌕</span><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder={placeholder} aria-label={placeholder.replace('…', '')} /></label><div className="filterRow" role="group" aria-label={filterLabel}>{categories.map((item) => <button key={item.value} className={category === item.value ? 'active' : ''} type="button" onClick={() => setCategory(item.value)}>{item.label}</button>)}</div></div>
}

function EmptyState({ message }: { message: string }) { return <p className="emptyState">{message}</p> }
