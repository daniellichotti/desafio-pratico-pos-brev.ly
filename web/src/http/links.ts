import { api } from '@/lib/api'

export type Link = {
  id: string
  originalUrl: string
  shortUrl: string
  accessCount: number
  createdAt: string
}

export type GetLinksResponse = {
  links: Link[]
  nextCursor: string | null
}

export async function getLinks(cursor?: string) {
  const response = await api.get<GetLinksResponse>('/links', {
    params: { cursor, pageSize: 20 },
  })

  return response.data
}

export type CreateLinkBody = {
  originalUrl: string
  shortUrl: string
}

export async function createLink(body: CreateLinkBody) {
  const response = await api.post<Link>('/links', body)

  return response.data
}

export async function deleteLink(id: string) {
  await api.delete(`/links/${id}`)
}

export type GetOriginalUrlResponse = {
  id: string
  originalUrl: string
  shortUrl: string
}

export async function getOriginalUrl(shortUrl: string) {
  const response = await api.get<GetOriginalUrlResponse>(
    `/links/${encodeURIComponent(shortUrl)}`
  )

  return response.data
}

export async function incrementLinkAccess(id: string) {
  const response = await api.patch<{ accessCount: number }>(
    `/links/${id}/access`
  )

  return response.data
}

export async function exportLinks() {
  const response = await api.post<{ reportUrl: string }>('/links/exports')

  return response.data
}
