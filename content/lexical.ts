/**
 * Turns an editor's article HTML (p, h2–h4, ol/ul with li, br) into Payload's Lexical rich text,
 * keeping every word as written. Anything it does not understand throws instead of being dropped.
 */

type Node = Record<string, unknown>

const entities: Record<string, string> = { mdash: '—', ndash: '–', laquo: '«', raquo: '»', bdquo: '„', ldquo: '“', rdquo: '”', lsquo: '‘', rsquo: '’', hellip: '…', nbsp: ' ', amp: '&', quot: '"', apos: "'", lt: '<', gt: '>' }

function decode(text: string) {
  return text.replace(/&(#x[\da-f]+|#\d+|[a-z]+);/gi, (match, name: string) => {
    if (name[0] === '#') return String.fromCodePoint(name[1].toLowerCase() === 'x' ? Number.parseInt(name.slice(2), 16) : Number(name.slice(1)))
    const value = entities[name.toLowerCase()]
    if (value === undefined) throw new Error(`Unknown HTML entity ${match}`)
    return value
  })
}

const block = (type: string, children: Node[], extra: Node = {}): Node => ({ type, version: 1, format: '', indent: 0, direction: 'ltr', ...extra, children })
const text = (value: string): Node => ({ type: 'text', version: 1, text: value, format: 0, detail: 0, mode: 'normal', style: '' })

/** Inline content: text and line breaks (other inline tags are not expected in editor copy). */
function inline(html: string): Node[] {
  const inner = html.replace(/^\s*<p\b[^>]*>([\s\S]*)<\/p>\s*$/i, '$1')
  if (/<(?!br\b)[a-z]/i.test(inner)) throw new Error(`Unsupported inline markup: ${inner.slice(0, 80)}`)
  const nodes: Node[] = []
  inner.split(/<br\s*\/?>/i).forEach((part, index) => {
    if (index > 0) nodes.push({ type: 'linebreak', version: 1 })
    const value = decode(part.replace(/\s+/g, ' ')).trim()
    if (value) nodes.push(text(value))
  })
  return nodes
}

export function htmlToLexical(html: string) {
  const children: Node[] = []
  const rest = html.replace(/<(p|h[2-4]|ol|ul)\b[^>]*>([\s\S]*?)<\/\1>/gi, (_, tag: string, inner: string) => {
    const name = tag.toLowerCase()
    if (name === 'p') children.push(block('paragraph', inline(inner), { textFormat: 0 }))
    else if (name[0] === 'h') children.push(block('heading', inline(inner), { tag: name }))
    else {
      const items = [...inner.matchAll(/<li\b[^>]*>([\s\S]*?)<\/li>/gi)].map((match, index) => block('listitem', inline(match[1]), { value: index + 1 }))
      children.push(block('list', items, { listType: name === 'ol' ? 'number' : 'bullet', start: 1, tag: name }))
    }
    return ''
  })
  if (rest.trim()) throw new Error(`Unsupported article markup: ${rest.trim().slice(0, 80)}`)
  return { root: block('root', children) }
}
