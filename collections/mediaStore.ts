import fs from 'node:fs/promises'
import path from 'node:path'
import type { CollectionAfterChangeHook, CollectionAfterDeleteHook, CollectionConfig, Payload, PayloadRequest } from 'payload'

/**
 * Uploaded files are kept in the database as well as on disk.
 *
 * Container hosts (Railway) wipe the filesystem on every deploy, so a file that lived only in media/
 * vanished while its Media document stayed — the site then showed broken images. Postgres survives
 * deploys, so every upload is copied into `media-files`; when the disk copy is missing, the file
 * endpoint restores it from there. With Vercel Blob (BLOB_READ_WRITE_TOKEN) none of this runs.
 */
export const mediaDir = path.resolve(process.env.MEDIA_DIR || 'media')

export const MediaFiles: CollectionConfig = {
  slug: 'media-files',
  admin: { hidden: true },
  // Local API only (overrideAccess); the files themselves are served by the media endpoint.
  access: { read: () => false, create: () => false, update: () => false, delete: () => false },
  fields: [
    { name: 'filename', type: 'text', required: true, unique: true, index: true },
    { name: 'mimeType', type: 'text' },
    // Base64 of the file; Payload caps text at 40 000 characters unless told otherwise.
    { name: 'data', type: 'textarea', required: true, maxLength: Number.MAX_SAFE_INTEGER },
  ],
}

type FileRow = { id: number | string; filename: string; mimeType?: string | null; data: string }

async function findRow(payload: Payload, filename: string, req?: PayloadRequest) {
  const found = await payload.find({ collection: 'media-files' as never, where: { filename: { equals: filename } }, limit: 1, depth: 0, pagination: false, req })
  return found.docs[0] as unknown as FileRow | undefined
}

/** Copies a file into the database (replacing an earlier copy under the same name). */
export async function storeFile(payload: Payload, filename: string, buffer: Buffer, mimeType?: string | null, req?: PayloadRequest) {
  const data = { filename, mimeType: mimeType || null, data: buffer.toString('base64') }
  const existing = await findRow(payload, filename, req)
  if (existing) await payload.update({ collection: 'media-files' as never, id: existing.id, data: data as never, req })
  else await payload.create({ collection: 'media-files' as never, data: data as never, req })
}

/** Whether the database holds a copy of the file. */
export async function hasStoredFile(payload: Payload, filename: string) {
  return (await payload.count({ collection: 'media-files' as never, where: { filename: { equals: filename } } })).totalDocs > 0
}

const readDisk = (filename: string) => fs.readFile(path.join(mediaDir, filename)).catch(() => undefined)

/** A new or replaced upload: Payload has written it to disk by now, so copy what it wrote. */
const storeUpload: CollectionAfterChangeHook = async ({ doc, previousDoc, req }) => {
  const filename = typeof doc?.filename === 'string' ? doc.filename : ''
  if (!filename || (!req.file && previousDoc?.filename === filename)) return doc
  const buffer = (await readDisk(filename)) || req.file?.data
  if (buffer) await storeFile(req.payload, filename, buffer, doc.mimeType, req)
  else req.payload.logger.error(`media: ${filename} was uploaded but could not be read back to keep a copy`)
  if (previousDoc?.filename && previousDoc.filename !== filename) await removeStored(req, previousDoc.filename)
  return doc
}

async function removeStored(req: PayloadRequest, filename: string) {
  await req.payload.delete({ collection: 'media-files' as never, where: { filename: { equals: filename } }, req })
}

const removeUpload: CollectionAfterDeleteHook = async ({ doc, req }) => {
  if (typeof doc?.filename === 'string' && doc.filename) await removeStored(req, doc.filename)
  return doc
}

/** File endpoint: a file missing on disk is served from the database and written back to disk. */
async function serveStored(req: PayloadRequest, { params: { filename } }: { params: { filename: string } }): Promise<Response | void> {
  const target = path.resolve(mediaDir, filename)
  if (!target.startsWith(mediaDir + path.sep)) return
  if (await fs.stat(target).then(() => true, () => false)) return // Payload serves it from disk.
  const row = await findRow(req.payload, filename)
  if (!row) {
    req.payload.logger.warn(`media: ${filename} is missing on disk and in the database — upload it again in the admin`)
    return new Response('Not Found', { status: 404 })
  }
  const buffer = Buffer.from(row.data, 'base64')
  await fs.mkdir(mediaDir, { recursive: true }).then(() => fs.writeFile(target, buffer)).catch(() => {})
  return new Response(new Uint8Array(buffer), { headers: { 'Content-Type': row.mimeType || 'application/octet-stream', 'Content-Length': String(buffer.length) } })
}

/**
 * Gives every Media document a database copy of its file, taken from disk or from the bundled public/media/.
 * Returns the file names that exist nowhere any more — they have to be uploaded again.
 */
export async function backfillStoredFiles(payload: Payload) {
  if (process.env.BLOB_READ_WRITE_TOKEN) return { stored: [], lost: [] }
  const docs = (await payload.find({ collection: 'media', pagination: false, depth: 0 })).docs as Array<{ filename?: string | null; mimeType?: string | null }>
  const stored: string[] = []
  const lost: string[] = []
  for (const { filename, mimeType } of docs) {
    if (!filename || await hasStoredFile(payload, filename)) continue
    const buffer = (await readDisk(filename)) || await fs.readFile(path.resolve('public', 'media', filename)).catch(() => undefined)
    if (buffer) { await storeFile(payload, filename, buffer, mimeType); stored.push(filename) } else lost.push(filename)
  }
  return { stored, lost }
}

/** Wires the database copy into an upload collection. */
export function withStoredFiles(collection: CollectionConfig): CollectionConfig {
  if (process.env.BLOB_READ_WRITE_TOKEN) return collection
  const upload = typeof collection.upload === 'object' ? collection.upload : {}
  return {
    ...collection,
    hooks: { ...collection.hooks, afterChange: [...(collection.hooks?.afterChange || []), storeUpload], afterDelete: [...(collection.hooks?.afterDelete || []), removeUpload] },
    upload: { ...upload, staticDir: mediaDir, handlers: [...(upload.handlers || []), serveStored as never] },
  }
}
