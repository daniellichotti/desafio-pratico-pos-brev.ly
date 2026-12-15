import { uuidv7 } from 'uuidv7'
import { describe, expect, it } from 'vitest'
import { getLinks } from '@/app/functions/get-links'
import { isRight, unwrapEither } from '@/infra/shared/either'
import { makeLink } from '@/test/factories/make-link'

describe('get links', () => {
  it('should be able to list links newest first', async () => {
    const link1 = await makeLink()
    const link2 = await makeLink()
    const link3 = await makeLink()

    const sut = await getLinks({ pageSize: 3 })

    expect(isRight(sut)).toBe(true)
    expect(unwrapEither(sut).links.map(link => link.id)).toEqual([
      link3.id,
      link2.id,
      link1.id,
    ])
  })

  it('should be able to paginate links with a cursor', async () => {
    const link1 = await makeLink()
    const link2 = await makeLink()
    const link3 = await makeLink()

    // A fresh uuidv7 is "newer" than every link created above.
    const firstPage = unwrapEither(
      await getLinks({ cursor: uuidv7(), pageSize: 2 })
    )

    expect(firstPage.links.map(link => link.id)).toEqual([link3.id, link2.id])
    expect(firstPage.nextCursor).toBe(link2.id)

    const secondPage = unwrapEither(
      await getLinks({ cursor: firstPage.nextCursor ?? undefined, pageSize: 1 })
    )

    expect(secondPage.links.map(link => link.id)).toEqual([link1.id])
  })

  it('should return a null cursor when there are no more links', async () => {
    const sut = unwrapEither(
      await getLinks({ cursor: '00000000-0000-0000-0000-000000000000' })
    )

    expect(sut.links).toEqual([])
    expect(sut.nextCursor).toBeNull()
  })
})
