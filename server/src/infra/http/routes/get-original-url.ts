import type { FastifyPluginAsyncZod } from 'fastify-type-provider-zod'
import { z } from 'zod'
import { getOriginalUrl } from '@/app/functions/get-original-url'
import { isRight, unwrapEither } from '@/infra/shared/either'

export const getOriginalUrlRoute: FastifyPluginAsyncZod = async server => {
  server.get(
    '/links/:shortUrl',
    {
      schema: {
        summary: 'Get the original URL of a short link',
        tags: ['links'],
        params: z.object({
          shortUrl: z.string(),
        }),
        response: {
          200: z.object({
            id: z.string(),
            originalUrl: z.string(),
            shortUrl: z.string(),
          }),
          404: z.object({ message: z.string() }),
        },
      },
    },
    async (request, reply) => {
      const result = await getOriginalUrl({
        shortUrl: request.params.shortUrl,
      })

      if (isRight(result)) {
        return reply.status(200).send(unwrapEither(result))
      }

      return reply.status(404).send({ message: unwrapEither(result).message })
    }
  )
}
