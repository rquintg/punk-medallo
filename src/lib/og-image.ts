import { readFile } from 'node:fs/promises'
import { join, normalize } from 'node:path'
import sharp from 'sharp'

type ImageFit = 'cover' | 'contain'

interface NormalizeImageOptions {
  width: number
  height: number
  fit?: ImageFit
  quality?: number
  background?: string
}

const ALLOWED_IMAGE_HOSTS = new Set([
  'blogger.googleusercontent.com',
  'f4.bcbits.com',
  'i.imgur.com',
  'image-cdn-ak.spotifycdn.com',
  'image-cdn-fa.spotifycdn.com',
])

const MAX_REMOTE_BYTES = 12_000_000
const cache = new Map<string, Promise<string | null>>()

function hostPermitido(hostname: string): boolean {
  return hostname.endsWith('.supabase.co') || ALLOWED_IMAGE_HOSTS.has(hostname)
}

async function readSource(src: string): Promise<Buffer | null> {
  if (src.startsWith('/')) {
    const publicDir = join(process.cwd(), 'public')
    const filePath = normalize(join(publicDir, src))

    if (!filePath.startsWith(publicDir)) {
      return null
    }

    try {
      return await readFile(filePath)
    } catch {
      return null
    }
  }

  if (!src.startsWith('https://')) {
    return null
  }

  try {
    const url = new URL(src)
    if (!hostPermitido(url.hostname)) return null

    const response = await fetch(url.toString(), {
      signal: AbortSignal.timeout(12_000),
      cache: 'no-store',
    })

    if (!response.ok) return null

    const contentLength = Number(response.headers.get('content-length') ?? 0)
    if (contentLength > MAX_REMOTE_BYTES) return null

    return Buffer.from(await response.arrayBuffer())
  } catch {
    return null
  }
}

export function normalizeImage(
  src: string | null | undefined,
  { width, height, fit = 'cover', quality = 82, background = '#080808' }: NormalizeImageOptions,
): Promise<string | null> {
  if (!src) return Promise.resolve(null)

  const key = `${src}|${width}x${height}|${fit}|${quality}|${background}`
  const cached = cache.get(key)
  if (cached) return cached

  const result = readSource(src)
    .then((buffer) => {
      if (!buffer) return null

      return sharp(buffer)
        .resize(width, height, {
          fit,
          background,
          withoutEnlargement: false,
        })
        .jpeg({ quality, mozjpeg: true })
        .toBuffer()
    })
    .then((buffer) => (buffer ? `data:image/jpeg;base64,${buffer.toString('base64')}` : null))
    .catch((error) => {
      console.error('No se pudo preparar la imagen OG', error)
      return null
    })

  cache.set(key, result)
  result.then((value) => {
    if (!value) cache.delete(key)
  })

  return result
}
