import { QueryClientProvider } from '@tanstack/react-query'
import { BrowserRouter, Route, Routes } from 'react-router'
import { Toaster } from 'sonner'
import { queryClient } from '@/lib/query-client'
import { Home } from '@/pages/home'
import { NotFound } from '@/pages/not-found'
import { Redirect } from '@/pages/redirect'

export function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/url/not-found" element={<NotFound />} />
          <Route path="/:shortUrl" element={<Redirect />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </BrowserRouter>

      <Toaster position="bottom-right" richColors closeButton />
    </QueryClientProvider>
  )
}
