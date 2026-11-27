'use server'

import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'
import { getSupabaseAdmin } from '../services/supabase-admin'
import { requirePermissionAction } from '../utils/auth-server'
import { sendOrderPreparing, sendOrderShipped, sendOrderDelivered } from '@/lib/email'
import { anularBoletasPedido } from '@/lib/aprobar-pedido'
import { getOrderTransitions } from '../utils/order-transitions'

const EMAIL_ESTADOS = ['preparando', 'enviado', 'entregado']

/** Estados que anulan las boletas asociadas al pedido (boletería) */
const ESTADOS_ANULAN_BOLETAS = ['cancelado', 'anulado', 'rechazado', 'error']

const FECHA_POR_ESTADO: Record<string, string> = {
  aprobado: 'fecha_aprobado',
  preparando: 'fecha_preparando',
  enviado: 'fecha_enviado',
  entregado: 'fecha_entregado',
}

export async function actualizarEstadoOrden(numeroPedido: string, estado: string) {
  await requirePermissionAction('update_order_status')
  const supabase = getSupabaseAdmin()

  const estadoNormalized = estado.toLowerCase()

  const { data: actual, error: readError } = await (supabase.from('pedidos') as any)
    .select('estado')
    .eq('numero_pedido', numeroPedido)
    .maybeSingle()

  if (readError) throw new Error(readError.message)
  if (!actual) throw new Error('Pedido no encontrado')

  const estadoActual = String(actual.estado).toLowerCase()
  if (!getOrderTransitions(estadoActual).includes(estadoNormalized)) {
    throw new Error('Transicion de estado no permitida')
  }

  const updateData: Record<string, unknown> = { estado: estadoNormalized }
  const columnaFecha = FECHA_POR_ESTADO[estadoNormalized]
  if (columnaFecha) updateData[columnaFecha] = new Date().toISOString()

  const { data: actualizado, error } = await (supabase.from('pedidos') as any)
    .update(updateData)
    .eq('numero_pedido', numeroPedido)
    .eq('estado', estadoActual)
    .select('id')

  if (error) throw new Error(error.message)
  if (!actualizado || actualizado.length === 0) {
    throw new Error('El estado del pedido cambio. Recarga la pagina e intenta de nuevo.')
  }

  // Boletería: anula las boletas activas del pedido si cae a estado terminal
  if (ESTADOS_ANULAN_BOLETAS.includes(estadoNormalized)) {
    const { data: orden } = await (supabase.from('pedidos') as any)
      .select('id')
      .eq('numero_pedido', numeroPedido)
      .single()
    if (orden?.id) await anularBoletasPedido(supabase, orden.id)
  }

  if (EMAIL_ESTADOS.includes(estadoNormalized)) {
    const { data: orden } = await (supabase
      .from('pedidos')
      .select('email, nombre_entrega, numero_pedido')
      .eq('numero_pedido', numeroPedido)
      .single() as any)

    if (orden) {
      const emailData = {
        email: orden.email,
        customerName: orden.nombre_entrega,
        orderNumber: orden.numero_pedido,
      }

      try {
        if (estadoNormalized === 'preparando') await sendOrderPreparing(emailData)
        else if (estadoNormalized === 'enviado') await sendOrderShipped(emailData)
        else if (estadoNormalized === 'entregado') await sendOrderDelivered(emailData)
      } catch (emailError) {
        console.error('Error enviando email de orden:', emailError)
      }
    }
  }

  revalidatePath(`/admin/ordenes/${numeroPedido}`)
  revalidatePath('/admin/ordenes')
}

export async function deleteOrden(numeroPedido: string) {
  await requirePermissionAction('delete_orders')
  const supabase = getSupabaseAdmin()

  const { error } = await (supabase.from('pedidos') as any)
    .delete()
    .eq('numero_pedido', numeroPedido)

  if (error) throw new Error(error.message)

  revalidatePath('/admin/ordenes')
  redirect('/admin/ordenes')
}
