import { env } from '@/env'

/** Same rule enforced by the API. */
export const SHORT_URL_REGEX = /^[a-zA-Z0-9_-]+$/

/** Display prefix shown in the form and list, as in the Figma layout. */
export const SHORT_URL_PREFIX = 'brev.ly/'

/** Full URL of the redirect page, used for copying and opening the link. */
export function buildShortUrl(shortUrl: string) {
  return new URL(shortUrl, `${env.VITE_FRONTEND_URL}/`).toString()
}

/** Users may type "linkedin.com/in/me"; the API needs an http(s) URL. */
export function withProtocol(url: string) {
  const trimmed = url.trim()

  return /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`
}

/** "https://www.site.com/path/" -> "www.site.com/path" for display. */
export function withoutProtocol(url: string) {
  return url.replace(/^https?:\/\//i, '').replace(/\/$/, '')
}
