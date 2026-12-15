import { zodResolver } from '@hookform/resolvers/zod'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { isAxiosError } from 'axios'
import { useForm } from 'react-hook-form'
import { toast } from 'sonner'
import { z } from 'zod'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { createLink } from '@/http/links'
import { SHORT_URL_PREFIX, SHORT_URL_REGEX, withProtocol } from '@/utils/links'

const INVALID_URL_MESSAGE = 'Informe uma url válida.'

const newLinkSchema = z.object({
  originalUrl: z
    .string()
    .trim()
    .min(1, INVALID_URL_MESSAGE)
    .transform(withProtocol)
    .pipe(
      z
        .url({ protocol: /^https?$/, error: INVALID_URL_MESSAGE })
        .refine(url => new URL(url).hostname.includes('.'), INVALID_URL_MESSAGE)
    ),
  shortUrl: z
    .string()
    .trim()
    .min(3, 'A url encurtada precisa ter pelo menos 3 caracteres.')
    .max(32, 'A url encurtada pode ter no máximo 32 caracteres.')
    .regex(
      SHORT_URL_REGEX,
      'Use apenas letras, números, hífen ou underline, sem espaços.'
    ),
})

type NewLinkFormInput = z.input<typeof newLinkSchema>
type NewLinkFormOutput = z.output<typeof newLinkSchema>

export function NewLinkForm() {
  const queryClient = useQueryClient()

  const {
    register,
    handleSubmit,
    reset,
    setError,
    watch,
    formState: { errors },
  } = useForm<NewLinkFormInput, unknown, NewLinkFormOutput>({
    resolver: zodResolver(newLinkSchema),
    defaultValues: { originalUrl: '', shortUrl: '' },
  })

  const { mutate, isPending } = useMutation({
    mutationFn: createLink,
    onSuccess: link => {
      queryClient.invalidateQueries({ queryKey: ['links'] })
      reset()
      toast.success('Link criado com sucesso!', {
        description: `${SHORT_URL_PREFIX}${link.shortUrl}`,
      })
    },
    onError: error => {
      if (isAxiosError(error) && error.response?.status === 409) {
        setError(
          'shortUrl',
          { message: 'Essa url encurtada já existe.' },
          { shouldFocus: true }
        )
        return
      }

      toast.error('Erro no cadastro', {
        description: 'Não foi possível salvar o link. Tente novamente.',
      })
    },
  })

  const [originalUrl, shortUrl] = watch(['originalUrl', 'shortUrl'])
  const isEmpty = !originalUrl.trim() || !shortUrl.trim()

  return (
    <Card className="flex w-full flex-col gap-5 lg:w-95 lg:shrink-0 lg:gap-6">
      <h2 className="font-bold text-gray-600 text-lg">Novo link</h2>

      <form
        noValidate
        onSubmit={handleSubmit(data => mutate(data))}
        className="flex flex-col gap-5 lg:gap-6"
      >
        <div className="flex flex-col gap-4">
          <Input
            id="originalUrl"
            label="Link original"
            placeholder="www.exemplo.com.br"
            autoComplete="url"
            inputMode="url"
            error={errors.originalUrl?.message}
            disabled={isPending}
            {...register('originalUrl')}
          />

          <Input
            id="shortUrl"
            label="Link encurtado"
            prefix={SHORT_URL_PREFIX}
            autoComplete="off"
            spellCheck={false}
            error={errors.shortUrl?.message}
            disabled={isPending}
            {...register('shortUrl')}
          />
        </div>

        <Button type="submit" disabled={isEmpty || isPending}>
          {isPending ? 'Salvando...' : 'Salvar link'}
        </Button>
      </form>
    </Card>
  )
}
