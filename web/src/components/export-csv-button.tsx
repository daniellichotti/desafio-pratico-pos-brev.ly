import { CircleNotchIcon, DownloadSimpleIcon } from '@phosphor-icons/react'
import { useMutation } from '@tanstack/react-query'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { exportLinks } from '@/http/links'
import { downloadUrl } from '@/utils/download-url'

type ExportCsvButtonProps = {
  disabled?: boolean
}

export function ExportCsvButton({ disabled }: ExportCsvButtonProps) {
  const { mutate, isPending } = useMutation({
    mutationFn: async () => {
      const { reportUrl } = await exportLinks()
      await downloadUrl(reportUrl)
    },
    onError: () => {
      toast.error('Erro ao gerar o CSV', {
        description: 'Não foi possível exportar os links. Tente novamente.',
      })
    },
  })

  return (
    <Button
      variant="secondary"
      onClick={() => mutate()}
      disabled={disabled || isPending}
    >
      {isPending ? (
        <CircleNotchIcon size={16} className="animate-spin" />
      ) : (
        <DownloadSimpleIcon size={16} />
      )}
      {isPending ? 'Gerando...' : 'Baixar CSV'}
    </Button>
  )
}
