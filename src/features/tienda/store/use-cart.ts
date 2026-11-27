import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { precioConDescuento } from '@/lib/precio';
import { MAX_QUANTITY } from '../constants';
import type { Producto, Talla, CartItem, Variante } from '../types';
import { sacarDelCarrito } from '@/lib/analytics';

function findVariantId(
  producto: Producto,
  talla: Talla | null,
  color: string | null,
): string | null {
  if (!producto.variantes || producto.variantes.length === 0) return null

  const variant = producto.variantes.find((v: Variante) => {
    if (talla && v.talla !== talla) return false
    if (color && v.color !== color) return false
    return true
  })

  return variant?.id ?? null
}

function createCartItem(
  producto: Producto,
  variantId: string | null,
  tallaSeleccionada: Talla | null,
  colorSeleccionado: string | null,
  cantidad: number,
): CartItem {
  return {
    ...producto,
    precio: precioConDescuento(producto.precio, producto.descuento),
    variantId,
    tallaSeleccionada,
    colorSeleccionado,
    cantidad,
  };
}

export function cartItemKey(
  item: Pick<CartItem, 'id' | 'variantId' | 'tallaSeleccionada' | 'colorSeleccionado'>,
): string {
  if (item.variantId) return `${item.id}::variant::${item.variantId}`
  return `${item.id}::notalla::${item.tallaSeleccionada ?? 'notalla'}::${item.colorSeleccionado ?? 'nocolor'}`
}

interface CartState {
  items: CartItem[];
  drawerOpen: boolean;
  setDrawerOpen: (open: boolean) => void;
  addItem: (producto: Producto, tallaSeleccionada?: Talla | null, colorSeleccionado?: string | null, cantidad?: number) => void;
  removeItem: (productoId: string, tallaSeleccionada?: Talla | null, colorSeleccionado?: string | null) => void;
  updateQuantity: (productoId: string, tallaSeleccionada: Talla | null, colorSeleccionado: string | null, cantidad: number) => void;
  updatePrice: (key: string, precio: number) => void;
  clearCart: () => void;
  totalItems: () => number;
  totalPrecio: () => number;
}

export const useCart = create<CartState>()(
  persist(
    (set, get) => ({
      items: [],
      drawerOpen: false,

      setDrawerOpen: (open) => set({ drawerOpen: open }),

      addItem: (producto, tallaSeleccionada = null, colorSeleccionado = null, cantidad = 1) => {
        const qty = Math.min(Math.max(1, cantidad), MAX_QUANTITY);
        if (qty < 1) return;

        const variantId = findVariantId(producto, tallaSeleccionada, colorSeleccionado)

        set((state) => {
          const key = cartItemKey({
            id: producto.id,
            variantId,
            tallaSeleccionada,
            colorSeleccionado,
          });
          const existingIndex = state.items.findIndex((item) => cartItemKey(item) === key);

          if (existingIndex >= 0) {
            const updated = [...state.items];
            const current = updated[existingIndex];
            updated[existingIndex] = {
              ...current,
              cantidad: Math.min(current.cantidad + qty, MAX_QUANTITY),
            };
            return { items: updated, drawerOpen: true };
          }

          return {
            items: [...state.items, createCartItem(producto, variantId, tallaSeleccionada, colorSeleccionado, qty)],
            drawerOpen: true,
          };
        });
      },

      removeItem: (productoId, tallaSeleccionada = null, colorSeleccionado = null) => {
        const quitar = get().items.find((item) => (
          item.id === productoId &&
          item.tallaSeleccionada === tallaSeleccionada &&
          item.colorSeleccionado === colorSeleccionado
        ))
        if (quitar) {
          sacarDelCarrito({
            item_id: quitar.slug,
            item_name: quitar.nombre,
            price: quitar.precio,
            quantity: quitar.cantidad,
            item_category: quitar.categoria?.nombre,
          })
        }
        set((state) => ({
          items: state.items.filter((item) => {
            return !(
              item.id === productoId &&
              item.tallaSeleccionada === tallaSeleccionada &&
              item.colorSeleccionado === colorSeleccionado
            )
          }),
        }));
      },

      updateQuantity: (productoId, tallaSeleccionada, colorSeleccionado, cantidad) => {
        if (cantidad < 1) {
          get().removeItem(productoId, tallaSeleccionada, colorSeleccionado);
          return;
        }
        const qty = Math.min(cantidad, MAX_QUANTITY);

        set((state) => ({
          items: state.items.map((item) =>
            item.id === productoId &&
            item.tallaSeleccionada === tallaSeleccionada &&
            item.colorSeleccionado === colorSeleccionado
              ? { ...item, cantidad: qty }
              : item,
          ),
        }));
      },

      updatePrice: (key, precio) => {
        const precioSeguro = Math.max(0, Math.round(precio));
        set((state) => ({
          items: state.items.map((item) =>
            cartItemKey(item) === key ? { ...item, precio: precioSeguro } : item,
          ),
        }));
      },

      clearCart: () => set({ items: [] }),

      totalItems: () => get().items.reduce((sum, item) => sum + item.cantidad, 0),

      totalPrecio: () =>
        get().items.reduce((sum, item) => sum + item.precio * item.cantidad, 0),
    }),
    {
      name: 'punk-medallo-cart',
      version: 3,
      partialize: (state) => ({ items: state.items }),
      migrate: (persisted) => {
        const state = persisted as { items?: unknown[] }
        if (!state.items || !Array.isArray(state.items)) {
          return { items: [] }
        }
        return { items: state.items.filter((i): i is CartItem => {
          if (!i || typeof i !== 'object') return false
          const item = i as Record<string, unknown>
          const valid =
            typeof item.id === 'string' &&
            typeof item.nombre === 'string' &&
            typeof item.precio === 'number' &&
            typeof item.cantidad === 'number'

          if (!valid) return false

          const talla = typeof item.tallaSeleccionada === 'string' ? item.tallaSeleccionada : null
          const color = typeof item.colorSeleccionado === 'string' ? item.colorSeleccionado : null

          // Carts viejos guardaban variantId null. Se recupera desde las
          // variantes persistidas para validar stock por talla/color.
          if (!item.variantId && (talla || color) && Array.isArray(item.variantes)) {
            const variante = item.variantes.find((value) => {
              if (!value || typeof value !== 'object') return false
              const v = value as Record<string, unknown>
              if (talla && v.talla !== talla) return false
              if (color && v.color !== color) return false
              return typeof v.id === 'string'
            }) as { id?: unknown } | undefined

            if (typeof variante?.id === 'string') {
              item.variantId = variante.id
            }
          }

          if (!('variantId' in item)) {
            item.variantId = null
          }

          return true
        })}
      },
    },
  ),
);
