'use server'

import { revalidatePath } from 'next/cache'
import { getSupabaseAdmin } from '@/features/admin/services/supabase-admin'
import { getSessionContext } from '@/lib/auth/session'
import { sanitizeText } from '@/lib/sanitize'
import { esTelefonoCoValido, normalizarTelefonoCo } from '@/lib/telefono'

export interface ProfileActionState {
  error: string | null
  success: boolean
  message?: string
}

const AVATAR_MAX_BYTES = 10 * 1024 * 1024
const AVATAR_EXT = ['png', 'jpg', 'jpeg', 'webp', 'avif'] as const

function texto(formData: FormData, key: string, max = 200): string {
  return sanitizeText(String(formData.get(key) ?? '')).slice(0, max)
}

export async function actualizarPerfilCuenta(
  _previousState: ProfileActionState,
  formData: FormData,
): Promise<ProfileActionState> {
  const session = await getSessionContext()

  if (!session) {
    return { error: 'Tu sesion expiro. Ingresa de nuevo.', success: false }
  }

  const nombre = texto(formData, 'nombre', 80)
  const telefonoRaw = String(formData.get('telefono') ?? '').trim()
  const telefono = telefonoRaw ? normalizarTelefonoCo(telefonoRaw) : ''
  const direccion = texto(formData, 'direccion', 200)
  const ciudad = texto(formData, 'ciudad', 80)
  const departamento = texto(formData, 'departamento', 80)
  const barrio = texto(formData, 'barrio', 80)

  if (nombre.length < 2) {
    return { error: 'Ingresa tu nombre completo.', success: false }
  }

  if (telefonoRaw && !esTelefonoCoValido(telefono)) {
    return {
      error: 'Ingresa un celular colombiano valido (10 digitos, ej: 3001234567).',
      success: false,
    }
  }

  const updates: Record<string, string | null> = {
    nombre,
    telefono: telefono || null,
    direccion: direccion || null,
    ciudad: ciudad || null,
    departamento: departamento || null,
    barrio: barrio || null,
  }

  const avatar = formData.get('avatar')
  if (avatar instanceof File && avatar.size > 0) {
    if (!avatar.type.startsWith('image/')) {
      return { error: 'El avatar debe ser una imagen.', success: false }
    }

    if (avatar.size > AVATAR_MAX_BYTES) {
      return { error: 'La imagen no puede superar 10 MB.', success: false }
    }

    const ext = (avatar.name.split('.').pop() ?? '').toLowerCase()
    if (!(AVATAR_EXT as readonly string[]).includes(ext)) {
      return { error: 'Formato no permitido. Usa PNG, JPG, WEBP o AVIF.', success: false }
    }

    const admin = getSupabaseAdmin()
    const path = `avatars/${session.user.id}.${ext}`
    const { error: uploadError } = await admin.storage
      .from('productos')
      .upload(path, avatar, { upsert: true, contentType: avatar.type })

    if (uploadError) {
      console.error('Avatar upload error:', uploadError.message)
      return { error: 'No pudimos subir la imagen. Intenta de nuevo.', success: false }
    }

    const {
      data: { publicUrl },
    } = admin.storage.from('productos').getPublicUrl(path)

    updates.avatar_url = publicUrl
  }

  const { error } = await session.supabase
    .from('perfiles')
    .update(updates)
    .eq('id', session.user.id)

  if (error) {
    console.error('Profile update error:', error.message)
    return { error: 'No pudimos guardar el perfil. Intenta de nuevo.', success: false }
  }

  revalidatePath('/cuenta/perfil')
  revalidatePath('/cuenta')

  return { error: null, success: true, message: 'Perfil actualizado.' }
}

export async function eliminarAvatarCuenta(): Promise<void> {
  const session = await getSessionContext()
  if (!session) return

  const admin = getSupabaseAdmin()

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

  await session.supabase
    .from('perfiles')
    .update({ avatar_url: null })
    .eq('id', session.user.id)

  revalidatePath('/cuenta/perfil')
  revalidatePath('/cuenta')
}
