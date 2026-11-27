import { NextResponse, type NextRequest } from 'next/server'
import { getSupabaseAdmin } from '@/features/admin/services/supabase-admin'
import { verifyCsrf } from '@/lib/csrf'
import { getRateLimitKey, checkRateLimit } from '@/lib/rate-limit'
import { precioConDescuento } from '@/lib/precio'
import { MAX_QUANTITY } from '@/features/tienda/constants'

interface CartItemInput {
  productoId?: unknown
  varianteId?: unknown
  cantidad?: unknown
}

interface ValidatedItem {
  productoId: string
  varianteId: string | null
  cantidad: number
}

interface ProductoRow {
  id: string
  nombre: string
  precio: number
  descuento: number | null
  stock: number
  activo: boolean
}

interface VarianteRow {
  id: string
  producto_id: string
  stock: number
}

interface CartValidationResponse {
  productoId: string
  varianteId: string | null
  nombre: string | null
  currentPrice: number | null
  stock: number
  active: boolean
}

function normalizeItems(raw: unknown): ValidatedItem[] | null {
  if (!Array.isArray(raw) || raw.length === 0 || raw.length > 50) {
    return null
  }

  const items: ValidatedItem[] = []

  for (const value of raw) {
    if (!value || typeof value !== 'object') return null

    const item = value as CartItemInput

    if (typeof item.productoId !== 'string' || !item.productoId.trim()) {
      return null
    }

    const varianteId =
      typeof item.varianteId === 'string' && item.varianteId.trim()
        ? item.varianteId.trim()
        : null
    const cantidad = Number(item.cantidad)

    if (!Number.isInteger(cantidad) || cantidad < 1 || cantidad > MAX_QUANTITY) {
      return null
    }

    items.push({
      productoId: item.productoId.trim(),
      varianteId,
      cantidad,
    })
  }

  return items
}

export async function POST(request: NextRequest) {
  if (!verifyCsrf(request)) {
    return NextResponse.json({ error: 'Origen no autorizado' }, { status: 403 })
  }

  const rate = checkRateLimit(`${getRateLimitKey(request)}:cart`)
  if (!rate.allowed) {
    return NextResponse.json(
      { error: 'Demasiadas solicitudes. Intenta de nuevo en un minuto.' },
      {
        status: 429,
        headers: {
          'Retry-After': String(Math.ceil((rate.resetTime - Date.now()) / 1000)),
          'Cache-Control': 'no-store',
        },
      },
    )
  }

  let body: { items?: unknown }
  try {
    body = (await request.json()) as { items?: unknown }
  } catch {
    return NextResponse.json({ error: 'Solicitud invalida' }, { status: 400 })
  }

  const items = normalizeItems(body.items)
  if (!items) {
    return NextResponse.json({ error: 'Carrito invalido' }, { status: 400 })
  }

  // eslint-disable-next-line @typescript-eslint/no-explicit-any -- Supabase admin sin Database generic (patron tienda)
  const admin = getSupabaseAdmin() as any
  const productIds = [...new Set(items.map((item) => item.productoId))]
  const variantIds = [
    ...new Set(
      items
        .map((item) => item.varianteId)
        .filter((value): value is string => Boolean(value)),
    ),
  ]

  const { data: products, error: productsError } = await admin
    .from('productos')
    .select('id, nombre, precio, descuento, stock, activo')
    .in('id', productIds)

  if (productsError) {
    console.error('Cart validation products error:', productsError.message)
    return NextResponse.json({ error: 'No se pudo validar el carrito' }, { status: 500 })
  }

  let variants: VarianteRow[] = []

  if (variantIds.length > 0) {
    const { data, error } = await admin
      .from('producto_variantes')
      .select('id, producto_id, stock')
      .in('id', variantIds)

    if (error) {
      console.error('Cart validation variants error:', error.message)
      return NextResponse.json({ error: 'No se pudo validar el carrito' }, { status: 500 })
    }

    variants = (data ?? []) as VarianteRow[]
  }

  const productMap = new Map<string, ProductoRow>(
    ((products ?? []) as ProductoRow[]).map((product) => [product.id, product]),
  )
  const variantMap = new Map<string, VarianteRow>(
    variants.map((variant) => [variant.id, variant]),
  )

  const result: CartValidationResponse[] = items.map((item) => {
    const product = productMap.get(item.productoId)
    const variant = item.varianteId ? variantMap.get(item.varianteId) : null
    const variantMatches =
      !item.varianteId || (variant && variant.producto_id === product?.id)

    if (!product || !product.activo || !variantMatches) {
      return {
        productoId: item.productoId,
        varianteId: item.varianteId,
        nombre: product?.nombre ?? null,
        currentPrice: null,
        stock: 0,
        active: false,
      }
    }

    return {
      productoId: item.productoId,
      varianteId: item.varianteId,
      nombre: product.nombre,
      currentPrice: precioConDescuento(product.precio, product.descuento),
      stock: variant ? variant.stock : product.stock,
      active: true,
    }
  })

  return NextResponse.json(
    { items: result },
    { headers: { 'Cache-Control': 'no-store' } },
  )
}
