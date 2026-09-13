import { revalidatePath } from 'next/cache'
import { NextRequest, NextResponse } from 'next/server'

import { revalidateToken } from '@/lib/env'

/**
 * Invalidates every cached page. Called by the server itself right after it starts
 * (instrumentation.ts), so pages prerendered while the database was unreachable during the
 * build are rendered from the CMS on the next request. Also usable as a manual webhook.
 */
export async function POST(request: NextRequest) {
  if (request.headers.get('x-revalidate-token') !== revalidateToken()) return NextResponse.json({ message: 'Unauthorized' }, { status: 401 })
  revalidatePath('/', 'layout')
  return NextResponse.json({ revalidated: true })
}
