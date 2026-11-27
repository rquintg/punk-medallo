'use client'

import { useEffect, useId, useState, useTransition } from 'react'
import { ArrowRight, Check, Loader2, ShieldAlert, X } from 'lucide-react'
import { toast } from 'sonner'
import StatusBadge from '@/components/admin/status-badge'
import { actualizarEstadoOrden } from '@/features/admin/actions/ordenes'

interface OrderStatusPanelProps {
  numero: string
  estado: string
  metodoPago: string | null
  pagadoAt: string | null
  canUpdate: boolean
  transitions: readonly string[]
}

interface ConfirmAction {
  next: string
  title: string
  body: string
  confirmLabel: string
}

interface Action {
  next: string
  label: string
  confirm?: ConfirmAction
  danger?: boolean
}

const STEPS = [
  { key: 'pendiente', label: 'Creado' },
  { key: 'aprobado', label: 'Confirmado' },
  { key: 'preparando', label: 'Preparando' },
  { key: 'enviado', label: 'Enviado' },
  { key: 'entregado', label: 'Entregado' },
] as const

const NEGATIVE_STATES = new Set(['rechazado', 'cancelado', 'anulado', 'error'])

function stepIndex(estado: string): number {
  if (estado === 'pendiente') return 0
  if (estado === 'aprobado' || estado === 'pagado') return 1
  if (estado === 'preparando') return 2
  if (estado === 'enviado') return 3
  if (estado === 'entregado') return 4
  return -1
}

function statusDescription(estado: string, cod: boolean): string {
  if (estado === 'pendiente') {
    return cod
      ? 'Pedido contra entrega pendiente de confirmar.'
      : 'Pago pendiente de confirmacion.'
  }
  if (estado === 'aprobado' || estado === 'pagado') {
    return cod
      ? 'Pedido confirmado. El pago se recibe al entregar.'
      : 'Pago confirmado. Listo para preparar.'
  }
  if (estado === 'preparando') return 'Pedido en preparacion.'
  if (estado === 'enviado') return 'Pedido enviado.'
  if (estado === 'entregado') return 'Pedido entregado.'
  if (estado === 'rechazado') return 'Pedido rechazado. Estado final.'
  if (estado === 'cancelado') return 'Pedido cancelado. Estado final.'
  if (estado === 'anulado') return 'Pedido anulado. Estado final.'
  if (estado === 'error') return 'Pedido con error. Estado final.'
  return 'Estado del pedido.'
}

function buildActions(
  estado: string,
  metodoPago: string | null,
  transitions: readonly string[],
): { primary: Action | null; secondary: Action[]; cod: boolean; awaitingPayment: boolean } {
  const allowed = new Set(transitions)
  const cod = metodoPago === 'CONTRA_ENTREGA'
  const secondary: Action[] = []
  let primary: Action | null = null

  if (estado === 'pendiente') {
    if (cod && allowed.has('aprobado')) {
      primary = {
        next: 'aprobado',
        label: 'Confirmar pedido contra entrega',
        confirm: {
          next: 'aprobado',
          title: 'Confirmar pedido contra entrega',
          body: 'Confirma que verificaste los datos de entrega y que el pedido se puede despachar. Quedara listo para preparar.',
          confirmLabel: 'Confirmar pedido',
        },
      }
    } else if (allowed.has('aprobado')) {
      secondary.push({
        next: 'aprobado',
        label: 'Aprobar manualmente',
        confirm: {
          next: 'aprobado',
          title: 'Aprobar pedido manualmente',
          body: 'El pago de este pedido aun no esta confirmado. Verifica la transaccion en Wompi antes de continuar. El pedido quedara aprobado y listo para preparar.',
          confirmLabel: 'Aprobar pedido',
        },
      })
    }

    if (allowed.has('rechazado')) {
      secondary.push({
        next: 'rechazado',
        label: cod ? 'Rechazar pedido' : 'Rechazar pago',
        danger: true,
        confirm: {
          next: 'rechazado',
          title: cod ? 'Rechazar pedido' : 'Rechazar pago',
          body: 'El pedido quedara rechazado y se anularan las boletas si las tiene. Revisa el cupon y el stock si aplica. Esta accion no se puede deshacer.',
          confirmLabel: cod ? 'Rechazar pedido' : 'Rechazar pago',
        },
      })
    }
  } else if (estado === 'aprobado' || estado === 'pagado') {
    if (allowed.has('preparando')) {
      primary = { next: 'preparando', label: 'Iniciar preparacion' }
    }

    if (allowed.has('cancelado')) {
      secondary.push({
        next: 'cancelado',
        label: 'Cancelar pedido',
        danger: true,
        confirm: {
          next: 'cancelado',
          title: 'Cancelar pedido',
          body: 'El pedido quedara cancelado y se anularan las boletas si las tiene. Revisa el stock y el cupon si aplica. Esta accion no se puede deshacer.',
          confirmLabel: 'Cancelar pedido',
        },
      })
    }
  } else if (estado === 'preparando') {
    if (allowed.has('enviado')) {
      primary = { next: 'enviado', label: 'Marcar como enviado' }
    }
  } else if (estado === 'enviado') {
    if (allowed.has('entregado')) {
      primary = {
        next: 'entregado',
        label: 'Marcar como entregado',
        ...(cod
          ? {
              confirm: {
                next: 'entregado',
                title: 'Confirmar entrega y pago',
                body: 'Este pedido es contra entrega. Confirma que recibiste el pago en efectivo. Al continuar, el pedido queda entregado y se envia el correo al cliente.',
                confirmLabel: 'Confirmar entrega',
              },
            }
          : {}),
      }
    }
  }

  return {
    primary,
    secondary,
    cod,
    awaitingPayment: estado === 'pendiente' && !cod,
  }
}

function hintFor(next: string, cod: boolean): string {
  if (next === 'aprobado') {
    return 'El pedido queda listo para preparar. Verifica el pago en Wompi si aplica.'
  }
  if (next === 'rechazado') {
    return 'Se anulan las boletas si las tiene. Revisa el cupon y el stock si aplica.'
  }
  if (next === 'preparando') return 'Se envia el correo de preparacion al cliente.'
  if (next === 'enviado') return 'Se envia el correo de envio al cliente.'
  if (next === 'entregado') {
    return cod
      ? 'Confirma el pago en efectivo. Se envia el correo de entrega.'
      : 'Se envia el correo de entrega al cliente.'
  }
  if (next === 'cancelado') {
    return 'Se anulan las boletas si las tiene. Revisa el stock y el cupon si aplica.'
  }
  return 'El cambio se refleja en el pedido.'
}

export default function OrderStatusPanel({
  numero,
  estado,
  metodoPago,
  pagadoAt,
  canUpdate,
  transitions,
}: OrderStatusPanelProps) {
  const [confirmAction, setConfirmAction] = useState<ConfirmAction | null>(null)
  const [pendingNext, setPendingNext] = useState<string | null>(null)
  const [isPending, startTransition] = useTransition()
  const dialogTitleId = useId()

  const normalized = estado.toLowerCase()
  const cod = metodoPago === 'CONTRA_ENTREGA'
  const negative = NEGATIVE_STATES.has(normalized)
  const currentIndex = stepIndex(normalized)
  const { primary, secondary, awaitingPayment } = buildActions(
    normalized,
    metodoPago,
    transitions,
  )
  const hasActions = Boolean(primary) || secondary.length > 0

  useEffect(() => {
    if (!confirmAction) return

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && !isPending) setConfirmAction(null)
    }

    document.addEventListener('keydown', onKeyDown)
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'

    return () => {
      document.removeEventListener('keydown', onKeyDown)
      document.body.style.overflow = previousOverflow
    }
  }, [confirmAction, isPending])

  function runAction(next: string) {
    if (isPending) return

    setPendingNext(next)
    startTransition(async () => {
      try {
        await actualizarEstadoOrden(numero, next)
        toast.success('Estado del pedido actualizado')
        setConfirmAction(null)
      } catch (error) {
        toast.error(
          error instanceof Error ? error.message : 'No se pudo actualizar el pedido',
        )
      } finally {
        setPendingNext(null)
      }
    })
  }

  function triggerAction(action: Action) {
    if (action.confirm) {
      setConfirmAction(action.confirm)
      return
    }
    runAction(action.next)
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center gap-2">
        <StatusBadge status={normalized} />
        <p className="text-xs leading-5 text-[var(--admin-text-muted)]">
          {statusDescription(normalized, cod)}
        </p>
      </div>

      {!negative ? (
        <ol className="grid gap-2 sm:grid-cols-5" aria-label="Progreso del pedido">
          {STEPS.map((step, index) => {
            const done = index < currentIndex
            const active = index === currentIndex

            return (
              <li
                key={step.key}
                aria-current={active ? 'step' : undefined}
                className={`rounded-lg border px-3 py-2 ${
                  active
                    ? 'border-[var(--admin-accent)] bg-[var(--admin-accent)]/10'
                    : done
                      ? 'border-[var(--admin-accent)]/30 bg-[var(--admin-accent)]/5'
                      : 'border-[var(--admin-card-border)] bg-[var(--admin-input-bg)]'
                }`}
              >
                <div className="flex items-center gap-2">
                  <span
                    className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full border text-[9px] font-bold ${
                      active
                        ? 'border-[var(--admin-accent)] text-[var(--admin-accent)]'
                        : done
                          ? 'border-[var(--admin-accent)]/40 text-[var(--admin-accent)]'
                          : 'border-[var(--admin-card-border)] text-[var(--admin-text-dim)]'
                    }`}
                  >
                    {done ? (
                      <Check size={11} aria-hidden="true" />
                    ) : (
                      String(index + 1).padStart(2, '0')
                    )}
                  </span>
                  <span
                    className={`text-[9px] font-bold uppercase tracking-[0.12em] ${
                      active
                        ? 'text-[var(--admin-accent)]'
                        : done
                          ? 'text-[var(--admin-text)]'
                          : 'text-[var(--admin-text-dim)]'
                    }`}
                  >
                    {step.label}
                  </span>
                </div>
              </li>
            )
          })}
        </ol>
      ) : (
        <div className="rounded-lg border border-[var(--admin-accent)]/40 bg-[var(--admin-accent)]/5 px-3 py-2 text-xs leading-5 text-[var(--admin-accent)]">
          Este pedido esta en un estado final. No hay mas acciones de estado.
        </div>
      )}

      {awaitingPayment && !pagadoAt ? (
        <div className="rounded-lg border border-amber-500/30 bg-amber-500/10 px-3 py-2 text-xs leading-5 text-amber-400">
          Pago pendiente de confirmacion. Revisa la transaccion en Wompi antes de aprobar
          manualmente.
        </div>
      ) : null}

      {!canUpdate ? (
        <p className="rounded-lg border border-[var(--admin-card-border)] bg-[var(--admin-input-bg)] px-3 py-2 text-xs leading-5 text-[var(--admin-text-muted)]">
          Tu rol puede ver este pedido, pero no cambiar su estado.
        </p>
      ) : negative || !hasActions ? (
        <p className="rounded-lg border border-[var(--admin-card-border)] bg-[var(--admin-input-bg)] px-3 py-2 text-xs leading-5 text-[var(--admin-text-muted)]">
          {negative
            ? 'No hay transiciones disponibles para este estado.'
            : 'El pedido esta en un estado final.'}
        </p>
      ) : (
        <>
          {primary ? (
            <div>
              <button
                type="button"
                onClick={() => triggerAction(primary)}
                disabled={isPending}
                className="inline-flex items-center gap-2 rounded-lg bg-[var(--admin-accent)] px-5 py-3 text-sm font-semibold text-white transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {pendingNext === primary.next ? (
                  <Loader2 size={16} className="animate-spin" aria-hidden="true" />
                ) : (
                  <ArrowRight size={16} aria-hidden="true" />
                )}
                {pendingNext === primary.next ? 'Actualizando...' : primary.label}
              </button>
              <p className="mt-2 text-[11px] leading-5 text-[var(--admin-text-muted)]">
                {hintFor(primary.next, cod)}
              </p>
            </div>
          ) : null}

          {secondary.length > 0 ? (
            <div className="border-t border-[var(--admin-card-border)] pt-4">
              <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-[var(--admin-text-dim)]">
                Acciones secundarias
              </p>
              <div className="mt-3 flex flex-wrap gap-2">
                {secondary.map((action) => (
                  <button
                    key={action.next}
                    type="button"
                    onClick={() => triggerAction(action)}
                    disabled={isPending}
                    className={`inline-flex items-center gap-2 rounded-lg border px-4 py-2.5 text-xs font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-50 ${
                      action.danger
                        ? 'border-red-500/50 text-red-400 hover:bg-red-500/10'
                        : 'border-[var(--admin-card-border)] text-[var(--admin-text-muted)] hover:border-[var(--admin-accent)] hover:text-[var(--admin-accent)]'
                    }`}
                  >
                    {pendingNext === action.next ? (
                      <Loader2 size={14} className="animate-spin" aria-hidden="true" />
                    ) : action.danger ? (
                      <ShieldAlert size={14} aria-hidden="true" />
                    ) : null}
                    {pendingNext === action.next ? 'Actualizando...' : action.label}
                  </button>
                ))}
              </div>
            </div>
          ) : null}
        </>
      )}

      {confirmAction ? (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
          <div
            className="absolute inset-0 bg-black/70 backdrop-blur-sm"
            onClick={() => {
              if (!isPending) setConfirmAction(null)
            }}
            aria-hidden="true"
          />
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby={dialogTitleId}
            className="relative w-full max-w-lg rounded-xl border border-[var(--admin-card-border)] bg-[var(--admin-card)] p-6 shadow-2xl"
          >
            <div className="flex items-start justify-between gap-4">
              <h2
                id={dialogTitleId}
                className="text-lg font-bold text-[var(--admin-text)]"
              >
                {confirmAction.title}
              </h2>
              <button
                type="button"
                onClick={() => setConfirmAction(null)}
                disabled={isPending}
                aria-label="Cerrar confirmacion"
                className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md border border-[var(--admin-card-border)] text-[var(--admin-text-muted)] transition-colors hover:bg-[var(--admin-hover)] disabled:opacity-50"
              >
                <X size={16} aria-hidden="true" />
              </button>
            </div>
            <p className="mt-3 text-sm leading-6 text-[var(--admin-text-muted)]">
              {confirmAction.body}
            </p>
            <div className="mt-6 flex flex-wrap justify-end gap-2">
              <button
                type="button"
                onClick={() => setConfirmAction(null)}
                disabled={isPending}
                className="inline-flex items-center justify-center rounded-lg border border-[var(--admin-card-border)] px-4 py-2.5 text-xs font-semibold text-[var(--admin-text-muted)] transition-colors hover:bg-[var(--admin-hover)] disabled:opacity-50"
              >
                Volver
              </button>
              <button
                type="button"
                onClick={() => runAction(confirmAction.next)}
                disabled={isPending}
                className="inline-flex items-center justify-center gap-2 rounded-lg bg-[var(--admin-accent)] px-4 py-2.5 text-xs font-semibold text-white transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {isPending ? <Loader2 size={14} className="animate-spin" aria-hidden="true" /> : null}
                {isPending ? 'Actualizando...' : confirmAction.confirmLabel}
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  )
}
