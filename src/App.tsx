import { Suspense, useEffect, useRef, useState } from 'react'
import Lenis from 'lenis'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import Home from './Home'
import Product from './Product'
import { useStore } from './store'
import Header from './Header'
import Pages from './Pages'
import CartDrawer from './CartDrawer'
import HireModal from './HireModal'
import BuyBar from './BuyBar'
import Scene, { Luxury3DLoader } from './Scene'
import { initRouting } from './nav'

gsap.registerPlugin(ScrollTrigger)

function Intro({ done }: { done: () => void }) {
  const [p, setP] = useState(0)
  const hold = useRef(false)
  const gone = useRef(false)

  useEffect(() => {
    const id = setInterval(() => {
      if (gone.current) return
      setP((v) => {
        const n = hold.current ? Math.min(1, v + 0.03) : Math.max(0, v - 0.015)
        if (n >= 1 && !gone.current) {
          gone.current = true
          setTimeout(done, 10)
        }
        return n
      })
    }, 16)
    return () => clearInterval(id)
  }, [done])

  return (
    <div
      className="intro"
      style={{ opacity: p >= 1 ? 0 : 1, pointerEvents: p >= 1 ? 'none' : 'auto' }}
      onPointerDown={() => (hold.current = true)}
      onPointerUp={() => (hold.current = false)}
      onPointerLeave={() => (hold.current = false)}
      onClick={() => {
        if (!gone.current) {
          gone.current = true
          setP(1)
          done()
        }
      }}
    >
      <div className="mist" style={{ transform: `scale(${0.2 + p * 3})`, opacity: p }} />
      <div className="intro-logo">
        ALORA<em>Parfums</em>
      </div>
      <p>Press and hold to spray</p>
      <i style={{ width: `${p * 160}px` }} />
    </div>
  )
}

export default function App() {
  const mode = useStore((s) => s.mode)
  const set = useStore((s) => s.set)
  const ready = useStore((s) => s.ready)
  const lenis = useRef<Lenis | null>(null)
  const pill = useRef<HTMLDivElement>(null)

  useEffect(() => {
    // one clock: lenis + ScrollTrigger + 3D all advance from gsap.ticker
    const l = new Lenis({ autoRaf: false })
    lenis.current = l
    l.on('scroll', ScrollTrigger.update)
    const tick = (t: number) => {
      l.raf(t * 1000)
      document.documentElement.style.setProperty('--vel', String(Math.max(-30, Math.min(30, l.velocity))))
    }
    gsap.ticker.add(tick)
    gsap.ticker.lagSmoothing(0)

    const mv = (e: PointerEvent) => {
      if (pill.current) pill.current.style.transform = `translate(${e.clientX + 16}px,${e.clientY + 16}px)`
    }
    window.addEventListener('pointermove', mv)

    return () => {
      gsap.ticker.remove(tick)
      l.destroy()
      window.removeEventListener('pointermove', mv)
    }
  }, [])

  useEffect(() => initRouting(), [])

  useEffect(() => {
    document.body.style.overflow = mode === 'home' ? 'hidden' : ''
    mode === 'home' ? lenis.current?.stop() : lenis.current?.start()
    window.scrollTo(0, 0)
  }, [mode])

  return (
    <>
      <Header />
      <Scene />
      {mode === 'home' ? <Home /> : mode === 'product' ? <Product /> : <Pages />}
      <BuyBar />
      <CartDrawer />
      <HireModal />
      <div ref={pill} className="pill">
        View
      </div>
      {!ready && <Intro done={() => set({ ready: true })} />}
    </>
  )
}
