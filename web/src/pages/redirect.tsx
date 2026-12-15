import { useEffect, useRef, useState } from 'react'
import { useParams } from 'react-router'
import logoIcon from '@/assets/logo-icon.svg'
import { Card } from '@/components/ui/card'
import { getOriginalUrl, incrementLinkAccess } from '@/http/links'
import { NotFound } from '@/pages/not-found'

export function Redirect() {
  const { shortUrl = '' } = useParams()

  const [originalUrl, setOriginalUrl] = useState<string | null>(null)
  const [notFound, setNotFound] = useState(false)

  // StrictMode runs effects twice in development; count each visit only once.
  const hasStarted = useRef(false)

  useEffect(() => {
    if (hasStarted.current) {
      return
    }

    hasStarted.current = true

    async function redirect() {
      try {
        const link = await getOriginalUrl(shortUrl)
        setOriginalUrl(link.originalUrl)

        // Redirect even if counting the access fails.
        await incrementLinkAccess(link.id).catch(() => undefined)

        window.location.replace(link.originalUrl)
      } catch {
        setNotFound(true)
      }
    }

    redirect()
  }, [shortUrl])

  if (notFound) {
    return <NotFound />
  }

  return (
    <main className="flex min-h-dvh items-center justify-center px-3">
      <title>Redirecionando... | brev.ly</title>

      <Card className="flex w-full max-w-145 flex-col items-center gap-6 px-5 py-12 text-center lg:px-12 lg:py-16">
        <img src={logoIcon} alt="" className="size-12 animate-pulse" />

        <h1 className="font-bold text-gray-600 text-xl">Redirecionando...</h1>

        <div className="flex flex-col gap-1 font-semibold text-gray-500 text-md">
          <p>O link será aberto automaticamente em alguns instantes.</p>
          <p>
            Não foi redirecionado?{' '}
            {originalUrl ? (
              <a href={originalUrl} className="text-blue-base underline">
                Acesse aqui
              </a>
            ) : (
              <span className="cursor-wait text-blue-base underline">
                Acesse aqui
              </span>
            )}
          </p>
        </div>
      </Card>
    </main>
  )
}
