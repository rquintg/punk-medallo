import type { Metadata } from 'next'
import Link from 'next/link'
import { BellRing, ExternalLink, Trash2 } from 'lucide-react'
import { getSessionContext } from '@/lib/auth/session'
import { getSupabaseAdmin } from '@/features/admin/services/supabase-admin'
import { eliminarAviso } from './actions'

export const metadata: Metadata = {
  title: 'Avisos de stock',
  robots: { index: false, follow: false },
}

interface ProductoAviso {
  nombre: string
  slug: string
}

interface AvisoRow {
  id: string
  producto_id: string
  talla: string | null
  color: string | null
  created_at: string
  notificado_at: string | null
  contactado_at: string | null
  productos: ProductoAviso | ProductoAviso[] | null
}

function productoDe(aviso: AvisoRow): ProductoAviso | null {
  if (!aviso.productos) return null
  return Array.isArray(aviso.productos) ? (aviso.productos[0] ?? null) : aviso.productos
}

function estadoAviso(aviso: AvisoRow) {
  if (aviso.contactado_at) return { label: 'Contactado', className: 'border-sky-700/50 bg-sky-950/30 text-sky-400' }
  if (aviso.notificado_at) return { label: 'Notificado', className: 'border-emerald-700/50 bg-emerald-950/30 text-emerald-400' }
  return { label: 'Pendiente', className: 'border-amber-700/50 bg-amber-950/30 text-amber-400' }
}

function fecha(iso: string): string {
  return new Date(iso).toLocaleDateString('es-CO', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  })
}

export default async function CuentaAvisosPage() {
  const session = await getSessionContext()
  if (!session) return null

  const email = (session.user.email ?? '').toLowerCase()
  // eslint-disable-next-line @typescript-eslint/no-explicit-any -- Supabase admin sin Database generic (patron tienda)
  const admin = getSupabaseAdmin() as any

  const { data, error } = await admin
    .from('avisos_stock')
    .select('id, producto_id, talla, color, created_at, notificado_at, contactado_at, productos(nombre, slug)')
    .eq('email', email)
    .order('created_at', { ascending: false })

  if (error) console.error('Cuenta avisos error:', error.message)

  const avisos = (data ?? []) as AvisoRow[]

  return (
    <div className="max-w-2xl">
      <p className="font-mono text-[11px] uppercase tracking-[0.3em] text-primary">
        Cuenta
      </p>
      <h1 className="mt-2 text-2xl font-bold text-white">Avisos de stock</h1>
      <p className="mt-2 text-sm leading-6 text-neutral-500">
        Estos son los productos y combinaciones en los que pediste que te avisaramos.
      </p>

      {avisos.length === 0 ? (
        <div className="mt-6 flex flex-col items-center gap-3 rounded-xl border border-neutral-800 bg-surface p-10 text-center">
          <BellRing size={30} className="text-neutral-600" aria-hidden="true" />
          <p className="text-sm text-neutral-400">No tienes avisos de stock registrados.</p>
          <Link
            href="/tienda"
            className="mt-2 rounded-lg bg-red-600 px-6 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-red-700"
          >
            Ir a la tienda
          </Link>
        </div>
      ) : (
        <ul className="mt-6 space-y-3">
          {avisos.map((aviso) => {
            const producto = productoDe(aviso)
            const estado = estadoAviso(aviso)
            const combo = [aviso.color, aviso.talla].filter(Boolean).join(' / ')

            return (
              <li
                key={aviso.id}
                className="rounded-xl border border-neutral-800 bg-surface p-4"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="text-sm font-semibold text-white">
                        {producto?.nombre ?? 'Producto'}
                      </p>
                      <span className={`rounded-full border px-2 py-0.5 text-[10px] font-bold ${estado.className}`}>
                        {estado.label}
                      </span>
                    </div>
                    {combo && (
                      <p className="mt-1 text-xs text-neutral-400">Combinacion: {combo}</p>
                    )}
                    <p className="mt-1 text-xs text-neutral-500">
                      Registrado el {fecha(aviso.created_at)}
                      {aviso.notificado_at ? ` · Avisado el ${fecha(aviso.notificado_at)}` : ''}
                    </p>
                    {producto?.slug && (
                      <Link
                        href={`/tienda/${producto.slug}`}
                        className="mt-2 inline-flex items-center gap-1 text-xs font-medium text-primary hover:text-white"
                      >
                        Ver producto
                        <ExternalLink size={12} aria-hidden="true" />
                      </Link>
                    )}
                  </div>

                  <form action={eliminarAviso}>
                    <input type="hidden" name="id" value={aviso.id} />
                    <button
                      type="submit"
                      className="inline-flex items-center gap-1.5 rounded-lg border border-neutral-700 px-3 py-2 text-xs font-semibold text-neutral-400 transition-colors hover:border-red-700 hover:text-red-400"
                    >
                      <Trash2 size={13} aria-hidden="true" />
                      Eliminar
                    </button>
                  </form>
                </div>
              </li>
            )
          })}
        </ul>
      )}
    </div>
  )
}
