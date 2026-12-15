import { randomUUID } from 'node:crypto'
import { eq } from 'drizzle-orm'
import { describe, expect, it } from 'vitest'
import { createLink } from '@/app/functions/create-link'
import { InvalidShortUrl } from '@/app/functions/errors/invalid-short-url'
import { ShortUrlAlreadyExists } from '@/app/functions/errors/short-url-already-exists'
import { db } from '@/infra/db'
import { schema } from '@/infra/db/schemas'
import { isLeft, isRight, unwrapEither } from '@/infra/shared/either'
import { makeLink } from '@/test/factories/make-link'

describe('create link', () => {
  it('should be able to create a link', async () => {
    const shortUrl = `link-${randomUUID().slice(0, 8)}`

    const sut = await createLink({
      originalUrl: 'https://rocketseat.com.br',
      shortUrl,
    })

    expect(isRight(sut)).toBe(true)

    const result = await db
      .select()
      .from(schema.links)
      .where(eq(schema.links.shortUrl, shortUrl))

    expect(result).toHaveLength(1)
    expect(result[0].accessCount).toBe(0)
  })

  it.each(['com espaco', 'barra/invalida', 'acentuação', 'ab', 'a'.repeat(33)])(
    'should not be able to create a link with malformed short url "%s"',
    async shortUrl => {
      const sut = await createLink({
        originalUrl: 'https://rocketseat.com.br',
        shortUrl,
      })

      expect(isLeft(sut)).toBe(true)
      expect(unwrapEither(sut)).toBeInstanceOf(InvalidShortUrl)
    }
  )

  it('should not be able to create a link with an invalid original url', async () => {
    const sut = await createLink({
      originalUrl: 'not-a-url',
      shortUrl: `link-${randomUUID().slice(0, 8)}`,
    })

    expect(isLeft(sut)).toBe(true)
  })

  it('should not be able to create a link with an existing short url', async () => {
    const existing = await makeLink()

    const sut = await createLink({
      originalUrl: 'https://rocketseat.com.br',
      shortUrl: existing.shortUrl,
    })

    expect(isLeft(sut)).toBe(true)
    expect(unwrapEither(sut)).toBeInstanceOf(ShortUrlAlreadyExists)
  })
})
