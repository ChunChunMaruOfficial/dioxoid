/**
 * On long-running servers (Railway, Docker, VPS): once the server is listening, invalidate the
 * page cache so nothing prerendered at build time — possibly without database access — outlives
 * the deploy. Serverless platforms build with the database available, so this is skipped there.
 */
export async function register() {
  if (process.env.NEXT_RUNTIME !== 'nodejs' || process.env.NODE_ENV !== 'production' || process.env.VERCEL || process.env.NEXT_PHASE === 'phase-production-build') return
  const { revalidateToken } = await import('./lib/env')
  const url = `http://127.0.0.1:${process.env.PORT || 3000}/cms-revalidate`
  let attempts = 0
  const attempt = () => {
    fetch(url, { method: 'POST', headers: { 'x-revalidate-token': revalidateToken() } })
      .then((response) => { if (!response.ok) throw new Error(String(response.status)); console.log('[cms] Page cache refreshed after start.') })
      .catch(() => { if (++attempts < 30) setTimeout(attempt, 1000).unref() })
  }
  setTimeout(attempt, 500).unref()
}
