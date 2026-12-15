import { LinkList } from '@/components/link-list'
import { Logo } from '@/components/logo'
import { NewLinkForm } from '@/components/new-link-form'

export function Home() {
  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-245 flex-col gap-6 px-3 py-8 lg:gap-8 lg:px-0 lg:py-22">
      <title>brev.ly</title>

      <header className="flex justify-center lg:justify-start">
        <Logo />
      </header>

      <div className="flex flex-col items-stretch gap-3 lg:flex-row lg:items-start lg:gap-5">
        <NewLinkForm />
        <LinkList />
      </div>
    </main>
  )
}
