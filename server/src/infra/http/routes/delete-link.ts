import type { FastifyPluginAsyncZod } from 'fastify-type-provider-zod'
import { z } from 'zod'
import { deleteLink } from '@/app/functions/delete-link'
import { isRight, unwrapEither } from '@/infra/shared/either'

export const deleteLinkRoute: FastifyPluginAsyncZod = async server => {
  server.delete(
    '/links/:id',
    {
      schema: {
        summary: 'Delete a link',
        tags: ['links'],
        params: z.object({
          id: z.string(),
        }),
        response: {
          204: z.null().describe('Link deleted'),
          404: z.object({ message: z.string() }),
        },
      },
    },
    async (request, reply) => {
      const result = await deleteLink({ id: request.params.id })

      if (isRight(result)) {
        return reply.status(204).send(null)
      }

      return reply.status(404).send({ message: unwrapEither(result).message })
    }
  )
}
