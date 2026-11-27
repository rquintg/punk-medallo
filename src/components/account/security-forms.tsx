'use client'

import Link from 'next/link'
import { useActionState } from 'react'
import { Download, KeyRound, LogOut, Mail, Trash2, UserX } from 'lucide-react'
import {
  changeEmail,
  changePassword,
  deleteAccount,
  signOutOtherSessions,
  type SecurityActionState,
} from '@/app/cuenta/seguridad/actions'
import { accountSubmitClass, FormAlert, FormField } from './form-ui'

const initialState: SecurityActionState = { error: null, success: false }

export function PasswordForm() {
  const [state, formAction, pending] = useActionState(changePassword, initialState)

  return (
    <form action={formAction} className="space-y-4">
      {state.error && <FormAlert>{state.error}</FormAlert>}
      {state.success && <FormAlert tone="success">{state.message}</FormAlert>}

      <FormField
        id="current-password"
        name="current_password"
        type="password"
        label="Contrasena actual"
        autoComplete="current-password"
        required
        placeholder="Tu contrasena actual"
      />
      <div className="grid gap-4 sm:grid-cols-2">
        <FormField
          id="new-password"
          name="password"
          type="password"
          label="Contrasena nueva"
          autoComplete="new-password"
          required
          minLength={6}
          placeholder="Minimo 6 caracteres"
        />
        <FormField
          id="confirm-password"
          name="confirm"
          type="password"
          label="Confirmar contrasena"
          autoComplete="new-password"
          required
          minLength={6}
          placeholder="Repite la contrasena"
        />
      </div>

      <button type="submit" disabled={pending} className={accountSubmitClass}>
        <KeyRound size={16} aria-hidden="true" />
        {pending ? 'Guardando...' : 'Cambiar contrasena'}
      </button>
    </form>
  )
}

export function EmailForm({ email }: { email: string }) {
  const [state, formAction, pending] = useActionState(changeEmail, initialState)

  return (
    <form action={formAction} className="space-y-4">
      {state.error && <FormAlert>{state.error}</FormAlert>}
      {state.success && <FormAlert tone="success">{state.message}</FormAlert>}

      <div className="rounded-lg border border-neutral-800 bg-neutral-900 px-4 py-3">
        <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-neutral-500">
          Correo actual
        </p>
        <p className="mt-1 break-all text-sm text-white">{email}</p>
      </div>

      <FormField
        id="new-email"
        name="email"
        type="email"
        label="Correo nuevo"
        autoComplete="email"
        required
        placeholder="tu@correo.com"
        hint="Te enviaremos un enlace de confirmacion. El cambio no se aplica hasta que confirmes."
      />
      <FormField
        id="email-password"
        name="current_password"
        type="password"
        label="Contrasena actual"
        autoComplete="current-password"
        required
        placeholder="Confirma con tu contrasena"
      />

      <button type="submit" disabled={pending} className={accountSubmitClass}>
        <Mail size={16} aria-hidden="true" />
        {pending ? 'Enviando...' : 'Cambiar correo'}
      </button>
    </form>
  )
}

export function SessionsForm() {
  const [state, formAction, pending] = useActionState(signOutOtherSessions, initialState)

  return (
    <form action={formAction} className="space-y-4">
      {state.error && <FormAlert>{state.error}</FormAlert>}
      {state.success && <FormAlert tone="success">{state.message}</FormAlert>}

      <p className="text-sm leading-6 text-neutral-400">
        Si entraste desde un computador compartido o sospechas que alguien mas tiene tu
        contrasena, cierra las demas sesiones. Tu sesion actual se mantiene abierta.
      </p>

      <button type="submit" disabled={pending} className={accountSubmitClass}>
        <LogOut size={16} aria-hidden="true" />
        {pending ? 'Cerrando...' : 'Cerrar las otras sesiones'}
      </button>
    </form>
  )
}

export function DangerZone() {
  const [state, formAction, pending] = useActionState(deleteAccount, initialState)

  return (
    <div className="rounded-xl border border-red-900/50 bg-red-950/10 p-5 sm:p-6">
      <div className="flex items-start gap-3">
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-red-900/50 text-red-400">
          <Trash2 size={18} aria-hidden="true" />
        </span>
        <div>
          <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-red-400">
            Eliminar cuenta
          </p>
          <p className="mt-2 text-sm leading-6 text-neutral-400">
            Esta accion no se puede deshacer. Tus datos de perfil se eliminan y tus pedidos
            se conservan sin vincular a tu cuenta por obligaciones contables.
          </p>
        </div>
      </div>

      <Link
        href="/cuenta/exportar"
        className="mt-4 inline-flex items-center gap-2 text-xs font-semibold text-red-400 underline decoration-red-900 underline-offset-4 transition-colors hover:text-white"
      >
        <Download size={14} aria-hidden="true" />
        Descargar mis datos primero
      </Link>

      <form action={formAction} className="mt-5 space-y-4">
        {state.error && <FormAlert>{state.error}</FormAlert>}

        <FormField
          id="delete-password"
          name="current_password"
          type="password"
          label="Contrasena actual"
          autoComplete="current-password"
          required
          placeholder="Confirma con tu contrasena"
        />
        <FormField
          id="delete-confirmation"
          name="confirmation"
          label="Escribe ELIMINAR para confirmar"
          autoComplete="off"
          required
          placeholder="ELIMINAR"
          hint="La accion se ejecuta de inmediato."
        />

        <button
          type="submit"
          disabled={pending}
          className="inline-flex w-full items-center justify-center gap-2 rounded-lg border border-red-700 bg-red-600 px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-60"
        >
          <UserX size={16} aria-hidden="true" />
          {pending ? 'Eliminando...' : 'Eliminar mi cuenta'}
        </button>
      </form>
    </div>
  )
}
