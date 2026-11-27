import { connection } from 'next/server'
import { getProductoBySlug } from '@/features/tienda/services/products'
import { getTiendaConfig } from '@/features/tienda/services/tienda-config'
import { precioConDescuento } from '@/lib/precio'
import { OG_CONTENT_TYPE, OG_SIZE, renderOgImage } from '@/lib/og'
import { renderSectionOgImage } from '@/lib/og-sections'

export const alt = 'Producto de la tienda oficial de Punk Medallo'
export const size = OG_SIZE
export const contentType = OG_CONTENT_TYPE

interface Props {
  params: Promise<{ slug: string }>
}

const CACHE = 'public, max-age=0, s-maxage=3600, stale-while-revalidate=86400'

function formatoCOP(value: number): string {
  return new Intl.NumberFormat('es-CO', {
    style: 'currency',
    currency: 'COP',
    maximumFractionDigits: 0,
  }).format(value)
}

export default async function Image({ params }: Props) {
  const { slug } = await params
  await connection()

  try {
    const cfg = await getTiendaConfig()
    if (!cfg.tiendaActiva) return renderSectionOgImage('tienda')

    const producto = await getProductoBySlug(slug)
    if (!producto) return renderSectionOgImage('tienda')

    const precio = precioConDescuento(producto.precio, producto.descuento)
    const imagen = producto.imagenes[0]?.url

    return renderOgImage({
      eyebrow: 'Tienda oficial',
      title: producto.nombre,
      subtitle: `${formatoCOP(precio)}${producto.categoria ? ` · ${producto.categoria.nombre}` : ''}`,
      image: imagen,
      variant: imagen ? 'product' : 'brand',
      cache: CACHE,
    })
  } catch {
    return renderSectionOgImage('tienda')
  }
}
