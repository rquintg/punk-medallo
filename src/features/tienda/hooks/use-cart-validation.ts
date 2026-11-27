'use client'

import { useEffect, useMemo, useState } from 'react'
import type { CartItem } from '../types'

export interface CartValidationItem {
  productoId: string
  varianteId: string | null
  nombre: string | null
  currentPrice: number | null
  stock: number
  active: boolean
}

export type CartValidationMap = Record<string, CartValidationItem>

export function cartValidationKey(productoId: string, varianteId: string | null): string {
  return `${productoId}:${varianteId ?? ''}`
}

function buildSignature(items: readonly CartItem[]): string {
  return items
    .map((item) => `${item.id}:${item.variantId ?? ''}:${item.cantidad}:${item.precio}`)
    .sort()
    .join('|')
}

/**
 * Compara el carrito guardado con precios y stock reales.
 * El checkout vuelve a validar en el servidor; esto solo avisa en el drawer.
 */
export function useCartValidation(
  items: readonly CartItem[],
  enabled = true,
): CartValidationMap {
  const signature = useMemo(() => buildSignature(items), [items])
  const [validation, setValidation] = useState<CartValidationMap>({})

  useEffect(() => {
    if (!enabled || items.length === 0) {
      return
    }

    const controller = new AbortController()
    const timeout = window.setTimeout(() => {
      fetch('/api/cart/validate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          items: items.map((item) => ({
            productoId: item.id,
            varianteId: item.variantId,
            cantidad: item.cantidad,
          })),
        }),
        signal: controller.signal,
      })
        .then((response) => (response.ok ? response.json() : null))
        .then((data: { items?: CartValidationItem[] } | null) => {
          if (!data?.items) return

          const next: CartValidationMap = {}
          for (const item of data.items) {
            next[cartValidationKey(item.productoId, item.varianteId)] = item
          }
          setValidation(next)
        })
        .catch(() => {
          // Un fallo de red no debe bloquear el carrito: el checkout revalida.
        })
    }, 250)

    return () => {
      window.clearTimeout(timeout)
      controller.abort()
    }
  }, [items, signature, enabled])

  return validation
}
