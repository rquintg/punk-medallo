import { NextResponse } from 'next/server'
import { getSupabaseAdmin } from '@/features/admin/services/supabase-admin'
import { getSessionContext } from '@/lib/auth/session'

export const runtime = 'nodejs'

export async function GET() {
  const session = await getSessionContext()

  if (!session) {
    return NextResponse.json({ error: 'No autenticado' }, { status: 401 })
  }

  const { user, profile } = session
  const email = (user.email ?? '').toLowerCase()
  // eslint-disable-next-line @typescript-eslint/no-explicit-any -- Supabase admin sin Database generic (patron tienda)
  const admin = getSupabaseAdmin() as any

  const [pedidosRes, avisosRes, boletasRes] = await Promise.all([
    admin
      .from('pedidos')
      .select('*, pedido_items(*)')
      .or(`usuario_id.eq.${user.id},email.eq.${email}`)
      .order('created_at', { ascending: false }),
    admin
      .from('avisos_stock')
      .select('id, producto_id, talla, color, created_at, notificado_at, contactado_at')
      .eq('email', email)
      .order('created_at', { ascending: false }),
    admin
      .from('boletas')
      .select('codigo, estado, created_at, tipos_boleta(nombre), eventos_boletos(titulo, fecha_evento, lugar)')
      .eq('usuario_id', user.id)
      .order('created_at', { ascending: false }),
  ])

  if (pedidosRes.error) console.error('Export pedidos error:', pedidosRes.error.message)
  if (avisosRes.error) console.error('Export avisos error:', avisosRes.error.message)
  if (boletasRes.error) console.error('Export boletas error:', boletasRes.error.message)

  const exportData = {
    exportado_en: new Date().toISOString(),
    cuenta: {
      id: user.id,
      email: user.email,
      creada_en: user.created_at,
      perfil: profile
        ? {
            nombre: profile.nombre,
            telefono: profile.telefono,
            direccion: profile.direccion,
            ciudad: profile.ciudad,
            departamento: profile.departamento,
            barrio: profile.barrio,
            avatar_url: profile.avatar_url,
            rol: profile.rol,
          }
        : null,
    },
    pedidos: pedidosRes.data ?? [],
    avisos_stock: avisosRes.data ?? [],
    boletas: boletasRes.data ?? [],
  }

  return NextResponse.json(exportData, {
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Content-Disposition': `attachment; filename="punk-medallo-datos-${new Date().toISOString().slice(0, 10)}.json"`,
      'Cache-Control': 'no-store',
    },
  })
}
