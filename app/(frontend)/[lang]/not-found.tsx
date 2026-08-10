'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'

export default function LocalizedNotFound() {
  const russian = usePathname().startsWith('/ru')
  return <main className="notFound"><span>404</span><h1>{russian ? <>Не туда.<br /><em>Вернёмся.</em></> : <>Wrong turn.<br /><em>Good recovery.</em></>}</h1><p>{russian ? 'Запрошенная страница не существует или была перемещена.' : 'The page you requested does not exist or has moved.'}</p><Link className="button buttonDark" href={russian ? '/ru' : '/en'}>{russian ? 'На главную' : 'Back home'}</Link></main>
}
