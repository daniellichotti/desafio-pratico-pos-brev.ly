import type { FastifyPluginAsyncZod } from 'fastify-type-provider-zod'
import { z } from 'zod'
import { incrementLinkAccess } from '@/app/functions/increment-link-access'
import { isRight, unwrapEither } from '@/infra/shared/either'

export const incrementLinkAccessRoute: FastifyPluginAsyncZod = async server => {
  server.patch(
    '/links/:id/access',
    {
      schema: {
        summary: 'Increment the access count of a link',
        tags: ['links'],
        params: z.object({
          id: z.string(),
        }),
        response: {
          200: z.object({ accessCount: z.number() }),
          404: z.object({ message: z.string() }),
        },
      },
    },
    async (request, reply) => {
      const result = await incrementLinkAccess({ id: request.params.id })

      if (isRight(result)) {
        return reply.status(200).send(unwrapEither(result))
      }

      return reply.status(404).send({ message: unwrapEither(result).message })
    }
  )
}
