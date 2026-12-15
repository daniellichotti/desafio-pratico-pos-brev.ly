import { randomUUID } from 'node:crypto'
import { describe, expect, it, vi } from 'vitest'
import { exportLinks } from '@/app/functions/export-links'
import { isRight, unwrapEither } from '@/infra/shared/either'
import * as storage from '@/infra/storage/upload-file-to-storage'
import { makeLink } from '@/test/factories/make-link'

describe('export links', () => {
  it('should be able to export links to a csv', async () => {
    const uploadStub = vi
      .spyOn(storage, 'uploadFileToStorage')
      .mockImplementationOnce(async () => {
        return {
          key: `downloads/${randomUUID()}-links.csv`,
          url: 'https://storage.test/downloads/links.csv',
        }
      })

    const link1 = await makeLink({ accessCount: 3 })
    const link2 = await makeLink()

    const sut = await exportLinks()

    const { contentStream, contentType, folder } = uploadStub.mock.calls[0][0]

    const csvAsString = await new Promise<string>((resolve, reject) => {
      const chunks: Buffer[] = []

      contentStream.on('data', (chunk: Buffer) => chunks.push(chunk))
      contentStream.on('end', () =>
        resolve(Buffer.concat(chunks).toString('utf-8'))
      )
      contentStream.on('error', reject)
    })

    const csvAsArray = csvAsString
      .trim()
      .split('\n')
      .map(row => row.split(','))

    expect(isRight(sut)).toBe(true)
    expect(unwrapEither(sut).reportUrl).toBe(
      'https://storage.test/downloads/links.csv'
    )
    expect(contentType).toBe('text/csv')
    expect(folder).toBe('downloads')

    expect(csvAsArray[0]).toEqual([
      'URL original',
      'URL encurtada',
      'Acessos',
      'Criado em',
    ])
    expect(csvAsArray).toContainEqual([
      link1.originalUrl,
      link1.shortUrl,
      '3',
      link1.createdAt.toISOString(),
    ])
    expect(csvAsArray).toContainEqual([
      link2.originalUrl,
      link2.shortUrl,
      '0',
      link2.createdAt.toISOString(),
    ])
  })
})
