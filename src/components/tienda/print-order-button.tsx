'use client'

import { Printer } from 'lucide-react'

export default function PrintOrderButton() {
  return (
    <button
      type="button"
      onClick={() => window.print()}
      className="inline-flex items-center gap-2 rounded-lg border border-neutral-700 bg-transparent px-6 py-3 text-sm font-semibold text-neutral-300 transition-colors hover:border-primary hover:text-white"
    >
      <Printer size={16} aria-hidden="true" />
      Imprimir pedido
    </button>
  )
}
