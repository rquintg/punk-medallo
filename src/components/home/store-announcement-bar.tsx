'use client'

import Link from 'next/link'
import { useState, useSyncExternalStore } from 'react'
import { ArrowUpRight, ShoppingBag, X } from 'lucide-react'
import { storeAnnouncement } from '@/features/tienda/announcement'

const STORAGE_KEY = 'punk-store-announcement-dismissed'
const CHANGE_EVENT = 'punk-store-announcement-change'

function storageKey(): string {
  return `${STORAGE_KEY}:${storeAnnouncement.campaign}`
}

function subscribe(callback: () => void) {
  window.addEventListener('storage', callback)
  window.addEventListener(CHANGE_EVENT, callback)

  return () => {
    window.removeEventListener('storage', callback)
    window.removeEventListener(CHANGE_EVENT, callback)
  }
}

function getSnapshot(): boolean {
  try {
    const raw = window.localStorage.getItem(storageKey())
    if (!raw) return false

    const parsed: unknown = JSON.parse(raw)
    if (typeof parsed !== 'object' || parsed === null || !('at' in parsed)) {
      return false
    }

    const at = (parsed as { at?: unknown }).at
    if (typeof at !== 'number') return false

    return Date.now() - at < storeAnnouncement.dismissDays * 86_400_000
  } catch {
    return false
  }
}

function getServerSnapshot(): boolean {
  return false
}

interface StoreAnnouncementBarProps {
  visible: boolean
  tiendaActiva: boolean
}

export default function StoreAnnouncementBar({
  visible,
  tiendaActiva,
}: StoreAnnouncementBarProps) {
  const storedDismissed = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot)
  const [dismissedLocally, setDismissedLocally] = useState(false)
  const dismissed = storedDismissed || dismissedLocally

  if (!tiendaActiva || !storeAnnouncement.enabled || dismissed) {
    return null
  }

  function dismiss() {
    setDismissedLocally(true)
    try {
      window.localStorage.setItem(storageKey(), JSON.stringify({ at: Date.now() }))
      window.dispatchEvent(new Event(CHANGE_EVENT))
    } catch {
      // Sin persistencia, el aviso se oculta solo en esta visita.
    }
  }

  return (
    <div
      className={`overflow-hidden bg-primary text-white motion-safe:transition-[max-height] motion-safe:duration-300 ${
        visible ? 'max-h-12' : 'max-h-0'
      }`}
      aria-hidden={!visible}
    >
      <div className="mx-auto flex h-9 max-w-7xl items-center justify-between gap-4 px-4">
        <Link
          href={storeAnnouncement.href}
          tabIndex={visible ? undefined : -1}
          className="group flex min-w-0 items-center gap-2 text-[10px] font-bold uppercase tracking-[0.16em]"
        >
          <ShoppingBag size={14} className="shrink-0" aria-hidden="true" />
          <span className="truncate">{storeAnnouncement.text}</span>
          <span className="hidden shrink-0 items-center gap-1 sm:inline-flex">
            <span className="opacity-60">·</span>
            {storeAnnouncement.cta}
            <ArrowUpRight
              size={12}
              className="motion-safe:transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
              aria-hidden="true"
            />
          </span>
        </Link>
        <button
          type="button"
          onClick={dismiss}
          tabIndex={visible ? undefined : -1}
          aria-label="Cerrar anuncio de tienda"
          className="flex h-9 w-9 shrink-0 items-center justify-center text-white/70 transition-colors hover:text-white"
        >
          <X size={14} aria-hidden="true" />
        </button>
      </div>
    </div>
  )
}
