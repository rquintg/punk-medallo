'use server'

import { revalidatePath } from 'next/cache'
import { getSupabaseAdmin } from '@/features/admin/services/supabase-admin'
import { getSessionContext } from '@/lib/auth/session'

export async function eliminarAviso(formData: FormData): Promise<void> {
  const session = await getSessionContext()
  const email = session?.user.email?.toLowerCase()

  if (!email) return

  const id = String(formData.get('id') ?? '').trim()
  if (!id) return

  // eslint-disable-next-line @typescript-eslint/no-explicit-any -- Supabase admin sin Database generic (patron tienda)
  const admin = getSupabaseAdmin() as any
  const { data: aviso } = await admin
    .from('avisos_stock')
    .select('id, email')
    .eq('id', id)
    .maybeSingle()

  if (!aviso || String(aviso.email).toLowerCase() !== email) return

  await admin.from('avisos_stock').delete().eq('id', id)
  revalidatePath('/cuenta/avisos')
  revalidatePath('/cuenta')
}
