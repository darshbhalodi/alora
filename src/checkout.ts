import { Line, shippingFor, subtotalOf, validLines } from './cart'

export interface Customer { name: string; email: string; phone: string; address: string; city: string; state: string; pin: string }
export type Pay = 'upi' | 'card' | 'cod'
export interface Order { id: string; at: string; lines: Line[]; subtotal: number; shipping: number; total: number; customer: Customer; pay: Pay }

/**
 * DEMO checkout. This is the single seam to replace with a real backend:
 *   1. POST /api/orders  (server recomputes prices from its own product list)
 *   2. open Razorpay Checkout with the returned order id
 *   3. POST /api/orders/verify  (server verifies the payment signature)
 * Nothing here charges money.
 */
export async function placeOrder(lines: Line[], customer: Customer, pay: Pay): Promise<Order> {
  await new Promise((r) => setTimeout(r, 900))
  const ok = validLines(lines)
  const subtotal = subtotalOf(ok); const shipping = shippingFor(subtotal)
  const order: Order = { id: 'AL-' + Date.now().toString(36).toUpperCase().slice(-6), at: new Date().toISOString(), lines: ok, subtotal, shipping, total: subtotal + shipping, customer, pay }
  try { localStorage.setItem('alora-last-order', JSON.stringify(order)) } catch { /* storage unavailable */ }
  return order
}
export function lastOrder(): Order | null {
  try { return JSON.parse(localStorage.getItem('alora-last-order') || 'null') } catch { return null }
}
