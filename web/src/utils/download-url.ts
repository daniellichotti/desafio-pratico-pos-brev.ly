/**
 * Downloads a file from another origin. The `download` attribute is ignored
 * for cross-origin links, so we fetch it as a blob first. If the bucket does
 * not allow CORS, we fall back to opening the file URL directly.
 */
export async function downloadUrl(url: string) {
  const fileName = new URL(url).pathname.split('/').filter(Boolean).at(-1)

  try {
    const response = await fetch(url, { mode: 'cors' })

    if (!response.ok) {
      throw new Error(`Download failed with status ${response.status}`)
    }

    const blobUrl = URL.createObjectURL(await response.blob())

    const link = document.createElement('a')
    link.href = blobUrl
    link.download = fileName ?? 'links.csv'
    document.body.appendChild(link)
    link.click()
    link.remove()

    URL.revokeObjectURL(blobUrl)
  } catch {
    window.open(url, '_blank', 'noopener,noreferrer')
  }
}
