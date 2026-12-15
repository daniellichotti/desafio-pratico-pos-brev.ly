import { eq } from 'drizzle-orm'
import { z } from 'zod'
import { db } from '@/infra/db'
import { schema } from '@/infra/db/schemas'
import { type Either, makeLeft, makeRight } from '@/infra/shared/either'
import { InvalidShortUrl } from './errors/invalid-short-url'
import { ShortUrlAlreadyExists } from './errors/short-url-already-exists'

export const createLinkInput = z.object({
  originalUrl: z.url({ protocol: /^https?$/ }),
  shortUrl: z
    .string()
    .min(3)
    .max(32)
    .regex(/^[a-zA-Z0-9_-]+$/),
})

type CreateLinkInput = z.input<typeof createLinkInput>

type CreateLinkOutput = {
  link: {
    id: string
    originalUrl: string
    shortUrl: string
    accessCount: number
    createdAt: Date
  }
}

const UNIQUE_VIOLATION = '23505'

function isUniqueViolation(error: unknown) {
  const pgError = (error as { cause?: { code?: string } })?.cause ?? error

  return (pgError as { code?: string })?.code === UNIQUE_VIOLATION
}

export async function createLink(
  input: CreateLinkInput
): Promise<Either<InvalidShortUrl | ShortUrlAlreadyExists, CreateLinkOutput>> {
  const parsed = createLinkInput.safeParse(input)

  if (!parsed.success) {
    return makeLeft(new InvalidShortUrl())
  }

  const { originalUrl, shortUrl } = parsed.data

  const [existing] = await db
    .select({ id: schema.links.id })
    .from(schema.links)
    .where(eq(schema.links.shortUrl, shortUrl))

  if (existing) {
    return makeLeft(new ShortUrlAlreadyExists())
  }

  try {
    const [link] = await db
      .insert(schema.links)
      .values({ originalUrl, shortUrl })
      .returning()

    return makeRight({ link })
  } catch (error) {
    // Two concurrent requests can pass the check above; the unique constraint decides.
    if (isUniqueViolation(error)) {
      return makeLeft(new ShortUrlAlreadyExists())
    }

    throw error
  }
}
