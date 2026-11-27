import { connection } from 'next/server'
import { getCategorias } from '@/features/tienda/services/categorias'
import { getProductosFiltrados } from '@/features/tienda/services/products'
import { OG_CONTENT_TYPE, OG_SIZE, renderOgImage } from '@/lib/og'
import { renderSectionOgImage } from '@/lib/og-sections'

export const alt = 'Categoria de la tienda oficial de Punk Medallo'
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
    const categorias = await getCategorias()
    const categoria = categorias.find((item) => item.slug === slug)
    if (!categoria) return renderSectionOgImage('tienda')

    const productos = await getProductosFiltrados({ categoria_id: categoria.id })
    const imagen = productos.find((p) => p.imagenes[0]?.url)?.imagenes[0]?.url

    return renderOgImage({
      eyebrow: 'Tienda oficial',
      title: categoria.nombre,
      subtitle: categoria.descripcion || 'Merch oficial de Punk Medallo',
      image: imagen,
      variant: imagen ? 'cover' : 'brand',
      cache: CACHE,
    })
  } catch {
    return renderSectionOgImage('tienda')
  }
}
