'use client'

import { useMemo, useState } from 'react'
import { useRouter } from 'next/navigation'
import { Loader2, ShieldCheck, ShieldOff } from 'lucide-react'
import { createClient } from '@/lib/supabase/client'
import type { MfaFactorSummary } from '@/lib/auth/mfa'
import { accountSubmitClass, FormAlert } from './form-ui'

interface MfaManagerProps {
  factors: MfaFactorSummary[]
  currentLevel: string | null
}

interface Enrollment {
  factorId: string
  qrCode: string
  secret: string
}

function qrSource(value: string): string {
  if (value.startsWith('data:')) return value
  return `data:image/svg+xml;utf-8,${encodeURIComponent(value)}`
}

export default function MfaManager({ factors: initialFactors, currentLevel }: MfaManagerProps) {
  const supabase = useMemo(() => createClient(), [])
  const router = useRouter()
  const [factors, setFactors] = useState(initialFactors)
  const [enrollment, setEnrollment] = useState<Enrollment | null>(null)
  const [code, setCode] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [notice, setNotice] = useState<string | null>(null)
  const [pending, setPending] = useState(false)

  const verified = currentLevel === 'aal2'

  async function refreshFactors() {
    const { data } = await supabase.auth.mfa.listFactors()
    setFactors(
      (data?.totp ?? [])
        .filter((factor) => factor.status === 'verified')
        .map((factor) => ({
          id: factor.id,
          friendlyName: factor.friendly_name ?? null,
          factorType: factor.factor_type,
          status: factor.status,
        })),
    )
  }

  async function startEnrollment() {
    setPending(true)
    setError(null)
    setNotice(null)

    const { data, error: enrollError } = await supabase.auth.mfa.enroll({
      factorType: 'totp',
      friendlyName: 'Punk Medallo admin',
    })

    if (enrollError || !data || !('totp' in data)) {
      setError(
        'No pudimos activar la verificacion en dos pasos. Confirma que este metodo este habilitado en Supabase.',
      )
      setPending(false)
      return
    }

    setEnrollment({
      factorId: data.id,
      qrCode: qrSource(data.totp.qr_code),
      secret: data.totp.secret,
    })
    setPending(false)
  }

  async function confirmEnrollment(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!enrollment || pending) return

    setPending(true)
    setError(null)

    const challenge = await supabase.auth.mfa.challenge({ factorId: enrollment.factorId })
    if (challenge.error) {
      setError('No pudimos iniciar la verificacion. Intenta de nuevo.')
      setPending(false)
      return
    }

    const verify = await supabase.auth.mfa.verify({
      factorId: enrollment.factorId,
      challengeId: challenge.data.id,
      code: code.trim(),
    })

    if (verify.error) {
      setError('El codigo no es valido o ya expiro. Revisa tu aplicacion e intenta de nuevo.')
      setPending(false)
      return
    }

    setEnrollment(null)
    setCode('')
    setNotice('Verificacion en dos pasos activada. La proxima vez pediremos el codigo al entrar.')
    setPending(false)
    await refreshFactors()
    router.refresh()
  }

  async function disableFactor(factorId: string) {
    if (!window.confirm('¿Desactivar la verificacion en dos pasos para esta cuenta?')) return

    setPending(true)
    setError(null)
    setNotice(null)

    const { error: unenrollError } = await supabase.auth.mfa.unenroll({ factorId })

    if (unenrollError) {
      setError(
        'No pudimos desactivar la verificacion. Si acabas de entrar, verifica un codigo primero.',
      )
      setPending(false)
      return
    }

    setNotice('Verificacion en dos pasos desactivada.')
    setPending(false)
    await refreshFactors()
    router.refresh()
  }

  return (
    <div className="space-y-4">
      {error && <FormAlert>{error}</FormAlert>}
      {notice && <FormAlert tone="success">{notice}</FormAlert>}

      {factors.length > 0 && (
        <ul className="space-y-2">
          {factors.map((factor) => (
            <li
              key={factor.id}
              className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-neutral-800 bg-neutral-900 p-4"
            >
              <div className="flex items-center gap-3">
                <ShieldCheck size={18} className="text-emerald-400" aria-hidden="true" />
                <div>
                  <p className="text-sm font-semibold text-white">
                    {factor.friendlyName ?? 'Aplicacion autenticadora'}
                  </p>
                  <p className="text-xs text-neutral-500">Codigo TOTP de 6 digitos</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => void disableFactor(factor.id)}
                disabled={pending || !verified}
                title={verified ? undefined : 'Verifica un codigo para administrar este factor'}
                className="inline-flex items-center gap-2 rounded-lg border border-red-900/60 px-3 py-2 text-xs font-semibold text-red-400 transition-colors hover:bg-red-950/30 disabled:cursor-not-allowed disabled:opacity-40"
              >
                <ShieldOff size={14} aria-hidden="true" />
                Desactivar
              </button>
            </li>
          ))}
        </ul>
      )}

      {!enrollment && factors.length === 0 && (
        <button
          type="button"
          onClick={() => void startEnrollment()}
          disabled={pending}
          className={accountSubmitClass}
        >
          {pending ? (
            <Loader2 size={16} className="animate-spin" aria-hidden="true" />
          ) : (
            <ShieldCheck size={16} aria-hidden="true" />
          )}
          {pending ? 'Activando...' : 'Activar verificacion en dos pasos'}
        </button>
      )}

      {enrollment && (
        <form onSubmit={confirmEnrollment} className="space-y-4 rounded-lg border border-neutral-800 p-4">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-neutral-500">
              Escanea el codigo
            </p>
            <p className="mt-1 text-xs leading-5 text-neutral-400">
              Usa Google Authenticator, Authy o 1Password. Tambien puedes ingresar la clave manual.
            </p>
          </div>

          <div className="flex flex-col items-start gap-4 sm:flex-row sm:items-center">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={enrollment.qrCode}
              alt="Codigo QR para configurar la verificacion en dos pasos"
              className="h-40 w-40 rounded border border-neutral-700 bg-white p-2"
            />
            <div className="min-w-0">
              <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-neutral-500">
                Clave manual
              </p>
              <code className="mt-1 block break-all text-xs text-white">{enrollment.secret}</code>
            </div>
          </div>

          <div>
            <label htmlFor="mfa-enroll-code" className="mb-1.5 block text-sm text-neutral-300">
              Codigo de 6 digitos
            </label>
            <input
              id="mfa-enroll-code"
              type="text"
              inputMode="numeric"
              autoComplete="one-time-code"
              pattern="[0-9]{6}"
              maxLength={6}
              required
              value={code}
              onChange={(event) => setCode(event.target.value.replace(/\D/g, '').slice(0, 6))}
              className="w-full rounded-lg border border-neutral-700 bg-neutral-900 px-4 py-3 text-center text-2xl tracking-[0.3em] text-white outline-none focus:border-red-600"
              placeholder="000000"
            />
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="submit"
              disabled={pending || code.length !== 6}
              className={accountSubmitClass}
            >
              {pending ? (
                <Loader2 size={16} className="animate-spin" aria-hidden="true" />
              ) : (
                <ShieldCheck size={16} aria-hidden="true" />
              )}
              {pending ? 'Verificando...' : 'Confirmar y activar'}
            </button>
            <button
              type="button"
              onClick={() => {
                setEnrollment(null)
                setCode('')
              }}
              disabled={pending}
              className="rounded-lg border border-neutral-700 px-4 py-3 text-sm font-semibold text-neutral-400 transition-colors hover:text-white disabled:opacity-50"
            >
              Cancelar
            </button>
          </div>
        </form>
      )}
    </div>
  )
}
