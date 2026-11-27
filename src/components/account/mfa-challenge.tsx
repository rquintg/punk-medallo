'use client'

import { useEffect, useMemo, useState } from 'react'
import { useRouter } from 'next/navigation'
import { Loader2, ShieldCheck } from 'lucide-react'
import { createClient } from '@/lib/supabase/client'
import { accountSubmitClass, FormAlert } from './form-ui'

export default function MfaChallenge({ next }: { next: string }) {
  const supabase = useMemo(() => createClient(), [])
  const router = useRouter()
  const [factorId, setFactorId] = useState<string | null>(null)
  const [code, setCode] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)
  const [pending, setPending] = useState(false)

  useEffect(() => {
    let cancelled = false

    async function loadFactor() {
      const { data } = await supabase.auth.mfa.listFactors()
      const factor = data?.totp.find((current) => current.status === 'verified') ?? null

      if (!cancelled) {
        setFactorId(factor?.id ?? null)
        setLoading(false)
      }
    }

    void loadFactor()
    return () => {
      cancelled = true
    }
  }, [supabase])

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!factorId || pending) return

    setPending(true)
    setError(null)

    const challenge = await supabase.auth.mfa.challenge({ factorId })
    if (challenge.error) {
      setError('No pudimos iniciar la verificacion. Intenta de nuevo.')
      setPending(false)
      return
    }

    const verify = await supabase.auth.mfa.verify({
      factorId,
      challengeId: challenge.data.id,
      code: code.trim(),
    })

    if (verify.error) {
      setError('El codigo no es valido o ya expiro. Revisa tu aplicacion e intenta de nuevo.')
      setPending(false)
      return
    }

    router.push(next)
    router.refresh()
  }

  if (loading) {
    return (
      <p className="flex items-center gap-2 text-sm text-neutral-400">
        <Loader2 size={16} className="animate-spin" aria-hidden="true" />
        Cargando verificacion en dos pasos...
      </p>
    )
  }

  if (!factorId) {
    return (
      <FormAlert>
        No encontramos un factor de verificacion activo. Ingresa de nuevo a tu cuenta.
      </FormAlert>
    )
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="flex items-start gap-3 rounded-lg border border-primary/40 bg-primary/5 p-4">
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-primary/40 text-primary">
          <ShieldCheck size={20} aria-hidden="true" />
        </span>
        <div>
          <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-primary">
            Verificacion en dos pasos
          </p>
          <p className="mt-1 text-xs leading-5 text-neutral-400">
            Ingresa el codigo de 6 digitos de tu aplicacion autenticadora para continuar.
          </p>
        </div>
      </div>

      {error && <FormAlert>{error}</FormAlert>}

      <div>
        <label
          htmlFor="mfa-challenge-code"
          className="mb-1.5 block text-sm text-neutral-300"
        >
          Codigo de verificacion
        </label>
        <input
          id="mfa-challenge-code"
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
        {pending ? 'Verificando...' : 'Verificar y continuar'}
      </button>
    </form>
  )
}
