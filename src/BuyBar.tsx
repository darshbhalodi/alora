import { useEffect, useState } from 'react'
import { useCart } from './cart'
import { fragrances, rupees, sizePrice, sizes } from './data'
import { useStore } from './store'

export default function BuyBar() {
  const mode = useStore((s) => s.mode); const sel = useStore((s) => s.sel); const set = useStore((s) => s.set)
  const add = useCart((s) => s.add)
  const [ml, setMl] = useState(50); const [qty, setQty] = useState(1)
  useEffect(() => { setQty(1) }, [sel])
  if (mode !== 'product') return null
  const f = fragrances[sel]
  return (
    <div className="buy">
      <div className="b-name"><b>{f.name}</b><i>{f.family}</i></div>
      <div className="sz">{sizes.map((s) => <button key={s.ml} className={s.ml === ml ? 'on' : ''} onClick={() => setMl(s.ml)}>{s.ml} ml</button>)}</div>
      <div className="qty"><button onClick={() => setQty(Math.max(1, qty - 1))} aria-label="Less">−</button><span>{qty}</span><button onClick={() => setQty(Math.min(10, qty + 1))} aria-label="More">+</button></div>
      <button className="b-add" onClick={() => { add(f.n, ml, qty); set({ drawer: true }) }}>Add to cart · {rupees(sizePrice(f.price, ml) * qty)}</button>
    </div>
  )
}
