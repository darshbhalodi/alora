import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { fragrances, shop, sizePrice } from './data'

export interface Line { n: number; ml: number; qty: number }
interface C {
  lines: Line[]
  add: (n: number, ml: number, qty?: number) => void
  setQty: (n: number, ml: number, qty: number) => void
  remove: (n: number, ml: number) => void
  clear: () => void
}
const MAX = 10
export const useCart = create<C>()(persist((set) => ({
  lines: [],
  add: (n, ml, qty = 1) => set((s) => {
    const hit = s.lines.find((l) => l.n === n && l.ml === ml)
    if (hit) return { lines: s.lines.map((l) => (l === hit ? { ...l, qty: Math.min(MAX, l.qty + qty) } : l)) }
    return { lines: [...s.lines, { n, ml, qty: Math.min(MAX, qty) }] }
  }),
  setQty: (n, ml, qty) => set((s) => ({ lines: s.lines.map((l) => (l.n === n && l.ml === ml ? { ...l, qty: Math.max(1, Math.min(MAX, qty)) } : l)) })),
  remove: (n, ml) => set((s) => ({ lines: s.lines.filter((l) => !(l.n === n && l.ml === ml)) })),
  clear: () => set({ lines: [] }),
}), { name: 'alora-cart' }))

// helpers (ignore stale lines whose product no longer exists)
export const validLines = (lines: Line[]) => lines.filter((l) => fragrances[l.n - 1])
export const unitPrice = (l: Line) => sizePrice(fragrances[l.n - 1].price, l.ml)
export const subtotalOf = (lines: Line[]) => validLines(lines).reduce((a, l) => a + unitPrice(l) * l.qty, 0)
export const countOf = (lines: Line[]) => validLines(lines).reduce((a, l) => a + l.qty, 0)
export const shippingFor = (sub: number) => (sub === 0 || sub >= shop.freeShipAbove ? 0 : shop.shipping)
