import Link from 'next/link'
import {
  ArrowRight,
  BellRing,
  Package,
  ShieldCheck,
  Ticket,
  UserRound,
} from 'lucide-react'
import { getSessionContext } from '@/lib/auth/session'
import { getSupabaseAdmin } from '@/features/admin/services/supabase-admin'

export default async function CuentaPage() {
  const session = await getSessionContext()
  if (!session) return null

  const { user } = session
  // eslint-disable-next-line @typescript-eslint/no-explicit-any -- Supabase admin sin Database generic (patron tienda)
  const admin = getSupabaseAdmin() as any
  const email = (user.email ?? '').toLowerCase()

  const [pedidosRes, boletasRes, avisosRes] = await Promise.all([
    admin
      .from('pedidos')
      .select('id', { count: 'exact', head: true })
      .or(`usuario_id.eq.${user.id},email.eq.${email}`),
    admin
      .from('boletas')
      .select('id', { count: 'exact', head: true })
      .eq('usuario_id', user.id),
    admin
      .from('avisos_stock')
      .select('id', { count: 'exact', head: true })
      .eq('email', email),
  ])

  const pedidos = pedidosRes.count ?? 0
  const boletas = boletasRes.count ?? 0
  const avisos = avisosRes.count ?? 0

  const cards = [
    {
      href: '/cuenta/pedidos',
      title: 'Mis pedidos',
      description: 'Revisa el estado y el detalle de tus compras.',
      count: pedidos,
      icon: Package,
    },
    {
      href: '/cuenta/boletas',
      title: 'Mis boletas',
      description: 'Tus entradas con QR para los eventos.',
      count: boletas,
      icon: Ticket,
    },
    {
      href: '/cuenta/avisos',
      title: 'Avisos de stock',
      description: 'Productos que te avisamos cuando vuelvan.',
      count: avisos,
      icon: BellRing,
    },
  ] as const

  return (
    <div className="space-y-8">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {cards.map((card) => {
          const Icon = card.icon
          return (
            <Link
              key={card.href}
              href={card.href}
              className="group rounded-xl border border-neutral-800 bg-surface p-5 transition-colors hover:border-primary/60"
            >
              <div className="flex items-start justify-between gap-3">
                <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-neutral-900 text-primary">
                  <Icon size={18} aria-hidden="true" />
                </span>
                <span className="text-2xl font-bold text-white">{card.count}</span>
              </div>
              <h2 className="mt-4 text-sm font-semibold text-white">{card.title}</h2>
              <p className="mt-1 text-xs leading-5 text-neutral-500">{card.description}</p>
              <span className="mt-4 inline-flex items-center gap-1 text-xs font-medium text-primary">
                Ver
                <ArrowRight
                  size={13}
                  className="transition-transform group-hover:translate-x-0.5"
                  aria-hidden="true"
                />
              </span>
            </Link>
          )
        })}
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <Link
          href="/cuenta/seguridad"
          className="rounded-xl border border-neutral-800 bg-surface p-5 transition-colors hover:border-primary/60"
        >
          <div className="flex items-center gap-3">
            <ShieldCheck size={18} className="text-primary" aria-hidden="true" />
            <h2 className="text-sm font-semibold text-white">Seguridad</h2>
          </div>
          <p className="mt-2 text-xs leading-5 text-neutral-500">
            Cambia tu contrasena, actualiza tu correo o descarga tus datos.
          </p>
        </Link>
        <Link
          href="/cuenta/perfil"
          className="rounded-xl border border-neutral-800 bg-surface p-5 transition-colors hover:border-primary/60"
        >
          <div className="flex items-center gap-3">
            <UserRound size={18} className="text-primary" aria-hidden="true" />
            <h2 className="text-sm font-semibold text-white">Datos de envio</h2>
          </div>
          <p className="mt-2 text-xs leading-5 text-neutral-500">
            Guarda tu direccion y telefono para agilizar tus proximas compras.
          </p>
        </Link>
      </div>
    </div>
  )
}
