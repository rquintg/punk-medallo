'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import type { User } from '@supabase/supabase-js'
import { LogIn, UserRound } from 'lucide-react'
import { createClient } from '@/lib/supabase/client'

const BUTTON_CLASS =
  'flex items-center gap-2 rounded-md border border-neutral-700 bg-surface px-3 py-2 text-sm text-white transition-colors hover:border-primary hover:text-primary'

export default function AuthButton() {
  const pathname = usePathname()
  const [user, setUser] = useState<User | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const supabase = createClient()
    let active = true

    const syncUser = (nextUser: User | null) => {
      if (!active) return
      setUser(nextUser)
      setLoading(false)
    }

    void supabase.auth.getUser().then(({ data }) => {
      syncUser(data.user)
    })

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      syncUser(session?.user ?? null)
    })

    const handleFocus = () => {
      void supabase.auth.getUser().then(({ data }) => {
        syncUser(data.user)
      })
    }

    window.addEventListener('focus', handleFocus)

    return () => {
      active = false
      subscription.unsubscribe()
      window.removeEventListener('focus', handleFocus)
    }
  }, [pathname])

  if (loading) return null

  if (user) {
    return (
      <Link
        href="/cuenta"
        className={BUTTON_CLASS}
        aria-label="Mi cuenta"
        title="Mi cuenta"
      >
        <UserRound size={18} aria-hidden="true" />
        <span className="text-xs">Cuenta</span>
      </Link>
    )
  }

  return (
    <Link
      href="/login"
      className={BUTTON_CLASS}
      aria-label="Ingresar a mi cuenta"
      title="Ingresar"
    >
      <LogIn size={18} aria-hidden="true" />
      <span className="text-xs">Ingresar</span>
    </Link>
  )
}
