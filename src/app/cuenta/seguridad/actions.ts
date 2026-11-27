'use server'

import { createClient as createSupabaseClient } from '@supabase/supabase-js'
import { redirect } from 'next/navigation'
import { getSupabaseAdmin } from '@/features/admin/services/supabase-admin'
import { getSessionContext } from '@/lib/auth/session'
import { authRedirectUrl } from '@/lib/site-url'

export interface SecurityActionState {
  error: string | null
  success: boolean
  message?: string
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

async function reauthenticate(email: string | undefined, password: string): Promise<boolean> {
  if (!email || !password) return false

  const verifier = createSupabaseClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
    {
      auth: {
        autoRefreshToken: false,
        persistSession: false,
        detectSessionInUrl: false,
      },
    },
  )

  const { error } = await verifier.auth.signInWithPassword({ email, password })
  return !error
}

export async function changePassword(
  _previousState: SecurityActionState,
  formData: FormData,
): Promise<SecurityActionState> {
  const session = await getSessionContext()
  if (!session) {
    return { error: 'Tu sesion expiro. Ingresa de nuevo.', success: false }
  }

  const current = String(formData.get('current_password') ?? '')
  const password = String(formData.get('password') ?? '')
  const confirm = String(formData.get('confirm') ?? '')

  if (!(await reauthenticate(session.user.email, current))) {
    return { error: 'La contrasena actual no es correcta.', success: false }
  }

  if (password.length < 6) {
    return { error: 'La contrasena nueva debe tener al menos 6 caracteres.', success: false }
  }

  if (password !== confirm) {
    return { error: 'Las contrasenas nuevas no coinciden.', success: false }
  }

  const { error } = await session.supabase.auth.updateUser({ password })
  if (error) {
    return { error: error.message, success: false }
  }

  return {
    error: null,
    success: true,
    message: 'Tu contrasena se actualizo correctamente.',
  }
}

export async function changeEmail(
  _previousState: SecurityActionState,
  formData: FormData,
): Promise<SecurityActionState> {
  const session = await getSessionContext()
  if (!session) {
    return { error: 'Tu sesion expiro. Ingresa de nuevo.', success: false }
  }

  const current = String(formData.get('current_password') ?? '')
  const email = String(formData.get('email') ?? '')
    .trim()
    .toLowerCase()

  if (!EMAIL_RE.test(email)) {
    return { error: 'Ingresa un correo valido.', success: false }
  }

  if (email === session.user.email?.toLowerCase()) {
    return { error: 'Ese ya es el correo de tu cuenta.', success: false }
  }

  if (!(await reauthenticate(session.user.email, current))) {
    return { error: 'La contrasena actual no es correcta.', success: false }
  }

  const { error } = await session.supabase.auth.updateUser(
    { email },
    { emailRedirectTo: authRedirectUrl('/cuenta/seguridad?message=email_confirmado') },
  )

  if (error) {
    return { error: error.message, success: false }
  }

  return {
    error: null,
    success: true,
    message:
      'Te enviamos un correo de confirmacion. Revisa la bandeja del correo nuevo y la del correo actual para completar el cambio.',
  }
}

export async function signOutOtherSessions(): Promise<SecurityActionState> {
  const session = await getSessionContext()
  if (!session) {
    return { error: 'Tu sesion expiro. Ingresa de nuevo.', success: false }
  }

  const { error } = await session.supabase.auth.signOut({ scope: 'others' })
  if (error) {
    return { error: 'No pudimos cerrar las otras sesiones. Intenta de nuevo.', success: false }
  }

  return {
    error: null,
    success: true,
    message: 'Cerramos las sesiones abiertas en otros dispositivos.',
  }
}

export async function deleteAccount(
  _previousState: SecurityActionState,
  formData: FormData,
): Promise<SecurityActionState> {
  const session = await getSessionContext()
  if (!session) {
    return { error: 'Tu sesion expiro. Ingresa de nuevo.', success: false }
  }

  const current = String(formData.get('current_password') ?? '')
  const confirmation = String(formData.get('confirmation') ?? '')
    .trim()
    .toUpperCase()

  if (confirmation !== 'ELIMINAR') {
    return {
      error: 'Escribe ELIMINAR para confirmar que quieres borrar tu cuenta.',
      success: false,
    }
  }

  if (!(await reauthenticate(session.user.email, current))) {
    return { error: 'La contrasena actual no es correcta.', success: false }
  }

  const admin = getSupabaseAdmin()

  if (session.profile?.rol === 'super_admin') {
    const { count } = await admin
      .from('perfiles')
      .select('id', { count: 'exact', head: true })
      .eq('rol', 'super_admin')

    if ((count ?? 0) <= 1) {
      return {
        error:
          'No puedes eliminar la ultima cuenta super admin. Asigna ese rol a otra persona antes de borrar esta cuenta.',
        success: false,
      }
    }
  }

  if (session.profile?.avatar_url) {
    const marker = '/storage/v1/object/public/productos/'
    const index = session.profile.avatar_url.indexOf(marker)
    if (index !== -1) {
      const path = session.profile.avatar_url.slice(index + marker.length)
      if (path.startsWith(`avatars/${session.user.id}.`)) {
        await admin.storage.from('productos').remove([path])
      }
    }
  }

  const email = (session.user.email ?? '').toLowerCase()

  // Los avisos de stock son datos personales y se eliminan con la cuenta.
  if (email) {
    await admin.from('avisos_stock').delete().eq('email', email)
  }

  // Los pedidos se conservan por obligaciones contables, sin vincular a la cuenta.
  // eslint-disable-next-line @typescript-eslint/no-explicit-any -- Supabase admin sin Database generic (patron tienda)
  const { error: unlinkError } = await (admin.from('pedidos') as any)
    .update({ usuario_id: null })
    .eq('usuario_id', session.user.id)

  if (unlinkError) {
    return {
      error: 'No pudimos preparar la eliminacion de la cuenta. Intenta de nuevo.',
      success: false,
    }
  }

  const { error } = await admin.auth.admin.deleteUser(session.user.id)
  if (error) {
    console.error('Account delete error:', error.message)
    return {
      error: 'No pudimos eliminar la cuenta. Escribenos a info@punkmedallo.com para ayudarte.',
      success: false,
    }
  }

  await session.supabase.auth.signOut()
  redirect('/?cuenta=eliminada')
}
