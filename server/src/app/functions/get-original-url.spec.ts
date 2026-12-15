import { randomUUID } from 'node:crypto'
import { describe, expect, it } from 'vitest'
import { LinkNotFound } from '@/app/functions/errors/link-not-found'
import { getOriginalUrl } from '@/app/functions/get-original-url'
import { isLeft, isRight, unwrapEither } from '@/infra/shared/either'
import { makeLink } from '@/test/factories/make-link'

describe('get original url', () => {
  it('should be able to get the original url by its short url', async () => {
    const link = await makeLink({ originalUrl: 'https://rocketseat.com.br' })

    const sut = await getOriginalUrl({ shortUrl: link.shortUrl })

    expect(isRight(sut)).toBe(true)
    expect(unwrapEither(sut)).toEqual({
      id: link.id,
      originalUrl: 'https://rocketseat.com.br',
      shortUrl: link.shortUrl,
    })
  })

  it('should not be able to get a non-existent short url', async () => {
    const sut = await getOriginalUrl({ shortUrl: randomUUID() })

    expect(isLeft(sut)).toBe(true)
    expect(unwrapEither(sut)).toBeInstanceOf(LinkNotFound)
  })
})
