'use client'

import Image from 'next/image'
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

interface AccountNavProps {
  email: string
  nombre: string | null
  avatarUrl: string | null
  isAdmin: boolean
}

const ITEMS = [
  { href: '/cuenta', label: 'Resumen', icon: LayoutDashboard },
  { href: '/cuenta/pedidos', label: 'Pedidos', icon: Package },
  { href: '/cuenta/boletas', label: 'Boletas', icon: Ticket },
  { href: '/cuenta/perfil', label: 'Perfil', icon: UserRound },
  { href: '/cuenta/avisos', label: 'Avisos', icon: BellRing },
  { href: '/cuenta/seguridad', label: 'Seguridad', icon: ShieldCheck },
] as const

export default function AccountNav({
  email,
  nombre,
  avatarUrl,
  isAdmin,
}: AccountNavProps) {
  const pathname = usePathname()
  const displayName = nombre?.trim() || email.split('@')[0]

  return (
    <nav aria-label="Mi cuenta" className="lg:sticky lg:top-24">
      <div className="rounded-xl border border-neutral-800 bg-surface p-4">
        <div className="flex items-center gap-3">
          {avatarUrl ? (
            <Image
              src={avatarUrl}
              alt=""
              width={44}
              height={44}
              unoptimized
              className="h-11 w-11 rounded-full border border-neutral-700 object-cover"
            />
          ) : (
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-primary/15 text-sm font-bold text-primary">
              {displayName.slice(0, 1).toUpperCase()}
            </span>
          )}
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold text-white">{displayName}</p>
            <p className="truncate text-xs text-neutral-500">{email}</p>
          </div>
        </div>
      </div>

      <ul className="mt-3 flex gap-1 overflow-x-auto pb-2 lg:flex-col lg:overflow-visible lg:pb-0">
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
        {isAdmin && (
          <li className="shrink-0 lg:shrink">
            <Link
              href="/admin/dashboard"
              className="flex items-center gap-2.5 rounded-lg border border-transparent px-3 py-2.5 text-sm text-neutral-400 transition-colors hover:border-neutral-700 hover:bg-neutral-900 hover:text-white"
            >
              <ShieldCheck size={16} aria-hidden="true" />
              Panel admin
            </Link>
          </li>
        )}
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
