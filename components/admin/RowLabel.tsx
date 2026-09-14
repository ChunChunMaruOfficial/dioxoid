'use client'

import { useRowLabel } from '@payloadcms/ui'

/** Collapsed array rows show their content instead of “Row 01”. */
function RowLabel({ field }: { field: string }) {
  const { data, rowNumber } = useRowLabel<Record<string, unknown>>()
  const value = data?.[field]
  const number = String((rowNumber ?? 0) + 1).padStart(2, '0')
  return <span>{typeof value === 'string' && value.trim() ? `${number} · ${value}` : number}</span>
}

export const TitleRowLabel = () => <RowLabel field="title" />
export const HeadingRowLabel = () => <RowLabel field="heading" />
export const LinkRowLabel = () => <RowLabel field="label" />
