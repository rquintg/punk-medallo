import type { ReactNode } from 'react'

export const accountSubmitClass =
  'inline-flex items-center justify-center gap-2 rounded-lg bg-red-600 px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-50'

export function FormAlert({
  tone = 'error',
  children,
}: {
  tone?: 'error' | 'success'
  children: ReactNode
}) {
  const className =
    tone === 'success'
      ? 'border-emerald-900/60 bg-emerald-950/30 text-emerald-400'
      : 'border-red-900/60 bg-red-950/30 text-red-400'

  return (
    <p className={`rounded-lg border px-3 py-2 text-sm leading-6 ${className}`}>
      {children}
    </p>
  )
}

interface FormFieldProps {
  id: string
  name: string
  label: string
  type?: string
  required?: boolean
  autoComplete?: string
  placeholder?: string
  hint?: string
  minLength?: number
  defaultValue?: string
  inputMode?: 'text' | 'numeric' | 'tel' | 'email'
  maxLength?: number
}

export function FormField({
  id,
  name,
  label,
  type = 'text',
  required,
  autoComplete,
  placeholder,
  hint,
  minLength,
  defaultValue,
  inputMode,
  maxLength,
}: FormFieldProps) {
  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block text-sm text-neutral-300">
        {label}
      </label>
      <input
        id={id}
        name={name}
        type={type}
        required={required}
        autoComplete={autoComplete}
        placeholder={placeholder}
        minLength={minLength}
        defaultValue={defaultValue}
        inputMode={inputMode}
        maxLength={maxLength}
        className="w-full rounded-lg border border-neutral-700 bg-neutral-900 px-4 py-2.5 text-sm text-white placeholder-neutral-500 outline-none transition-colors focus:border-red-600"
      />
      {hint && <p className="mt-1 text-xs leading-5 text-neutral-500">{hint}</p>}
    </div>
  )
}
