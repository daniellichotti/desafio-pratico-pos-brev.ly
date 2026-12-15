import { eq } from 'drizzle-orm'
import { uuidv7 } from 'uuidv7'
import { describe, expect, it } from 'vitest'
import { LinkNotFound } from '@/app/functions/errors/link-not-found'
import { incrementLinkAccess } from '@/app/functions/increment-link-access'
import { db } from '@/infra/db'
import { schema } from '@/infra/db/schemas'
import { isLeft, isRight, unwrapEither } from '@/infra/shared/either'
import { makeLink } from '@/test/factories/make-link'

describe('increment link access', () => {
  it('should be able to increment the access count of a link', async () => {
    const link = await makeLink()

    const sut = await incrementLinkAccess({ id: link.id })

    expect(isRight(sut)).toBe(true)
    expect(unwrapEither(sut)).toEqual({ accessCount: 1 })
  })

  it('should not lose increments under concurrent accesses', async () => {
    const link = await makeLink()

    await Promise.all(
      Array.from({ length: 10 }, () => incrementLinkAccess({ id: link.id }))
    )

    const [result] = await db
      .select({ accessCount: schema.links.accessCount })
      .from(schema.links)
      .where(eq(schema.links.id, link.id))

    expect(result.accessCount).toBe(10)
  })

  it('should not be able to increment a non-existent link', async () => {
    const sut = await incrementLinkAccess({ id: uuidv7() })

    expect(isLeft(sut)).toBe(true)
    expect(unwrapEither(sut)).toBeInstanceOf(LinkNotFound)
  })
})
