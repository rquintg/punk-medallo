import type { Metadata } from 'next'
import type { ReactNode } from 'react'
import { redirect } from 'next/navigation'
import AccountNav from '@/components/account/account-nav'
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

  return (
    <div className="mx-auto max-w-7xl px-4 pt-20 pb-12">
      <div className="grid gap-8 lg:grid-cols-[240px_minmax(0,1fr)]">
        <AccountNav
          email={user.email ?? ''}
          nombre={profile?.nombre ?? null}
          avatarUrl={profile?.avatar_url ?? null}
          isAdmin={isAdminRol(profile?.rol)}
        />
        <div className="min-w-0">{children}</div>
      </div>
    </div>
  )
}
