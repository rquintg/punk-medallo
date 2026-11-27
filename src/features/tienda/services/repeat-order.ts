import { getSupabaseAdmin } from '@/features/admin/services/supabase-admin'
import { MAX_QUANTITY } from '../constants'
import type { Producto, Talla, Variante } from '../types'
import { mapDbProductoToProducto, type DbProduct } from '../utils/mapper'
import { PRODUCTO_QUERY } from './products'

export interface RepeatOrderItem {
  producto: Producto
  talla: Talla | null
  color: string | null
  cantidad: number
}

export interface RepeatOrderResult {
  items: RepeatOrderItem[]
  omitidos: string[]
  ajustados: string[]
}

interface PedidoItemRow {
  producto_id: string | null
  variante_id: string | null
  nombre: string
  talla: string | null
  color: string | null
  cantidad: number
}

interface PedidoRow {
  id: string
  pedido_items: PedidoItemRow[] | null
}

const TALLAS: readonly Talla[] = ['S', 'M', 'L', 'XL']

function asTalla(value: string | null): Talla | null {
  return value && TALLAS.includes(value as Talla) ? (value as Talla) : null
}

function emptyResult(): RepeatOrderResult {
  return { items: [], omitidos: [], ajustados: [] }
}

/**
 * Devuelve los productos de un pedido que todavia se pueden comprar.
 * No modifica el carrito: el boton cliente decide que agregar.
 */
export async function getRepeatOrderItems(numeroPedido: string): Promise<RepeatOrderResult> {
  if (!/^PM-[A-Z0-9]{6,}$/.test(numeroPedido)) {
    return emptyResult()
  }

  // eslint-disable-next-line @typescript-eslint/no-explicit-any -- Supabase admin sin Database generic (patron tienda)
  const admin = getSupabaseAdmin() as any

  const { data: pedido, error: pedidoError } = await admin
    .from('pedidos')
    .select('id, pedido_items(producto_id, variante_id, nombre, talla, color, cantidad)')
    .eq('numero_pedido', numeroPedido)
    .maybeSingle()

  if (pedidoError) throw new Error('No se pudo leer el pedido')
  if (!pedido) return emptyResult()

  const filas = ((pedido as PedidoRow).pedido_items ?? []).filter(
    (item) => typeof item.producto_id === 'string' && item.producto_id.length > 0,
  )

  if (filas.length === 0) return emptyResult()

  const ids = [...new Set(filas.map((item) => item.producto_id as string))]
  const { data: productos, error: productosError } = await admin
    .from('productos')
    .select(PRODUCTO_QUERY)
    .in('id', ids)
    .eq('activo', true)

  if (productosError) throw new Error('No se pudieron cargar los productos')

  const productosMap = new Map<string, Producto>(
    ((productos ?? []) as unknown as DbProduct[]).map((row) => {
      const producto = mapDbProductoToProducto(row)
      return [producto.id, producto]
    }),
  )

  const items: RepeatOrderItem[] = []
  const omitidos: string[] = []
  const ajustados: string[] = []

  for (const fila of filas) {
    const producto = productosMap.get(fila.producto_id as string)

    if (!producto) {
      omitidos.push(fila.nombre)
      continue
    }

    let variante: Variante | null = null

    if (fila.variante_id) {
      variante = producto.variantes?.find((v) => v.id === fila.variante_id) ?? null
      if (!variante) {
        omitidos.push(fila.nombre)
        continue
      }
    } else if (producto.variantes?.length) {
      if (!fila.talla && !fila.color) {
        omitidos.push(fila.nombre)
        continue
      }

      variante =
        producto.variantes.find((v) => {
          if (fila.talla && v.talla !== fila.talla) return false
          if (fila.color && v.color !== fila.color) return false
          return true
        }) ?? null

      if (!variante) {
        omitidos.push(fila.nombre)
        continue
      }
    }

    const stock = variante ? variante.stock : producto.stock
    if (stock <= 0) {
      omitidos.push(fila.nombre)
      continue
    }

    const cantidad = Math.min(fila.cantidad, stock, MAX_QUANTITY)
    if (cantidad <= 0) {
      omitidos.push(fila.nombre)
      continue
    }

    if (cantidad < fila.cantidad) {
      ajustados.push(fila.nombre)
    }

    items.push({
      producto,
      talla: variante?.talla ?? asTalla(fila.talla),
      color: variante?.color ?? fila.color,
      cantidad,
    })
  }

  return {
    items,
    omitidos: [...new Set(omitidos)],
    ajustados: [...new Set(ajustados)],
  }
}
