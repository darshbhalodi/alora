import { hire } from './data'
import { useStore } from './store'

export default function HireModal() {
  const open = useStore((s) => s.hire); const set = useStore((s) => s.set)
  return (
    <div className={'modal' + (open ? ' open' : '')} aria-hidden={!open} onClick={() => set({ hire: false })}>
      <div className="m-card" role="dialog" aria-label="Hire me" onClick={(e) => e.stopPropagation()} data-lenis-prevent>
        <button className="m-x" onClick={() => set({ hire: false })} aria-label="Close">✕</button>
        <small>Available for projects</small>
        <h2>Let’s build <em>yours.</em></h2>
        <p>{hire.pitch}</p>
        <ul>{hire.services.map((s) => <li key={s}>{s}</li>)}</ul>
        <div className="m-act">
          <a className="btn" href={`mailto:${hire.email}?subject=${encodeURIComponent('Project enquiry')}`}>Email me</a>
          <a className="btn ghost" href={`https://wa.me/${hire.whatsapp}`} target="_blank" rel="noreferrer">WhatsApp</a>
        </div>
      </div>
    </div>
  )
}
