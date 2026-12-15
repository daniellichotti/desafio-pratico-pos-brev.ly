import { eq, sql } from 'drizzle-orm'
import { z } from 'zod'
import { db } from '@/infra/db'
import { schema } from '@/infra/db/schemas'
import { type Either, makeLeft, makeRight } from '@/infra/shared/either'
import { LinkNotFound } from './errors/link-not-found'

const incrementLinkAccessInput = z.object({
  id: z.string(),
})

type IncrementLinkAccessInput = z.input<typeof incrementLinkAccessInput>

type IncrementLinkAccessOutput = {
  accessCount: number
}

export async function incrementLinkAccess(
  input: IncrementLinkAccessInput
): Promise<Either<LinkNotFound, IncrementLinkAccessOutput>> {
  const { id } = incrementLinkAccessInput.parse(input)

  // Atomic increment in the database, safe under concurrent accesses.
  const [link] = await db
    .update(schema.links)
    .set({ accessCount: sql`${schema.links.accessCount} + 1` })
    .where(eq(schema.links.id, id))
    .returning({ accessCount: schema.links.accessCount })

  if (!link) {
    return makeLeft(new LinkNotFound())
  }

  return makeRight(link)
}
