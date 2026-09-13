'use client'

import { RefreshRouteOnSave } from '@payloadcms/live-preview-react'
import { usePathname, useRouter } from 'next/navigation'
import { useSyncExternalStore } from 'react'

const noSubscription = () => () => {}

/** Mounted only in draft mode: re-renders on every admin save/autosave and offers a way out. */
export function PreviewControls({ serverURL, label, exitLabel }: { serverURL: string; label: string; exitLabel: string }) {
  const router = useRouter()
  const pathname = usePathname()
  // Inside the admin's live-preview iframe the editor already knows they are previewing.
  const embedded = useSyncExternalStore(noSubscription, () => window.self !== window.top, () => true)
  return <>
    <RefreshRouteOnSave serverURL={serverURL} refresh={() => router.refresh()} />
    {!embedded && <div className="previewBar" role="status"><span>{label}</span><a href={`/preview/exit?path=${encodeURIComponent(pathname)}`}>{exitLabel}</a></div>}
  </>
}
