import { useEffect } from 'react'
import { anim, useStore } from './store'
import { fragrances } from './data'
import { enterProduct } from './Scene'

const star = (() => {
  const p: string[] = []
  const N = 26
  for (let k = 0; k < N * 2; k++) {
    const r = k % 2 ? 470 : 560
    const a = (k / (N * 2)) * Math.PI * 2
    p.push(`${(Math.cos(a) * r).toFixed(1)},${(Math.sin(a) * r).toFixed(1)}`)
  }
  return p.join(' ')
})()

export default function Home() {
  const target = useStore((s) => s.target)
  const set = useStore((s) => s.set)
  const currentIdx = Math.max(0, Math.min(fragrances.length - 1, Math.round(target)))
  const f = fragrances[currentIdx]

  useEffect(() => {
    // wheel, drag and arrow keys all move the carousel offset
    const maxIdx = fragrances.length - 1
    const go = (d: number) => set({ target: Math.max(0, Math.min(maxIdx, Math.round(useStore.getState().target) + d)) })
    let acc = 0, dx0 = 0, down = false, base = 0

    const wheel = (e: WheelEvent) => {
      acc += e.deltaY + e.deltaX
      if (Math.abs(acc) > 80) {
        go(acc > 0 ? 1 : -1)
        acc = 0
      }
    }

    const key = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight') go(1)
      if (e.key === 'ArrowLeft') go(-1)
      if (e.key === 'Enter') enterProduct(Math.round(useStore.getState().target))
    }

    const pd = (e: PointerEvent) => {
      if ((e.target as HTMLElement)?.closest('button, a, .home-nav')) return
      down = true
      dx0 = e.clientX
      base = useStore.getState().target
      anim.drag = 0
    }

    const pm = (e: PointerEvent) => {
      if (!down) return
      const d = e.clientX - dx0
      anim.drag = Math.abs(d)
      set({ target: Math.max(0, Math.min(maxIdx, base - d / 220)) })
    }

    const pu = () => {
      if (!down) return
      down = false
      set({ target: Math.max(0, Math.min(maxIdx, Math.round(useStore.getState().target))) })
    }

    window.addEventListener('wheel', wheel, { passive: true })
    window.addEventListener('keydown', key)
    window.addEventListener('pointerdown', pd)
    window.addEventListener('pointermove', pm)
    window.addEventListener('pointerup', pu)

    return () => {
      window.removeEventListener('wheel', wheel)
      window.removeEventListener('keydown', key)
      window.removeEventListener('pointerdown', pd)
      window.removeEventListener('pointermove', pm)
      window.removeEventListener('pointerup', pu)
    }
  }, [set])

  return (
    <section className="home" style={{ ['--mood' as string]: f.mood }}>
      <svg className="seal" viewBox="-600 -600 1200 1200" aria-hidden>
        <defs>
          <path id="ring" d="M -420 0 A 420 420 0 1 1 420 0 A 420 420 0 1 1 -420 0" />
        </defs>
        <polygon points={star} fill="var(--oxblood)" />
        <circle r="400" fill="none" stroke="var(--gold)" strokeOpacity=".5" />
        <g style={{ transform: `rotate(${-target * (360 / fragrances.length) - 90}deg)`, transition: 'transform 1s cubic-bezier(.2,.8,.2,1)' }}>
          <text className="ring-text">
            <textPath href="#ring" startOffset="0">
              WE WAIT · WE REMEMBER · WE DISTILL · WE MACERATE ·{' '}
            </textPath>
          </text>
        </g>
      </svg>

      {/* 3D stage click / cursor target overlays */}
      <div className="home-stage" style={{ pointerEvents: 'none' }}>
        {fragrances.map((item, i) => {
          const d = i - target
          const a = Math.abs(d)
          if (a > 4.5) return null
          const hx = d * 220
          const hy = -d * 90 + 20 + d * d * 3

          return (
            <div
              key={item.n}
              className={`home-bottle-item ${Math.abs(d) < 0.5 ? 'is-active' : ''}`}
              style={{
                transform: `translate(-50%, -50%) translate3d(${hx}px, ${hy}px, 0)`,
                width: '180px',
                height: '320px',
                pointerEvents: 'auto',
                cursor: 'pointer',
              }}
              onClick={() => {
                if (Math.abs(d) < 0.5) enterProduct(i)
                else set({ target: i })
              }}
              onPointerOver={() => (document.body.dataset.cursor = 'view')}
              onPointerOut={() => delete document.body.dataset.cursor}
            />
          )
        })}
      </div>

      <div className="home-copy">
        <small>Collection N°1 · Haute Parfumerie</small>
        <h2>
          Seven extraits distilled<br />
          from bark, resin <em>&amp; skin.</em>
        </h2>
        <div className="dashes">
          {fragrances.map((x, i) => (
            <i
              key={x.n}
              className={i === currentIdx ? 'on' : ''}
              onClick={() => set({ target: i })}
              style={{ cursor: 'pointer' }}
            />
          ))}
        </div>
      </div>

      <div className="home-name">
        <small className="flacon-indicator">N° 0{f.n} / 0{fragrances.length}</small>
        <h1 key={f.name}>{f.name}</h1>
        <span>{f.family}</span>
        <div className="home-nav">
          <button
            aria-label="Previous"
            onClick={() => set({ target: Math.max(0, Math.round(target) - 1) })}
          >
            ←
          </button>
          <button
            aria-label="Next"
            onClick={() => set({ target: Math.min(fragrances.length - 1, Math.round(target) + 1) })}
          >
            →
          </button>
        </div>
      </div>
    </section>
  )
}
