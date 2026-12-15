import { eq } from 'drizzle-orm'
import { z } from 'zod'
import { db } from '@/infra/db'
import { schema } from '@/infra/db/schemas'
import { type Either, makeLeft, makeRight } from '@/infra/shared/either'
import { LinkNotFound } from './errors/link-not-found'

const getOriginalUrlInput = z.object({
  shortUrl: z.string(),
})

type GetOriginalUrlInput = z.input<typeof getOriginalUrlInput>

type GetOriginalUrlOutput = {
  id: string
  originalUrl: string
  shortUrl: string
}

export async function getOriginalUrl(
  input: GetOriginalUrlInput
): Promise<Either<LinkNotFound, GetOriginalUrlOutput>> {
  const { shortUrl } = getOriginalUrlInput.parse(input)

  const [link] = await db
    .select({
      id: schema.links.id,
      originalUrl: schema.links.originalUrl,
      shortUrl: schema.links.shortUrl,
    })
    .from(schema.links)
    .where(eq(schema.links.shortUrl, shortUrl))

  if (!link) {
    return makeLeft(new LinkNotFound())
  }

  return makeRight(link)
}
