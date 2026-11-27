import { getSessionContext } from './session'

export interface MfaFactorSummary {
  id: string
  friendlyName: string | null
  factorType: string
  status: string
}

export interface MfaStatus {
  factors: MfaFactorSummary[]
  currentLevel: string | null
  nextLevel: string | null
}

export async function getMfaStatus(): Promise<MfaStatus> {
  const session = await getSessionContext()

  if (!session) {
    return { factors: [], currentLevel: null, nextLevel: null }
  }

  const [{ data: factors }, { data: aal }] = await Promise.all([
    session.supabase.auth.mfa.listFactors(),
    session.supabase.auth.mfa.getAuthenticatorAssuranceLevel(),
  ])

  return {
    factors: (factors?.totp ?? [])
      .filter((factor) => factor.status === 'verified')
      .map((factor) => ({
        id: factor.id,
        friendlyName: factor.friendly_name ?? null,
        factorType: factor.factor_type,
        status: factor.status,
      })),
    currentLevel: aal?.currentLevel ?? null,
    nextLevel: aal?.nextLevel ?? null,
  }
}
