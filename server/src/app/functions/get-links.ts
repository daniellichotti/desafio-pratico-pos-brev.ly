import { desc, lt } from 'drizzle-orm'
import { z } from 'zod'
import { db } from '@/infra/db'
import { schema } from '@/infra/db/schemas'
import { type Either, makeRight } from '@/infra/shared/either'

export const getLinksInput = z.object({
  cursor: z.string().optional(),
  pageSize: z.coerce.number().int().min(1).max(100).default(20),
})

type GetLinksInput = z.input<typeof getLinksInput>

type GetLinksOutput = {
  links: {
    id: string
    originalUrl: string
    shortUrl: string
    accessCount: number
    createdAt: Date
  }[]
  nextCursor: string | null
}

/**
 * Keyset pagination: ids are uuidv7 (time ordered), so "id < cursor" walks the
 * primary key index from newest to oldest without the cost of OFFSET.
 */
export async function getLinks(
  input: GetLinksInput
): Promise<Either<never, GetLinksOutput>> {
  const { cursor, pageSize } = getLinksInput.parse(input)

  const rows = await db
    .select({
      id: schema.links.id,
      originalUrl: schema.links.originalUrl,
      shortUrl: schema.links.shortUrl,
      accessCount: schema.links.accessCount,
      createdAt: schema.links.createdAt,
    })
    .from(schema.links)
    .where(cursor ? lt(schema.links.id, cursor) : undefined)
    .orderBy(desc(schema.links.id))
    .limit(pageSize + 1)

  const hasMore = rows.length > pageSize
  const links = hasMore ? rows.slice(0, pageSize) : rows

  return makeRight({
    links,
    nextCursor: hasMore ? links[links.length - 1].id : null,
  })
}
