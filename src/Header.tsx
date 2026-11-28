import { useEffect } from 'react'
import { countOf, useCart } from './cart'
import { useStore } from './store'

export default function Header() {
  const { mode, page, menu, set } = useStore()
  const count = useCart((s) => countOf(s.lines))
  const on = (p: string) => (mode === 'page' && page === p ? ' on' : '')
  useEffect(() => {
    const k = (e: KeyboardEvent) => { if (e.key === 'Escape') set({ menu: false, drawer: false, hire: false }) }
    window.addEventListener('keydown', k); return () => window.removeEventListener('keydown', k)
  }, [set])
  return (
    <>
      <header className="bar">
        <nav className="links">
          <a className={'pl' + on('shop')} href="#/shop">Shop</a>
          <a className={'pl' + on('contact')} href="#/contact">Contact</a>
          <button className="pl hire" onClick={() => set({ hire: true })}>Hire me</button>
        </nav>
        <a className="logo" href="#/">ALORA<em>Parfums</em></a>
        <div className="right">
          <button className="menu" onClick={() => set({ menu: true })}>Menu</button>
          <button className="cart" aria-label={`Cart, ${count} items`} onClick={() => set({ drawer: true })}>{count}</button>
        </div>
      </header>
      <div className={'ov' + (menu ? ' open' : '')} aria-hidden={!menu}>
        <button className="ov-x" onClick={() => set({ menu: false })}>Close ✕</button>
        <a href="#/"><em>The</em> collection</a>
        <a href="#/shop">Shop</a>
        <a href="#/contact">Contact</a>
        <button className="ov-a" onClick={() => set({ menu: false, hire: true })}>Hire <em>me</em></button>
        <button className="ov-a" onClick={() => set({ menu: false, drawer: true })}>Cart <em>({count})</em></button>
      </div>
    </>
  )
}
