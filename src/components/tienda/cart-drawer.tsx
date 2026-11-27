'use client';

import { useEffect, useCallback } from 'react';
import Link from 'next/link';
import { X, ShoppingBag, Truck } from 'lucide-react';
import { cartItemKey, useCart } from '@/features/tienda/store/use-cart';
import {
  cartValidationKey,
  useCartValidation,
} from '@/features/tienda/hooks/use-cart-validation';
import Price from './price';
import CartIcon from './cart-icon';
import CartLineItem from './cart-line-item';
import AuthButton from '@/components/AuthButton';
import { useTiendaConfig } from '@/hooks/useTiendaConfig';

export default function CartDrawer() {
  const { items, clearCart, totalItems, totalPrecio, drawerOpen, setDrawerOpen } = useCart();
  const validation = useCartValidation(items, drawerOpen);

  const open = useCallback(() => setDrawerOpen(true), [setDrawerOpen]);
  const close = useCallback(() => setDrawerOpen(false), [setDrawerOpen]);

  useEffect(() => {
    if (!drawerOpen) return;
    const handler = (e: KeyboardEvent) => {
      if (e.key === 'Escape') close();
    };
    document.addEventListener('keydown', handler);
    return () => document.removeEventListener('keydown', handler);
  }, [drawerOpen, close]);

  useEffect(() => {
    document.body.style.overflow = drawerOpen ? 'hidden' : '';
    return () => { document.body.style.overflow = ''; };
  }, [drawerOpen]);

  const count = totalItems();
  const total = totalPrecio();
  const { envioGratisUmbral } = useTiendaConfig();
  const faltaEnvio = Math.max(0, envioGratisUmbral - total);
  const progresoEnvio = Math.min(100, (total / envioGratisUmbral) * 100);
  const envioGratis = total >= envioGratisUmbral;

  return (
    <>
      <div className="flex items-center gap-2">
        <AuthButton />
        <CartIcon onClick={open} />
      </div>

      <div
        className={`fixed inset-0 z-[9999] transition-all duration-300 ${
          drawerOpen ? '' : 'pointer-events-none'
        }`}
      >
        <div
          className={`absolute inset-0 bg-black/60 transition-opacity duration-300 ${
            drawerOpen ? 'opacity-100' : 'opacity-0'
          }`}
          onClick={close}
          aria-hidden="true"
        />

        <div
          className={`absolute bottom-0 right-0 top-0 flex w-full max-w-md flex-col bg-surface shadow-xl transition-transform duration-300 ${
            drawerOpen ? 'translate-x-0' : 'translate-x-full'
          }`}
          role="dialog"
          aria-modal="true"
          aria-label="Carrito de compras"
        >
          <div className="flex items-center justify-between border-b border-neutral-800 px-5 py-4">
            <h2 className="text-lg font-bold text-white">
              Mi Carrito {count > 0 && <span className="text-neutral-400 font-normal">({count})</span>}
            </h2>
            <div className="flex items-center gap-3">
              {count > 0 && (
                <button
                  type="button"
                  onClick={clearCart}
                  className="text-xs text-neutral-500 underline underline-offset-2 transition-colors hover:text-neutral-300"
                  aria-label="Vaciar carrito"
                >
                  Vaciar carrito
                </button>
              )}
              <button
                type="button"
                onClick={close}
                className="flex h-8 w-8 items-center justify-center rounded-md text-neutral-400 transition-colors hover:bg-neutral-800 hover:text-white"
                aria-label="Cerrar carrito"
              >
                <X size={20} />
              </button>
            </div>
          </div>

          {items.length === 0 ? (
            <div className="flex flex-1 flex-col items-center justify-center gap-4 px-5">
              <ShoppingBag size={48} className="text-neutral-600" />
              <p className="text-center text-lg font-semibold text-neutral-400">
                Tu carrito está vacío
              </p>
              <button
                type="button"
                onClick={close}
                className="rounded-md bg-primary px-6 py-2 text-sm font-semibold text-white transition-colors hover:bg-primary-hover"
              >
                Seguir comprando
              </button>
            </div>
          ) : (
            <>
              <ul className="flex-1 overflow-y-auto px-5 py-4">
                {items.map((item) => (
                  <CartLineItem
                    key={cartItemKey(item)}
                    item={item}
                    validation={validation[cartValidationKey(item.id, item.variantId)]}
                  />
                ))}
              </ul>

              <div className="border-t border-neutral-800 bg-surface px-5 py-4 shadow-[0_-8px_16px_rgba(0,0,0,0.5)]">
                {/* Barra envio gratis */}
                <div className="mb-3">
                  <div className="mb-1.5 flex items-center justify-between text-xs">
                    <span className={`flex items-center gap-1.5 font-medium ${envioGratis ? 'text-emerald-400' : 'text-neutral-400'}`}>
                      <Truck size={14} />
                      {envioGratis ? '¡Envio gratis desbloqueado! 🎉' : <>Te faltan <Price amount={faltaEnvio} /> para envio gratis</>}
                    </span>
                  </div>
                  <div className="h-2 w-full overflow-hidden rounded-full bg-neutral-800">
                    <div className={`h-full rounded-full transition-all duration-500 ${envioGratis ? 'bg-emerald-500' : 'bg-primary'}`} style={{ width: `${progresoEnvio}%` }} />
                  </div>
                </div>

                <div className="mb-1 flex items-center justify-between text-sm text-neutral-400">
                  <span>Subtotal</span>
                  <span className="text-lg font-bold text-white">
                    <Price amount={total} />
                  </span>
                </div>
                <p className="mb-4 text-xs text-neutral-500">
                  Envio calculado al finalizar la compra.
                </p>
                <Link
                  href="/tienda/checkout"
                  onClick={close}
                  className="flex w-full items-center justify-center rounded-md bg-primary px-4 py-3 text-sm font-semibold text-white transition-colors hover:bg-primary-hover"
                >
                  Proceder al pago
                </Link>
              </div>
            </>
          )}
        </div>
      </div>
    </>
  );
}
