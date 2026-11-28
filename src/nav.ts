import { fragrances } from './data'
import { backHome, enterProduct } from './Scene'
import { Page, useStore } from './store'

const pages: Page[] = ['shop', 'contact', 'checkout', 'success']
const titles: Record<string, string> = { shop: 'Shop', contact: 'Contact', checkout: 'Checkout', success: 'Order placed' }

// Tiny hash router: #/  #/p/3  #/shop  #/contact  #/checkout  #/success
function apply() {
  const h = location.hash.replace(/^#/, '') || '/'
  const st = useStore.getState()
  st.set({ menu: false, drawer: false })
  const m = h.match(/^\/p\/(\d+)$/)
  if (m) {
    const i = Number(m[1]) - 1
    if (fragrances[i]) { document.title = `${fragrances[i].name} — ALORA`; if (!(st.mode === 'product' && st.sel === i)) enterProduct(i); return }
  }
  const page = h.slice(1) as Page
  if (pages.includes(page)) { document.title = `${titles[page]} — ALORA`; st.set({ mode: 'page', page }); return }
  document.title = 'ALORA — Parfums'
  if (st.mode !== 'home') backHome()
}
export const go = (path: string) => { location.hash = path }
export function initRouting() {
  window.addEventListener('hashchange', apply)
  const h = location.hash.replace(/^#/, '')
  if (h && h !== '/') useStore.getState().set({ ready: true }) // deep link: skip the spray intro
  apply()
  return () => window.removeEventListener('hashchange', apply)
}
