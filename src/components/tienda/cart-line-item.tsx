'use client'

import Image from 'next/image'
import Link from 'next/link'
import { AlertTriangle, ImageOff, Minus, Plus, X } from 'lucide-react'
import { cartItemKey, useCart } from '@/features/tienda/store/use-cart'
import type { CartValidationItem } from '@/features/tienda/hooks/use-cart-validation'
import type { CartItem } from '@/features/tienda/types'
import Price from './price'

interface CartLineItemProps {
  item: CartItem
  validation?: CartValidationItem
}

export default function CartLineItem({ item, validation }: CartLineItemProps) {
  const updateQuantity = useCart((state) => state.updateQuantity)
  const updatePrice = useCart((state) => state.updatePrice)
  const removeItem = useCart((state) => state.removeItem)

  const key = cartItemKey(item)
  const image = item.imagenes[0]
  const currentPrice = validation?.currentPrice ?? null
  const unavailable = Boolean(
    validation && (!validation.active || currentPrice === null || validation.stock <= 0),
  )
  const stockIssue = Boolean(
    validation &&
      validation.active &&
      validation.stock > 0 &&
      validation.stock < item.cantidad,
  )
  const priceChanged = Boolean(
    validation &&
      validation.active &&
      currentPrice !== null &&
      currentPrice !== item.precio,
  )

  return (
    <li className="flex gap-3 border-b border-neutral-800 py-4 last:border-0">
      <div className="relative h-20 w-20 shrink-0 overflow-hidden rounded-md bg-neutral-900">
        {image ? (
          <Image
            src={image.url}
            alt={image.alt}
            fill
            sizes="80px"
            className="object-cover"
          />
        ) : (
          <span className="flex h-full flex-col items-center justify-center gap-1 text-neutral-600">
            <ImageOff size={18} aria-hidden="true" />
            <span className="text-[9px] uppercase tracking-wide">Sin img</span>
          </span>
        )}
      </div>

      <div className="flex min-w-0 flex-1 flex-col gap-1.5">
        <div className="flex justify-between gap-2">
          <Link
            href={`/tienda/${item.slug}`}
            className="text-sm font-semibold leading-tight text-white transition-colors hover:text-primary"
          >
            {item.nombre}
          </Link>
          <button
            type="button"
            onClick={() => removeItem(item.id, item.tallaSeleccionada, item.colorSeleccionado)}
            className="shrink-0 text-neutral-500 transition-colors hover:text-primary"
            aria-label={`Eliminar ${item.nombre} del carrito`}
          >
            <X size={16} />
          </button>
        </div>

        <div className="flex flex-wrap gap-x-3 gap-y-0.5">
          {item.tallaSeleccionada && (
            <span className="text-xs text-neutral-500">
              Talla:{' '}
              <span className="font-medium text-neutral-400">{item.tallaSeleccionada}</span>
            </span>
          )}
          {item.colorSeleccionado && (
            <span className="text-xs text-neutral-500">
              Color:{' '}
              <span className="font-medium text-neutral-400">{item.colorSeleccionado}</span>
            </span>
          )}
        </div>

        {validation && (unavailable || stockIssue || priceChanged) && (
          <div
            className="flex items-start gap-1.5 border-l-2 border-amber-500 pl-2.5 text-[11px] leading-5 text-neutral-400"
            aria-live="polite"
          >
            <AlertTriangle
              size={13}
              className="mt-0.5 shrink-0 text-amber-400"
              aria-hidden="true"
            />
            <span>
              {unavailable
                ? 'Este producto ya no esta disponible. Eliminalo para continuar.'
                : stockIssue
                  ? `Solo quedan ${validation.stock} unidades. Ajusta la cantidad para continuar.`
                  : null}
              {!unavailable && !stockIssue && priceChanged && currentPrice !== null && (
                <>
                  El precio cambio a <Price amount={currentPrice} />.{' '}
                  <button
                    type="button"
                    onClick={() => updatePrice(key, currentPrice)}
                    className="text-primary underline underline-offset-2 transition-colors hover:text-white"
                  >
                    Actualizar precio
                  </button>
                </>
              )}
            </span>
          </div>
        )}

        <div className="mt-1 flex items-end justify-between">
          <div className="flex items-center rounded-md border border-neutral-700 bg-neutral-900">
            <button
              type="button"
              onClick={() =>
                updateQuantity(
                  item.id,
                  item.tallaSeleccionada,
                  item.colorSeleccionado,
                  item.cantidad - 1,
                )
              }
              className="flex h-8 w-8 items-center justify-center text-neutral-400 transition-colors hover:bg-neutral-800 hover:text-white"
              aria-label="Disminuir cantidad"
            >
              <Minus size={14} />
            </button>
            <span className="flex h-8 w-9 items-center justify-center text-sm font-semibold text-white">
              {item.cantidad}
            </span>
            <button
              type="button"
              onClick={() =>
                updateQuantity(
                  item.id,
                  item.tallaSeleccionada,
                  item.colorSeleccionado,
                  item.cantidad + 1,
                )
              }
              className="flex h-8 w-8 items-center justify-center text-neutral-400 transition-colors hover:bg-neutral-800 hover:text-white"
              aria-label="Aumentar cantidad"
            >
              <Plus size={14} />
            </button>
          </div>

          <span className="text-base font-bold text-primary">
            <Price amount={item.precio * item.cantidad} />
          </span>
        </div>
      </div>
    </li>
  )
}
