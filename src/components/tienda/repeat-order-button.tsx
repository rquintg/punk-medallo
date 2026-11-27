'use client'

import { useTransition } from 'react'
import { Loader2, RotateCcw } from 'lucide-react'
import { toast } from 'sonner'
import { useCart } from '@/features/tienda/store/use-cart'
import { repetirPedido } from '@/features/tienda/actions/repetir-pedido'

interface RepeatOrderButtonProps {
  numeroPedido: string
}

export default function RepeatOrderButton({ numeroPedido }: RepeatOrderButtonProps) {
  const addItem = useCart((state) => state.addItem)
  const [pending, startTransition] = useTransition()

  function handleClick() {
    if (pending) return

    startTransition(async () => {
      try {
        const resultado = await repetirPedido(numeroPedido)

        if (resultado.items.length === 0) {
          toast.error('No hay productos disponibles para repetir este pedido')
          return
        }

        for (const item of resultado.items) {
          addItem(item.producto, item.talla, item.color, item.cantidad)
        }

        const total = resultado.items.reduce((sum, item) => sum + item.cantidad, 0)
        toast.success(
          total === 1
            ? 'Producto agregado al carrito'
            : `${total} productos agregados al carrito`,
        )

        if (resultado.omitidos.length > 0) {
          toast.warning(
            resultado.omitidos.length === 1
              ? 'Un producto ya no esta disponible y se omitio'
              : `${resultado.omitidos.length} productos ya no estan disponibles y se omitieron`,
          )
        }

        if (resultado.ajustados.length > 0) {
          toast.info(
            resultado.ajustados.length === 1
              ? 'Ajustamos la cantidad de un producto por stock disponible'
              : `Ajustamos la cantidad de ${resultado.ajustados.length} productos por stock disponible`,
          )
        }
      } catch (error) {
        toast.error(
          error instanceof Error ? error.message : 'No se pudo repetir el pedido',
        )
      }
    })
  }

  return (
    <button
      type="button"
      onClick={handleClick}
      disabled={pending}
      className="inline-flex items-center gap-2 rounded-lg border border-neutral-700 bg-transparent px-6 py-3 text-sm font-semibold text-neutral-300 transition-colors hover:border-primary hover:text-white disabled:cursor-not-allowed disabled:opacity-50"
    >
      {pending ? (
        <Loader2 size={16} className="animate-spin" aria-hidden="true" />
      ) : (
        <RotateCcw size={16} aria-hidden="true" />
      )}
      {pending ? 'Agregando...' : 'Repetir pedido'}
    </button>
  )
}
