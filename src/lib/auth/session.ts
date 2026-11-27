import type { User } from '@supabase/supabase-js'
import { createClient } from '@/lib/supabase/server'

export interface SessionProfile {
  nombre: string | null
  telefono: string | null
  direccion: string | null
  ciudad: string | null
  departamento: string | null
  barrio: string | null
  avatar_url: string | null
  rol: string
}

export interface SessionContext {
  supabase: Awaited<ReturnType<typeof createClient>>
  user: User
  profile: SessionProfile | null
}

export async function getSessionContext(): Promise<SessionContext | null> {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) return null

  const { data: profile } = await supabase
    .from('perfiles')
    .select('nombre, telefono, direccion, ciudad, departamento, barrio, avatar_url, rol')
    .eq('id', user.id)
    .maybeSingle()

  return {
    supabase,
    user,
    profile: (profile as SessionProfile | null) ?? null,
  }
}

export async function getSessionUser(): Promise<User | null> {
  const session = await getSessionContext()
  return session?.user ?? null
}
