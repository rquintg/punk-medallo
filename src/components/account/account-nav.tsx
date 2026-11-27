'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import {
  BellRing,
  LayoutDashboard,
  Package,
  ShieldCheck,
  Store,
  Ticket,
  UserRound,
} from 'lucide-react'

const ITEMS = [
  { href: '/cuenta', label: 'Resumen', icon: LayoutDashboard },
  { href: '/cuenta/pedidos', label: 'Pedidos', icon: Package },
  { href: '/cuenta/boletas', label: 'Boletas', icon: Ticket },
  { href: '/cuenta/perfil', label: 'Perfil', icon: UserRound },
  { href: '/cuenta/avisos', label: 'Avisos', icon: BellRing },
  { href: '/cuenta/seguridad', label: 'Seguridad', icon: ShieldCheck },
] as const

export default function AccountNav() {
  const pathname = usePathname()

  return (
    <nav aria-label="Mi cuenta" className="lg:sticky lg:top-24">
      <ul className="flex gap-1 overflow-x-auto pb-2 lg:flex-col lg:overflow-visible lg:pb-0">
        {ITEMS.map((item) => {
          const Icon = item.icon
          const active =
            item.href === '/cuenta'
              ? pathname === '/cuenta'
              : pathname === item.href || pathname.startsWith(`${item.href}/`)

          return (
            <li key={item.href} className="shrink-0 lg:shrink">
              <Link
                href={item.href}
                aria-current={active ? 'page' : undefined}
                className={`flex items-center gap-2.5 rounded-lg border px-3 py-2.5 text-sm transition-colors ${
                  active
                    ? 'border-primary/50 bg-primary/10 text-white'
                    : 'border-transparent text-neutral-400 hover:border-neutral-700 hover:bg-neutral-900 hover:text-white'
                }`}
              >
                <Icon size={16} className={active ? 'text-primary' : ''} aria-hidden="true" />
                {item.label}
              </Link>
            </li>
          )
        })}
      </ul>

      <Link
        href="/tienda"
        className="mt-3 hidden items-center gap-2 px-3 text-xs font-medium text-neutral-500 transition-colors hover:text-white lg:flex"
      >
        <Store size={14} aria-hidden="true" />
        Volver a la tienda
      </Link>
    </nav>
  )
}
