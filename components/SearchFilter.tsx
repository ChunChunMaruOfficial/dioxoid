'use client'

import { useMemo, useState } from 'react'

import { JournalIndexCard, WorkIndexCard } from '@/components/Cards'
import type { JournalIndexItem, Locale, WorkIndexItem } from '@/content/site'
import { getUI } from '@/content/ui'
import type { CategoryOption } from '@/lib/cms'

const ALL = '__all'
const PAGE = 4
const matches = (query: string, ...fields: string[]) => { const needle = query.trim().toLowerCase(); return !needle || fields.some((field) => field.toLowerCase().includes(needle)) }

function useIndexState() {
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState(ALL)
  const [visibleCount, setVisibleCount] = useState(PAGE)
  return { query, category, visibleCount, setVisibleCount, changeQuery: (value: string) => { setQuery(value); setVisibleCount(PAGE) }, changeCategory: (value: string) => { setCategory(value); setVisibleCount(PAGE) } }
}

export function WorkSearch({ items, categories, locale }: { items: WorkIndexItem[]; categories: CategoryOption[]; locale: Locale }) {
  const { query, category, visibleCount, setVisibleCount, changeQuery, changeCategory } = useIndexState()
  const t = getUI(locale)
  const filtered = useMemo(() => items.filter((item) => matches(query, item.title, item.services, item.industry) && (category === ALL || item.categorySlug === category)), [category, items, query])
  const visible = filtered.slice(0, visibleCount)
  return <><Controls query={query} setQuery={changeQuery} category={category} setCategory={changeCategory} categories={[{ slug: ALL, label: t.work.all }, ...categories]} placeholder={t.work.search} filterLabel={locale === 'ru' ? 'Фильтры проектов' : 'Project filters'} className="workControls" /><div className="staggeredIndex workIndex shell shellWide">{visible.map((item, index) => <WorkIndexCard key={item.slug} item={item} locale={locale} priority={index === 0} />)}</div>{filtered.length > 0 && <div className="workLoadMore">{visibleCount < filtered.length && <button className="button buttonOutline" type="button" onClick={() => setVisibleCount((count) => Math.min(filtered.length, count + PAGE))}>{t.work.more}</button>}<p>{visible.length} {t.work.of} {filtered.length} {t.work.projects}</p></div>}{filtered.length === 0 && <EmptyState message={t.work.empty} />}</>
}

export function JournalSearch({ items, categories, locale }: { items: JournalIndexItem[]; categories: CategoryOption[]; locale: Locale }) {
  const { query, category, visibleCount, setVisibleCount, changeQuery, changeCategory } = useIndexState()
  const t = getUI(locale)
  const filtered = useMemo(() => items.filter((item) => matches(query, item.title, item.excerpt) && (category === ALL || item.categorySlug === category)), [category, items, query])
  const visible = filtered.slice(0, visibleCount)
  return <><Controls query={query} setQuery={changeQuery} category={category} setCategory={changeCategory} categories={[{ slug: ALL, label: t.journal.all }, ...categories]} placeholder={t.journal.search} filterLabel={locale === 'ru' ? 'Фильтры статей' : 'Article filters'} className="journalControls" /><div className="staggeredIndex journalIndex shell">{visible.map((item) => <JournalIndexCard key={item.articleSlug} item={item} locale={locale} />)}</div>{filtered.length > 0 && <div className="workLoadMore journalLoadMore">{visibleCount < filtered.length && <button className="button buttonOutline" type="button" onClick={() => setVisibleCount((count) => Math.min(filtered.length, count + PAGE))}>{t.journal.more}</button>}<p>{visible.length} {t.journal.of} {filtered.length} {t.journal.articles}</p></div>}{filtered.length === 0 && <EmptyState message={t.journal.empty} />}</>
}

function Controls({ query, setQuery, category, setCategory, categories, placeholder, filterLabel, className }: { query: string; setQuery: (value: string) => void; category: string; setCategory: (value: string) => void; categories: CategoryOption[]; placeholder: string; filterLabel: string; className: string }) {
  return <div className={`controlBar ${className}`}><label className="searchField"><svg viewBox="0 0 20 20" fill="none" aria-hidden xmlns="http://www.w3.org/2000/svg"><path d="M17.5 17.5L13.8835 13.8835M9.16667 15.8333C5.48477 15.8333 2.5 12.8486 2.5 9.16667C2.5 5.48477 5.48477 2.5 9.16667 2.5C12.8486 2.5 15.8333 5.48477 15.8333 9.16667C15.8333 12.8486 12.8486 15.8333 9.16667 15.8333Z" stroke="currentColor" strokeLinecap="round" strokeWidth="2" /></svg><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder={placeholder} aria-label={placeholder.replace('…', '')} /></label><div className="filterRow" role="group" aria-label={filterLabel}>{categories.map((item) => <button key={item.slug} className={category === item.slug ? 'active' : ''} type="button" aria-pressed={category === item.slug} onClick={() => setCategory(item.slug)}>{item.label}</button>)}</div></div>
}

function EmptyState({ message }: { message: string }) { return <p className="emptyState">{message}</p> }
