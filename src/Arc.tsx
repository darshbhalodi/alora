import { ReactNode, useEffect, useRef } from 'react'
import gsap from 'gsap'

// Draggable arc with momentum. Cards are placed by d = i - offset.
export default function Arc({ n, render, spacing = 300, start = 0, className = '' }:
  { n: number; render: (i: number) => ReactNode; spacing?: number; start?: number; className?: string }) {
  const root = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const el = root.current!; const cards = [...el.querySelectorAll<HTMLElement>('.arc-card')]
    let o = start, v = 0, down = false, lastX = 0, moved = 0
    const place = () => {
      cards.forEach((c, i) => {
        const d = i - o, a = Math.abs(d)
        c.style.transform = `translate(-50%,-50%) translateX(${d * spacing}px) translateY(${d * d * 10}px) rotateY(${-d * 16}deg) rotateZ(${d * 2.2}deg) scale(${Math.max(0.6, 1 - a * 0.1)})`
        c.style.zIndex = String(100 - Math.round(a * 10)); c.style.opacity = String(a > 4.6 ? 0 : 1)
      })
    }
    const tick = () => { if (!down) { o += v; v *= 0.93; if (Math.abs(v) < 0.0004) v = 0 } o = Math.max(0, Math.min(n - 1, o)); place() }
    const pd = (e: PointerEvent) => { down = true; moved = 0; lastX = e.clientX; v = 0 }
    const pm = (e: PointerEvent) => { if (!down) return; const dx = e.clientX - lastX; lastX = e.clientX; moved += Math.abs(dx); o -= dx / spacing; v = -dx / spacing }
    const pu = () => { down = false }
    const click = (e: MouseEvent) => { if (moved > 6) e.stopPropagation() }
    el.addEventListener('pointerdown', pd); window.addEventListener('pointermove', pm); window.addEventListener('pointerup', pu); el.addEventListener('click', click, true)
    gsap.ticker.add(tick)
    return () => { gsap.ticker.remove(tick); el.removeEventListener('pointerdown', pd); window.removeEventListener('pointermove', pm); window.removeEventListener('pointerup', pu); el.removeEventListener('click', click, true) }
  }, [n, spacing, start])
  return <div ref={root} className={`arc ${className}`}>{Array.from({ length: n }, (_, i) => <div className="arc-card" key={i}>{render(i)}</div>)}</div>
}
