import type { FastifyPluginAsyncZod } from 'fastify-type-provider-zod'
import { z } from 'zod'
import { createLink, createLinkInput } from '@/app/functions/create-link'
import { ShortUrlAlreadyExists } from '@/app/functions/errors/short-url-already-exists'
import { isRight, unwrapEither } from '@/infra/shared/either'

export const createLinkRoute: FastifyPluginAsyncZod = async server => {
  server.post(
    '/links',
    {
      schema: {
        summary: 'Create a short link',
        tags: ['links'],
        body: createLinkInput,
        response: {
          201: z.object({
            id: z.string(),
            originalUrl: z.string(),
            shortUrl: z.string(),
            accessCount: z.number(),
            createdAt: z.date(),
          }),
          400: z.object({ message: z.string() }).loose(),
          409: z.object({ message: z.string() }),
        },
      },
    },
    async (request, reply) => {
      const result = await createLink(request.body)

      if (isRight(result)) {
        return reply.status(201).send(unwrapEither(result).link)
      }

      const error = unwrapEither(result)

      if (error instanceof ShortUrlAlreadyExists) {
        return reply.status(409).send({ message: error.message })
      }

      return reply.status(400).send({ message: error.message })
    }
  )
}
