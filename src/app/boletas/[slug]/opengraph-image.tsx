import { connection } from 'next/server'
import { getEventoPublicoBySlug } from '@/features/boletas/services/public'
import { formatearFechaBoleta } from '@/features/boletas/format'
import { getTiendaConfig } from '@/features/tienda/services/tienda-config'
import { OG_CONTENT_TYPE, OG_SIZE, renderOgImage } from '@/lib/og'
import { renderSectionOgImage } from '@/lib/og-sections'

export const alt = 'Evento de Punk Medallo'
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
    const cfg = await getTiendaConfig()
    if (!cfg.boleteriaActiva) return renderSectionOgImage('boletas')

    const evento = await getEventoPublicoBySlug(slug)
    if (!evento) return renderSectionOgImage('boletas')

    return renderOgImage({
      eyebrow: 'Boleteria',
      title: evento.titulo,
      subtitle: `${formatearFechaBoleta(evento.fechaEvento)} · ${evento.lugar}`,
      image: evento.imagenUrl,
      variant: evento.imagenUrl ? 'poster' : 'brand',
      cache: CACHE,
    })
  } catch {
    return renderSectionOgImage('boletas')
  }
}
