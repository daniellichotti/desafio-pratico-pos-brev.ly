import { PassThrough, Transform } from 'node:stream'
import { pipeline } from 'node:stream/promises'
import { stringify } from 'csv-stringify'
import { desc } from 'drizzle-orm'
import { db, pg } from '@/infra/db'
import { schema } from '@/infra/db/schemas'
import { type Either, makeRight } from '@/infra/shared/either'
import { uploadFileToStorage } from '@/infra/storage/upload-file-to-storage'

type ExportLinksOutput = {
  reportUrl: string
}

type ExportRow = {
  original_url: string
  short_url: string
  access_count: number
  created_at: Date | string
}

/**
 * Raw cursor rows bypass Drizzle's mapping, so "timestamp without time zone"
 * arrives as a plain string. Read it as UTC, the same way Drizzle does.
 */
function toUtcDate(value: Date | string) {
  return value instanceof Date ? value : new Date(`${value.replace(' ', 'T')}Z`)
}

export async function exportLinks(): Promise<Either<never, ExportLinksOutput>> {
  const { sql, params } = db
    .select({
      originalUrl: schema.links.originalUrl,
      shortUrl: schema.links.shortUrl,
      accessCount: schema.links.accessCount,
      createdAt: schema.links.createdAt,
    })
    .from(schema.links)
    .orderBy(desc(schema.links.id))
    .toSQL()

  // Streams rows in batches so memory stays flat no matter how many links exist.
  const cursor = pg.unsafe(sql, params as string[]).cursor(50)

  const csv = stringify({
    delimiter: ',',
    header: true,
    columns: [
      { key: 'original_url', header: 'URL original' },
      { key: 'short_url', header: 'URL encurtada' },
      { key: 'access_count', header: 'Acessos' },
      { key: 'created_at', header: 'Criado em' },
    ],
    cast: {
      date: value => value.toISOString(),
    },
  })

  const uploadToStorageStream = new PassThrough()

  const convertToCSVPipeline = pipeline(
    cursor,
    new Transform({
      objectMode: true,
      transform(chunks: ExportRow[], _encoding, callback) {
        for (const chunk of chunks) {
          this.push({ ...chunk, created_at: toUtcDate(chunk.created_at) })
        }

        callback()
      },
    }),
    csv,
    uploadToStorageStream
  )

  const uploadToStorage = uploadFileToStorage({
    contentType: 'text/csv',
    folder: 'downloads',
    fileName: 'links.csv',
    contentStream: uploadToStorageStream,
  })

  const [{ url }] = await Promise.all([uploadToStorage, convertToCSVPipeline])

  return makeRight({ reportUrl: url })
}
