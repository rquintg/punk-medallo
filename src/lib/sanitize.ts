import { normalizarTelefonoCo } from './telefono'

export function sanitizeText(value: string): string {
  return value
    .replace(/<[^>]*>/g, '')
    .replace(/[<>]/g, '')
    .trim()
}

export function sanitizeShipping(shipping: {
  nombre: string
  email: string
  telefono: string
  direccion: string
  departamento: string
  ciudad: string
  barrio: string
  notas: string
}) {
  return {
    nombre: sanitizeText(shipping.nombre),
    email: shipping.email.trim().toLowerCase(),
    telefono: normalizarTelefonoCo(shipping.telefono),
    direccion: sanitizeText(shipping.direccion),
    departamento: sanitizeText(shipping.departamento),
    ciudad: sanitizeText(shipping.ciudad),
    barrio: sanitizeText(shipping.barrio),
    notas: sanitizeText(shipping.notas),
  }
}
