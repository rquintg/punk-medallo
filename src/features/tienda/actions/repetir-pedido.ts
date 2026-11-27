'use server'

import { getRepeatOrderItems } from '../services/repeat-order'

export async function repetirPedido(numeroPedido: string) {
  return getRepeatOrderItems(numeroPedido)
}
