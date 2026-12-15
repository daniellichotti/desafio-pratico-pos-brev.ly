import { CircleNotchIcon, LinkIcon, WarningIcon } from '@phosphor-icons/react'
import * as ScrollArea from '@radix-ui/react-scroll-area'
import { useInfiniteQuery } from '@tanstack/react-query'
import { useEffect, useRef } from 'react'
import { ExportCsvButton } from '@/components/export-csv-button'
import { LinkItem } from '@/components/link-item'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { getLinks } from '@/http/links'

export function LinkList() {
  const {
    data,
    isLoading,
    isError,
    isFetching,
    refetch,
    hasNextPage,
    fetchNextPage,
    isFetchingNextPage,
  } = useInfiniteQuery({
    queryKey: ['links'],
    queryFn: ({ pageParam }) => getLinks(pageParam),
    initialPageParam: undefined as string | undefined,
    getNextPageParam: lastPage => lastPage.nextCursor ?? undefined,
  })

  const links = data?.pages.flatMap(page => page.links) ?? []

  // Loads the next page when the sentinel at the end of the list becomes visible.
  const sentinelRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const sentinel = sentinelRef.current

    if (!sentinel || !hasNextPage) {
      return
    }

    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting && !isFetchingNextPage) {
        fetchNextPage()
      }
    })

    observer.observe(sentinel)

    return () => observer.disconnect()
  }, [hasNextPage, isFetchingNextPage, fetchNextPage])

  return (
    <Card className="relative flex w-full min-w-0 flex-1 flex-col gap-4 overflow-hidden lg:gap-5">
      {isFetching && (
        <div
          role="progressbar"
          aria-label="Carregando links"
          className="absolute inset-x-0 top-0 h-1 overflow-hidden bg-gray-200"
        >
          <div className="h-full w-1/4 animate-loading-bar bg-blue-base" />
        </div>
      )}

      <header className="flex items-center justify-between gap-4">
        <h2 className="font-bold text-gray-600 text-lg">Meus links</h2>
        <ExportCsvButton disabled={links.length === 0} />
      </header>

      {isLoading ? (
        <div className="flex flex-col items-center gap-3 border-gray-200 border-t pt-4 pb-6">
          <CircleNotchIcon size={32} className="animate-spin text-gray-400" />
          <span className="text-gray-500 text-xs uppercase">
            Carregando links...
          </span>
        </div>
      ) : isError ? (
        <div className="flex flex-col items-center gap-3 border-gray-200 border-t pt-4 pb-6">
          <WarningIcon size={32} className="text-danger" />
          <span className="text-gray-500 text-xs uppercase">
            Não foi possível carregar os links
          </span>
          <Button variant="secondary" onClick={() => refetch()}>
            Tentar novamente
          </Button>
        </div>
      ) : links.length === 0 ? (
        <div className="flex flex-col items-center gap-3 border-gray-200 border-t pt-4 pb-6">
          <LinkIcon size={32} className="text-gray-400" />
          <span className="text-gray-500 text-xs uppercase">
            Ainda não existem links cadastrados
          </span>
        </div>
      ) : (
        <ScrollArea.Root type="auto" className="-mr-3 overflow-hidden">
          <ScrollArea.Viewport className="max-h-[396px] pr-3 lg:max-h-[calc(100dvh-280px)]">
            <ul>
              {links.map(link => (
                <LinkItem key={link.id} link={link} />
              ))}
            </ul>

            <div ref={sentinelRef} />

            {isFetchingNextPage && (
              <div className="flex justify-center py-3">
                <CircleNotchIcon
                  size={20}
                  className="animate-spin text-gray-400"
                />
              </div>
            )}
          </ScrollArea.Viewport>

          <ScrollArea.Scrollbar
            orientation="vertical"
            className="flex w-1.5 touch-none select-none p-px"
          >
            <ScrollArea.Thumb className="relative flex-1 rounded-full bg-blue-base" />
          </ScrollArea.Scrollbar>
        </ScrollArea.Root>
      )}
    </Card>
  )
}
