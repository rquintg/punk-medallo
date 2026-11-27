import type { ReactNode } from 'react'
import Link from 'next/link'
import type { Metadata } from 'next'
import {
  Download,
  KeyRound,
  Mail,
  MonitorSmartphone,
  ShieldCheck,
} from 'lucide-react'
import { getSessionContext } from '@/lib/auth/session'
import { getMfaStatus } from '@/lib/auth/mfa'
import { isAdminRol } from '@/features/admin/utils/permissions'
import { safeRedirect } from '@/lib/safe-redirect'
import { FormAlert } from '@/components/account/form-ui'
import { DangerZone, EmailForm, PasswordForm, SessionsForm } from '@/components/account/security-forms'
import MfaChallenge from '@/components/account/mfa-challenge'
import MfaManager from '@/components/account/mfa-manager'

export const metadata: Metadata = {
  title: 'Seguridad',
  robots: { index: false, follow: false },
}

interface Props {
  searchParams: Promise<{
    message?: string | string[]
    next?: string | string[]
  }>
}

function Section({
  icon,
  title,
  description,
  children,
}: {
  icon: ReactNode
  title: string
  description: string
  children: ReactNode
}) {
  return (
    <section className="rounded-xl border border-neutral-800 bg-surface p-5 sm:p-6">
      <div className="flex items-start gap-3">
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-neutral-800 text-primary">
          {icon}
        </span>
        <div>
          <h2 className="text-sm font-semibold text-white">{title}</h2>
          <p className="mt-1 text-sm leading-6 text-neutral-500">{description}</p>
        </div>
      </div>
      <div className="mt-5">{children}</div>
    </section>
  )
}

export default async function CuentaSeguridadPage({ searchParams }: Props) {
  const session = await getSessionContext()
  if (!session) return null

  const mfa = await getMfaStatus()
  const params = await searchParams
  const message = typeof params.message === 'string' ? params.message : null
  const next = safeRedirect(
    typeof params.next === 'string' ? params.next : null,
    '/cuenta',
  )
  const needsChallenge =
    mfa.nextLevel === 'aal2' && mfa.currentLevel !== 'aal2'
  const admin = isAdminRol(session.profile?.rol)

  return (
    <div className="max-w-3xl space-y-6">
      <div>
        <p className="font-mono text-[11px] uppercase tracking-[0.3em] text-primary">
          Cuenta
        </p>
        <h1 className="mt-2 text-2xl font-bold text-white">Seguridad</h1>
        <p className="mt-2 max-w-xl text-sm leading-6 text-neutral-500">
          Cambia tu contrasena, actualiza tu correo y revisa el acceso a tu cuenta.
          Las operaciones sensibles te piden la contrasena actual.
        </p>
      </div>

      {message === 'email_confirmado' && (
        <FormAlert tone="success">
          Confirmamos el cambio de correo. Si el nuevo correo no aparece como principal,
          revisa tambien la bandeja del correo anterior.
        </FormAlert>
      )}

      {needsChallenge && (
        <section className="rounded-xl border border-primary/40 bg-surface p-5 sm:p-6">
          <MfaChallenge next={next} />
        </section>
      )}

      <Section
        icon={<KeyRound size={18} aria-hidden="true" />}
        title="Contrasena"
        description="Usa una contrasena distinta a la de otros servicios y de al menos 6 caracteres."
      >
        <PasswordForm />
      </Section>

      <Section
        icon={<Mail size={18} aria-hidden="true" />}
        title="Correo de la cuenta"
        description="El correo se usa para confirmar compras, recuperar el acceso y recibir avisos del pedido."
      >
        <EmailForm email={session.user.email ?? ''} />
      </Section>

      <Section
        icon={<MonitorSmartphone size={18} aria-hidden="true" />}
        title="Sesiones abiertas"
        description="Cierra las sesiones de otros dispositivos si compartiste tu cuenta o perdiste un equipo."
      >
        <SessionsForm />
      </Section>

      {admin && (
        <Section
          icon={<ShieldCheck size={18} aria-hidden="true" />}
          title="Verificacion en dos pasos"
          description="Protege el panel de administracion con un codigo de tu aplicacion autenticadora."
        >
          <MfaManager factors={mfa.factors} currentLevel={mfa.currentLevel} />
        </Section>
      )}

      <Section
        icon={<Download size={18} aria-hidden="true" />}
        title="Tus datos"
        description="Descarga un archivo JSON con tu perfil, tus pedidos, tus boletas y tus avisos de stock."
      >
        <Link
          href="/cuenta/exportar"
          className="inline-flex items-center gap-2 rounded-lg border border-neutral-700 px-4 py-2.5 text-sm font-semibold text-neutral-300 transition-colors hover:border-primary hover:text-white"
        >
          <Download size={15} aria-hidden="true" />
          Descargar mis datos
        </Link>
      </Section>

      <DangerZone />
    </div>
  )
}
