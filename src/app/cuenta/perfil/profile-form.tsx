'use client'

import Image from 'next/image'
import { useActionState, useRef, useState } from 'react'
import { Camera, Loader2, Save, Trash2 } from 'lucide-react'
import CiudadDepartamentoSelect from '@/components/tienda/ciudad-departamento-select'
import { formatearTelefonoCo } from '@/lib/telefono'
import {
  actualizarPerfilCuenta,
  eliminarAvatarCuenta,
  type ProfileActionState,
} from './actions'

interface ProfileFormProps {
  email: string
  rol: string
  initial: {
    nombre: string
    telefono: string
    direccion: string
    ciudad: string
    departamento: string
    barrio: string
    avatarUrl: string | null
  }
}

const initialState: ProfileActionState = { error: null, success: false }

const ROL_LABEL: Record<string, string> = {
  super_admin: 'Super admin',
  admin: 'Admin',
  publicador: 'Publicador',
  user: 'Cliente',
}

export default function ProfileForm({ email, rol, initial }: ProfileFormProps) {
  const [state, formAction, pending] = useActionState(
    actualizarPerfilCuenta,
    initialState,
  )
  const [departamento, setDepartamento] = useState(initial.departamento)
  const [ciudad, setCiudad] = useState(initial.ciudad)
  const [avatarName, setAvatarName] = useState('')
  const fileRef = useRef<HTMLInputElement>(null)

  return (
    <div className="mt-6 space-y-5">
      <div className="rounded-xl border border-neutral-800 bg-surface p-5 sm:p-6">
        <div className="flex flex-wrap items-center gap-4">
          {initial.avatarUrl ? (
            <Image
              src={initial.avatarUrl}
              alt="Tu avatar"
              width={72}
              height={72}
              unoptimized
              className="h-[72px] w-[72px] rounded-full border border-neutral-700 object-cover"
            />
          ) : (
            <span className="flex h-[72px] w-[72px] items-center justify-center rounded-full bg-primary/15 text-xl font-bold text-primary">
              {(initial.nombre || email).slice(0, 1).toUpperCase()}
            </span>
          )}

          <div className="min-w-0 flex-1">
            <p className="text-sm font-semibold text-white">Foto de perfil</p>
            <p className="mt-1 text-xs leading-5 text-neutral-500">
              PNG, JPG, WEBP o AVIF. Maximo 10 MB.
            </p>
            <div className="mt-3 flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => fileRef.current?.click()}
                className="inline-flex items-center gap-2 rounded-lg border border-neutral-700 px-3 py-2 text-xs font-semibold text-neutral-300 transition-colors hover:border-primary hover:text-white"
              >
                <Camera size={14} aria-hidden="true" />
                Elegir imagen
              </button>
              {avatarName && (
                <span className="max-w-[180px] truncate text-xs text-neutral-500">
                  {avatarName}
                </span>
              )}
              {initial.avatarUrl && (
                <form action={eliminarAvatarCuenta}>
                  <button
                    type="submit"
                    className="inline-flex items-center gap-2 rounded-lg border border-red-900/60 px-3 py-2 text-xs font-semibold text-red-400 transition-colors hover:bg-red-950/40"
                  >
                    <Trash2 size={14} aria-hidden="true" />
                    Quitar
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>

        <div className="mt-4 grid grid-cols-1 gap-3 text-sm sm:grid-cols-2">
          <div>
            <span className="text-neutral-500">Correo:</span>{' '}
            <span className="text-neutral-300">{email}</span>
          </div>
          <div>
            <span className="text-neutral-500">Rol:</span>{' '}
            <span className="text-neutral-300">{ROL_LABEL[rol] ?? 'Cliente'}</span>
          </div>
        </div>
      </div>

      <form
        action={formAction}
        encType="multipart/form-data"
        className="space-y-5 rounded-xl border border-neutral-800 bg-surface p-5 sm:p-6"
      >
        <input
          ref={fileRef}
          type="file"
          name="avatar"
          accept="image/png,image/jpeg,image/webp,image/avif"
          className="hidden"
          onChange={(event) => setAvatarName(event.target.files?.[0]?.name ?? '')}
        />

        {state.error && (
          <p className="rounded-lg border border-red-900/60 bg-red-950/30 px-3 py-2 text-sm text-red-400">
            {state.error}
          </p>
        )}
        {state.success && (
          <p className="rounded-lg border border-emerald-900/60 bg-emerald-950/30 px-3 py-2 text-sm text-emerald-400">
            {state.message ?? 'Perfil actualizado.'}
          </p>
        )}

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="nombre" className="mb-1.5 block text-sm text-neutral-300">
              Nombre completo *
            </label>
            <input
              id="nombre"
              name="nombre"
              required
              minLength={2}
              maxLength={80}
              defaultValue={initial.nombre}
              autoComplete="name"
              className="w-full rounded-lg border border-neutral-700 bg-neutral-900 px-4 py-2.5 text-sm text-white outline-none transition-colors focus:border-red-600"
            />
          </div>

          <div>
            <label htmlFor="telefono" className="mb-1.5 block text-sm text-neutral-300">
              Celular
            </label>
            <input
              id="telefono"
              name="telefono"
              type="tel"
              defaultValue={formatearTelefonoCo(initial.telefono)}
              onBlur={(event) => {
                event.currentTarget.value = formatearTelefonoCo(event.currentTarget.value)
              }}
              placeholder="300 123 4567"
              autoComplete="tel"
              className="w-full rounded-lg border border-neutral-700 bg-neutral-900 px-4 py-2.5 text-sm text-white placeholder-neutral-500 outline-none transition-colors focus:border-red-600"
            />
          </div>
        </div>

        <CiudadDepartamentoSelect
          departamento={departamento}
          ciudad={ciudad}
          onDepartamentoChange={(value) => {
            setDepartamento(value)
            setCiudad('')
          }}
          onCiudadChange={setCiudad}
        />
        <input type="hidden" name="departamento" value={departamento} />
        <input type="hidden" name="ciudad" value={ciudad} />

        <div>
          <label htmlFor="direccion" className="mb-1.5 block text-sm text-neutral-300">
            Direccion
          </label>
          <input
            id="direccion"
            name="direccion"
            maxLength={200}
            defaultValue={initial.direccion}
            placeholder="Cra 1 # 2-3"
            autoComplete="street-address"
            className="w-full rounded-lg border border-neutral-700 bg-neutral-900 px-4 py-2.5 text-sm text-white placeholder-neutral-500 outline-none transition-colors focus:border-red-600"
          />
        </div>

        <div>
          <label htmlFor="barrio" className="mb-1.5 block text-sm text-neutral-300">
            Barrio
          </label>
          <input
            id="barrio"
            name="barrio"
            maxLength={80}
            defaultValue={initial.barrio}
            placeholder="Opcional"
            className="w-full rounded-lg border border-neutral-700 bg-neutral-900 px-4 py-2.5 text-sm text-white placeholder-neutral-500 outline-none transition-colors focus:border-red-600"
          />
        </div>

        <button
          type="submit"
          disabled={pending}
          className="inline-flex items-center gap-2 rounded-lg bg-red-600 px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {pending ? (
            <Loader2 size={16} className="animate-spin" aria-hidden="true" />
          ) : (
            <Save size={16} aria-hidden="true" />
          )}
          {pending ? 'Guardando...' : 'Guardar cambios'}
        </button>
      </form>
    </div>
  )
}
