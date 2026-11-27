'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { LogOut } from 'lucide-react'
import { createClient } from '@/lib/supabase/client'

interface SignOutButtonProps {
  className?: string
}

export default function SignOutButton({ className = '' }: SignOutButtonProps) {
  const router = useRouter()
  const [pending, setPending] = useState(false)

  async function handleSignOut() {
    setPending(true)

    try {
      const supabase = createClient()
      await supabase.auth.signOut()
    } finally {
      router.replace('/')
      router.refresh()
    }
  }

  return (
    <button
      type="button"
      onClick={handleSignOut}
      disabled={pending}
      className={`inline-flex items-center justify-center gap-2 rounded-lg border border-neutral-700 px-4 py-2.5 text-xs font-semibold uppercase tracking-[0.12em] text-neutral-300 transition-colors hover:border-red-700 hover:text-red-400 disabled:cursor-not-allowed disabled:opacity-60 ${className}`}
    >
      <LogOut size={15} aria-hidden="true" />
      {pending ? 'Saliendo...' : 'Cerrar sesion'}
    </button>
  )
}
