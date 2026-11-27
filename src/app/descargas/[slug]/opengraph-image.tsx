import { connection } from 'next/server'
import { getAlbumBySlug } from '@/features/descargas/services/albums'
import { OG_CONTENT_TYPE, OG_SIZE, renderOgImage } from '@/lib/og'
import { renderSectionOgImage } from '@/lib/og-sections'

export const alt = 'Descarga de Punk Medallo'
export const size = OG_SIZE
export const contentType = OG_CONTENT_TYPE

interface Props {
  params: Promise<{ slug: string }>
}

const CACHE = 'public, max-age=0, s-maxage=3600, stale-while-revalidate=86400'

export default async function Image({ params }: Props) {
  const { slug } = await params
  await connection()

  try {
    const album = await getAlbumBySlug(slug)
    if (!album) return renderSectionOgImage('descargas')

    return renderOgImage({
      eyebrow: 'Archivo sonoro',
      title: album.title,
      subtitle: [album.band, album.year].filter(Boolean).join(' · '),
      image: album.coverUrl,
      variant: album.coverUrl ? 'cover' : 'brand',
      cache: CACHE,
    })
  } catch {
    return renderSectionOgImage('descargas')
  }
}
