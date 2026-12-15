import { CircleNotchIcon, CopyIcon, TrashIcon } from '@phosphor-icons/react'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { deleteLink, type Link } from '@/http/links'
import { buildShortUrl, SHORT_URL_PREFIX, withoutProtocol } from '@/utils/links'

type LinkItemProps = {
  link: Link
}

export function LinkItem({ link }: LinkItemProps) {
  const queryClient = useQueryClient()

  const displayShortUrl = `${SHORT_URL_PREFIX}${link.shortUrl}`
  const fullShortUrl = buildShortUrl(link.shortUrl)

  const { mutate: removeLink, isPending: isDeleting } = useMutation({
    mutationFn: () => deleteLink(link.id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['links'] })
      toast.info('Link removido', { description: displayShortUrl })
    },
    onError: () => {
      toast.error('Erro ao remover', {
        description: 'Não foi possível remover o link. Tente novamente.',
      })
    },
  })

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(fullShortUrl)
      toast.info('Link copiado com sucesso', {
        description: `O link ${displayShortUrl} foi copiado para a área de transferência.`,
      })
    } catch {
      toast.error('Não foi possível copiar o link.')
    }
  }

  function handleDelete() {
    if (
      window.confirm(`Você realmente quer apagar o link ${displayShortUrl}?`)
    ) {
      removeLink()
    }
  }

  const accessLabel = `${link.accessCount} ${link.accessCount === 1 ? 'acesso' : 'acessos'}`

  return (
    <li
      className="flex items-center gap-4 border-gray-200 border-t py-3 transition-opacity data-[deleting=true]:opacity-50 lg:gap-5 lg:py-4"
      data-deleting={isDeleting}
    >
      <div className="flex min-w-0 flex-1 flex-col gap-1">
        <a
          href={fullShortUrl}
          target="_blank"
          rel="noreferrer"
          className="truncate font-semibold text-blue-base text-md hover:underline"
        >
          {displayShortUrl}
        </a>
        <span
          className="truncate text-gray-500 text-sm"
          title={link.originalUrl}
        >
          {withoutProtocol(link.originalUrl)}
        </span>
      </div>

      <span className="shrink-0 whitespace-nowrap text-gray-500 text-sm">
        {accessLabel}
      </span>

      <div className="flex shrink-0 gap-1">
        <Button
          variant="icon"
          onClick={handleCopy}
          aria-label={`Copiar ${displayShortUrl}`}
          title="Copiar link"
        >
          <CopyIcon size={16} />
        </Button>

        <Button
          variant="icon"
          onClick={handleDelete}
          disabled={isDeleting}
          aria-label={`Apagar ${displayShortUrl}`}
          title="Apagar link"
        >
          {isDeleting ? (
            <CircleNotchIcon size={16} className="animate-spin" />
          ) : (
            <TrashIcon size={16} />
          )}
        </Button>
      </div>
    </li>
  )
}
