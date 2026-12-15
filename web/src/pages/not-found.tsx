import { Link } from 'react-router'
import notFound from '@/assets/not-found.svg'
import { Card } from '@/components/ui/card'

export function NotFound() {
  return (
    <main className="flex min-h-dvh items-center justify-center px-3">
      <title>Link não encontrado | brev.ly</title>

      <Card className="flex w-full max-w-145 flex-col items-center gap-6 px-5 py-12 text-center lg:px-12 lg:py-16">
        <img src={notFound} alt="404" className="h-[85px] w-auto" />

        <h1 className="font-bold text-gray-600 text-xl">Link não encontrado</h1>

        <p className="font-semibold text-gray-500 text-md">
          O link que você está tentando acessar não existe, foi removido ou é
          uma URL inválida. Saiba mais em{' '}
          <Link
            to="/"
            className="text-blue-base underline-offset-2 hover:underline"
          >
            brev.ly
          </Link>
          .
        </p>
      </Card>
    </main>
  )
}
