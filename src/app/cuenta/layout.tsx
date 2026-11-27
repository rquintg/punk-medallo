import type { Metadata } from 'next'
import type { ReactNode } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { redirect } from 'next/navigation'
import { ArrowUpRight } from 'lucide-react'
import AccountNav from '@/components/account/account-nav'
import SignOutButton from '@/components/account/sign-out-button'
import { getSessionContext } from '@/lib/auth/session'
import { isAdminRol } from '@/features/admin/utils/permissions'

export const metadata: Metadata = {
  title: 'Mi cuenta',
  robots: { index: false, follow: false },
}

export default async function CuentaLayout({ children }: { children: ReactNode }) {
  const session = await getSessionContext()

  if (!session) {
    redirect('/login?redirect=/cuenta')
  }

  const { user, profile } = session
  const displayName = profile?.nombre?.trim() || user.email?.split('@')[0] || 'Tu cuenta'
  const admin = isAdminRol(profile?.rol)

  return (
    <div className="mx-auto max-w-7xl px-4 pt-20 pb-12">
      <header className="mb-8 flex flex-col gap-5 border-b border-neutral-800 pb-6 sm:flex-row sm:items-end sm:justify-between">
        <div className="flex min-w-0 items-center gap-4">
          {profile?.avatar_url ? (
            <Image
              src={profile.avatar_url}
              alt=""
              width={64}
              height={64}
              unoptimized
              className="h-16 w-16 rounded-full border border-neutral-700 object-cover"
            />
          ) : (
            <span className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full bg-primary/15 text-xl font-bold text-primary">
              {displayName.slice(0, 1).toUpperCase()}
            </span>
          )}
          <div className="min-w-0">
            <p className="font-mono text-[11px] uppercase tracking-[0.3em] text-primary">
              Mi cuenta
            </p>
            <h1 className="mt-2 truncate text-2xl font-bold text-white sm:text-3xl">
              Hola, {displayName}
            </h1>
            <p className="truncate text-sm text-neutral-500">{user.email}</p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {admin && (
            <Link
              href="/admin/dashboard"
              className="inline-flex items-center gap-2 rounded-lg border border-neutral-700 px-4 py-2.5 text-xs font-semibold uppercase tracking-[0.12em] text-neutral-300 transition-colors hover:border-primary hover:text-white"
            >
              Panel admin
              <ArrowUpRight size={14} aria-hidden="true" />
            </Link>
          )}
          <SignOutButton />
        </div>
      </header>

      <div className="grid gap-8 lg:grid-cols-[240px_minmax(0,1fr)]">
        <AccountNav />
        <div className="min-w-0">{children}</div>
      </div>
    </div>
  )
}
