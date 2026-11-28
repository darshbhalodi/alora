import { shippingFor, subtotalOf, unitPrice, useCart, validLines } from './cart'
import { fragrances, rupees, shop } from './data'
import { useStore } from './store'
import Bottle3DView from './Bottle3DView'

export default function CartDrawer() {
  const open = useStore((s) => s.drawer); const set = useStore((s) => s.set)
  const { lines, setQty, remove } = useCart()
  const items = validLines(lines)
  const sub = subtotalOf(items); const ship = shippingFor(sub)
  const toGo = shop.freeShipAbove - sub
  return (
    <>
      <div className={'scrim' + (open ? ' open' : '')} onClick={() => set({ drawer: false })} />
      <aside className={'drawer' + (open ? ' open' : '')} aria-hidden={!open} aria-label="Cart">
        <div className="d-head"><b>Your cart</b><button onClick={() => set({ drawer: false })} aria-label="Close cart">✕</button></div>
        {items.length === 0 ? (
          <div className="d-empty"><em>Nothing here yet.</em><p>Seven extraits are waiting for you.</p><a className="btn" href="#/shop" onClick={() => set({ drawer: false })}>Browse the shop</a></div>
        ) : (
          <>
            <div className="d-list" data-lenis-prevent>
              {items.map((l) => { const f = fragrances[l.n - 1]; return (
                <div className="d-line" key={l.n + '-' + l.ml}>
                  <div className="d-img" style={{ ['--mood' as string]: f.mood }}>
                    <Bottle3DView index={f.n - 1} autoRotate />
                  </div>
                  <div className="d-mid"><b>{f.name}</b><i>{l.ml} ml · {f.family}</i>
                    <div className="qty"><button onClick={() => setQty(l.n, l.ml, l.qty - 1)} aria-label="Less">−</button><span>{l.qty}</span><button onClick={() => setQty(l.n, l.ml, l.qty + 1)} aria-label="More">+</button></div></div>
                  <div className="d-end"><u>{rupees(unitPrice(l) * l.qty)}</u><button onClick={() => remove(l.n, l.ml)}>Remove</button></div>
                </div>) })}
            </div>
            <div className="d-foot">
              <p className="ship">{ship === 0 ? 'Free shipping on this order ✦' : `Add ${rupees(toGo)} more for free shipping`}</p>
              <div className="row"><span>Subtotal</span><b>{rupees(sub)}</b></div>
              <div className="row"><span>Shipping</span><b>{ship === 0 ? 'Free' : rupees(ship)}</b></div>
              <a className="btn" href="#/checkout">Checkout · {rupees(sub + ship)}</a>
            </div>
          </>
        )}
      </aside>
    </>
  )
}
