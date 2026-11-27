import type { Metadata } from 'next'
import { getSessionContext } from '@/lib/auth/session'
import ProfileForm from './profile-form'

export const metadata: Metadata = {
  title: 'Mi perfil',
  robots: { index: false, follow: false },
}

export default async function CuentaPerfilPage() {
  const session = await getSessionContext()
  if (!session) return null

  return (
    <div className="max-w-2xl">
      <p className="font-mono text-[11px] uppercase tracking-[0.3em] text-primary">
        Cuenta
      </p>
      <h1 className="mt-2 text-2xl font-bold text-white">Mi perfil</h1>
      <p className="mt-2 text-sm leading-6 text-neutral-500">
        Guarda tus datos de contacto y envio para agilizar tus proximas compras.
      </p>

      <ProfileForm
        email={session.user.email ?? ''}
        rol={session.profile?.rol ?? 'user'}
        initial={{
          nombre: session.profile?.nombre ?? '',
          telefono: session.profile?.telefono ?? '',
          direccion: session.profile?.direccion ?? '',
          ciudad: session.profile?.ciudad ?? '',
          departamento: session.profile?.departamento ?? '',
          barrio: session.profile?.barrio ?? '',
          avatarUrl: session.profile?.avatar_url ?? null,
        }}
      />
    </div>
  )
}
