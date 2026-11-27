export const ORDER_TRANSITIONS: Record<string, readonly string[]> = {
  pendiente: ['aprobado', 'rechazado'],
  aprobado: ['preparando', 'cancelado'],
  preparando: ['enviado'],
  enviado: ['entregado'],
  entregado: [],
  rechazado: [],
  cancelado: [],
  anulado: [],
  error: [],
}

export function getOrderTransitions(estado: string): readonly string[] {
  return ORDER_TRANSITIONS[estado.toLowerCase()] ?? []
}
