import { ChangeEvent, FormEvent, useState } from 'react'
import { shippingFor, subtotalOf, unitPrice, useCart, validLines } from './cart'
import { Customer, Pay, lastOrder, placeOrder } from './checkout'
import { contact, fragrances, rupees, shop } from './data'
import { useStore } from './store'
import Bottle3DView from './Bottle3DView'

const Foot = () => {
  const set = useStore((s) => s.set)
  return (
    <footer className="pfoot">
      <div><b>ALORA</b><em>Parfums</em></div>
      <nav><a href="#/shop">Shop</a><a href="#/contact">Contact</a><button onClick={() => set({ hire: true })}>Hire me</button></nav>
      <small>© {new Date().getFullYear()} ALORA Parfums · Prices in ₹</small>
    </footer>
  )
}

function Shop() {
  const [fam, setFam] = useState('All'); const [sort, setSort] = useState('featured')
  const add = useCart((s) => s.add); const set = useStore((s) => s.set)
  const families = ['All', ...Array.from(new Set(fragrances.map((f) => f.family.split(' ')[0])))]
  let list = fragrances.filter((f) => fam === 'All' || f.family.startsWith(fam))
  if (sort === 'low') list = [...list].sort((a, b) => a.price - b.price)
  if (sort === 'high') list = [...list].sort((a, b) => b.price - a.price)
  return (
    <div className="wrap">
      <h1 className="ph"><b>THE</b> <em>shop</em></h1>
      <p className="lead">Seven extraits, distilled from bark, resin &amp; skin. Free shipping above {rupees(shop.freeShipAbove)}.</p>
      <div className="toolbar">
        <div className="fchips">{families.map((x) => <button key={x} className={x === fam ? 'on' : ''} onClick={() => setFam(x)}>{x}</button>)}</div>
        <select value={sort} onChange={(e) => setSort(e.target.value)} aria-label="Sort">
          <option value="featured">Featured</option><option value="low">Price: low to high</option><option value="high">Price: high to low</option>
        </select>
      </div>
      <div className="sgrid">
        {list.map((f) => (
          <article className="sp" key={f.n}>
            <a className="sp-img" href={`#/p/${f.n}`} style={{ ['--mood' as string]: f.mood }}>
              <Bottle3DView index={f.n - 1} autoRotate={false} />
              <span>N°{String(f.n).padStart(2, '0')}</span>
            </a>
            <div className="sp-info"><div><b>{f.name}</b><i>{f.family}</i></div><u>from {rupees(f.price)}</u></div>
            <button className="sp-add" onClick={() => { add(f.n, 50, 1); set({ drawer: true }) }}>Add to cart · 50 ml</button>
          </article>
        ))}
      </div>
    </div>
  )
}

function Contact() {
  const [f, setF] = useState({ name: '', email: '', message: '' }); const [sent, setSent] = useState(false)
  const on = (k: keyof typeof f) => (e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => setF({ ...f, [k]: e.target.value })
  const submit = (e: FormEvent) => {
    e.preventDefault()
    // no backend yet: this opens the visitor's mail app with the message filled in
    const body = encodeURIComponent(`${f.message}\n\n— ${f.name} (${f.email})`)
    window.location.href = `mailto:${contact.email}?subject=${encodeURIComponent('Message from ' + f.name)}&body=${body}`
    setSent(true)
  }
  return (
    <div className="wrap">
      <h1 className="ph"><b>SAY</b> <em>hello</em></h1>
      <div className="two">
        <form className="form" onSubmit={submit}>
          <label className="field">Name<input required value={f.name} onChange={on('name')} autoComplete="name" /></label>
          <label className="field">Email<input required type="email" value={f.email} onChange={on('email')} autoComplete="email" /></label>
          <label className="field">Message<textarea required rows={6} value={f.message} onChange={on('message')} /></label>
          <button className="btn" type="submit">Send message</button>
          {sent && <p className="ok">Your mail app should open with the message ready to send. If it didn’t, write to {contact.email}.</p>}
        </form>
        <aside className="info">
          <small>Email</small><p><a href={`mailto:${contact.email}`}>{contact.email}</a></p>
          <small>Phone</small><p><a href={`tel:${contact.phone.replace(/\s/g, '')}`}>{contact.phone}</a></p>
          <small>WhatsApp</small><p><a href={`https://wa.me/${contact.whatsapp}`} target="_blank" rel="noreferrer">Chat with us</a></p>
          <small>Studio</small><p>{contact.address}</p>
          <small>Hours</small><p>{contact.hours}</p>
        </aside>
      </div>
    </div>
  )
}

const empty: Customer = { name: '', email: '', phone: '', address: '', city: '', state: '', pin: '' }
function Checkout() {
  const lines = useCart((s) => s.lines); const clear = useCart((s) => s.clear)
  const [c, setC] = useState<Customer>(empty); const [pay, setPay] = useState<Pay>('upi')
  const [err, setErr] = useState<Partial<Record<keyof Customer, string>>>({}); const [busy, setBusy] = useState(false)
  const items = validLines(lines); const sub = subtotalOf(items); const ship = shippingFor(sub)
  const on = (k: keyof Customer) => (e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => setC({ ...c, [k]: e.target.value })
  if (!items.length) return (
    <div className="wrap"><h1 className="ph"><b>CHECK</b><em>out</em></h1><p className="lead">Your cart is empty.</p><a className="btn" href="#/shop">Browse the shop</a></div>
  )
  const submit = async (e: FormEvent) => {
    e.preventDefault()
    const x: typeof err = {}
    if (!c.name.trim()) x.name = 'Required'
    if (!/^\S+@\S+\.\S+$/.test(c.email)) x.email = 'Enter a valid email'
    if (!/^\d{10}$/.test(c.phone.replace(/\s/g, ''))) x.phone = 'Enter a 10-digit mobile number'
    if (!c.address.trim()) x.address = 'Required'
    if (!c.city.trim()) x.city = 'Required'
    if (!c.state.trim()) x.state = 'Required'
    if (!/^\d{6}$/.test(c.pin)) x.pin = 'Enter a 6-digit PIN code'
    setErr(x); if (Object.keys(x).length) return
    setBusy(true)
    await placeOrder(items, c, pay)
    clear(); location.hash = '/success'
  }
  const F = ({ k, label, type = 'text', ac }: { k: keyof Customer; label: string; type?: string; ac?: string }) => (
    <label className="field">{label}<input type={type} value={c[k]} onChange={on(k)} autoComplete={ac} />{err[k] && <span className="er">{err[k]}</span>}</label>
  )
  return (
    <div className="wrap">
      <h1 className="ph"><b>CHECK</b><em>out</em></h1>
      <form className="co" onSubmit={submit} noValidate>
        <div className="form">
          <small>Delivery</small>
          {F({ k: 'name', label: 'Full name', ac: 'name' })}
          <div className="r2">{F({ k: 'email', label: 'Email', type: 'email', ac: 'email' })}{F({ k: 'phone', label: 'Mobile', type: 'tel', ac: 'tel' })}</div>
          <label className="field">Address<textarea rows={3} value={c.address} onChange={on('address')} autoComplete="street-address" />{err.address && <span className="er">{err.address}</span>}</label>
          <div className="r3">{F({ k: 'city', label: 'City' })}{F({ k: 'state', label: 'State' })}{F({ k: 'pin', label: 'PIN code', ac: 'postal-code' })}</div>
          <small>Payment</small>
          <div className="pays">
            {([['upi', 'UPI'], ['card', 'Card / Netbanking'], ['cod', 'Cash on delivery']] as [Pay, string][]).map(([k, l]) =>
              <button type="button" key={k} className={pay === k ? 'on' : ''} onClick={() => setPay(k)}>{l}</button>)}
          </div>
          <p className="demo">Demo checkout — no payment is taken. Razorpay plugs in at this step.</p>
        </div>
        <aside className="sum">
          <small>Order summary</small>
          {items.map((l) => <div className="row" key={l.n + '-' + l.ml}><span>{fragrances[l.n - 1].name} · {l.ml} ml × {l.qty}</span><b>{rupees(unitPrice(l) * l.qty)}</b></div>)}
          <div className="row"><span>Subtotal</span><b>{rupees(sub)}</b></div>
          <div className="row"><span>Shipping</span><b>{ship === 0 ? 'Free' : rupees(ship)}</b></div>
          <div className="row tot"><span>Total</span><b>{rupees(sub + ship)}</b></div>
          <button className="btn" type="submit" disabled={busy}>{busy ? 'Placing order…' : `Place order · ${rupees(sub + ship)}`}</button>
        </aside>
      </form>
    </div>
  )
}

function Success() {
  const o = lastOrder()
  if (!o) return <div className="wrap"><h1 className="ph"><b>NO</b> <em>order</em></h1><a className="btn" href="#/shop">Browse the shop</a></div>
  return (
    <div className="wrap ok-page">
      <h1 className="ph"><b>THANK</b> <em>you</em></h1>
      <p className="lead">Order <b>{o.id}</b> is confirmed. A confirmation will be sent to {o.customer.email}.</p>
      <div className="sum">
        {o.lines.map((l) => <div className="row" key={l.n + '-' + l.ml}><span>{fragrances[l.n - 1]?.name} · {l.ml} ml × {l.qty}</span><b>{rupees(unitPrice(l) * l.qty)}</b></div>)}
        <div className="row tot"><span>Total ({o.pay === 'cod' ? 'pay on delivery' : o.pay.toUpperCase()})</span><b>{rupees(o.total)}</b></div>
        <p className="ship">Delivering to {o.customer.address}, {o.customer.city}, {o.customer.state} {o.customer.pin}</p>
      </div>
      <a className="btn" href="#/shop">Continue shopping</a>
    </div>
  )
}

export default function Pages() {
  const page = useStore((s) => s.page)
  return (
    <main className="page">
      {page === 'shop' && <Shop />}{page === 'contact' && <Contact />}{page === 'checkout' && <Checkout />}{page === 'success' && <Success />}
      <Foot />
    </main>
  )
}
