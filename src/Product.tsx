import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import Arc from './Arc'
import { backHome, enterProduct } from './Scene'
import { useStore } from './store'
import { email, fragrances, heroPhotos, rupees, worn, wornTags } from './data'
import { go } from './nav'

gsap.registerPlugin(ScrollTrigger)

const Marquee = ({ text }: { text: string }) => (
  <div className="marquee">
    <span>{Array(6).fill(`✦ ${text} `).join('')}</span>
  </div>
)

export default function Product() {
  const sel = useStore((s) => s.sel)
  const safeIdx = Math.max(0, Math.min(fragrances.length - 1, sel))
  const f = fragrances[safeIdx]
  const root = useRef<HTMLDivElement>(null)
  const tunnel = useRef<HTMLDivElement>(null)
  const ring = useRef<SVGGElement>(null)
  const [tag, setTag] = useState('All')
  const [copied, setCopied] = useState(false)
  const [first, ...rest] = f.name.split(' ')

  useLayoutEffect(() => {
    const ctx = gsap.context(() => {
      // Connect overall page scroll to Zustand for 3D camera & bottle movement
      ScrollTrigger.create({
        trigger: root.current,
        start: 'top top',
        end: 'bottom bottom',
        onUpdate: (st) => {
          useStore.getState().set({ scrollProgress: st.progress })
        },
      })

      // Story section: words flip up on scroll & bottle rotates 360 to reveal facets
      gsap.utils.toArray<HTMLElement>('.story-word').forEach((w, i) =>
        gsap.fromTo(
          w,
          { rotateX: -90, y: 80, opacity: 0 },
          {
            rotateX: 0,
            y: 0,
            opacity: 1,
            ease: 'power2.out',
            scrollTrigger: {
              trigger: '#story',
              start: `${5 + i * 11}% top`,
              end: `${5 + i * 11 + 10}% top`,
              scrub: true,
            },
          }
        )
      )

      ScrollTrigger.create({
        trigger: '#story',
        start: 'top bottom',
        end: 'bottom top',
        onUpdate: (st) => {
          useStore.getState().set({ storyProgress: st.progress })
        },
      })

      // hero title bursts apart on scroll
      gsap.to('.burst b', {
        y: (i) => (i % 2 ? 140 : -90),
        x: (i) => (i - 2) * 40,
        rotate: (i) => (i - 2) * 8,
        opacity: 0.15,
        ease: 'none',
        scrollTrigger: {
          trigger: '.p-hero',
          start: 'top top',
          end: 'bottom top',
          scrub: true,
        },
      })

      // tunnel: words fly past along z
      const words = gsap.utils.toArray<HTMLElement>('.tw')
      ScrollTrigger.create({
        trigger: tunnel.current,
        start: 'top top',
        end: 'bottom bottom',
        scrub: true,
        onUpdate: (st) => {
          words.forEach((w, k) => {
            const z = -k * 650 + st.progress * (words.length * 650 + 500) - 200
            const o = Math.max(0, Math.min(1, 1 - Math.abs(z + 300) / 1300))
            const side = k % 2 ? 1 : -1
            w.style.transform = `translate3d(${side * (26 - Math.min(0, z) / 60)}vw, ${(k % 3 - 1) * 14}vh, ${z}px) rotate(${side * -4}deg)`
            w.style.opacity = String(o)
          })
        },
      })

      // composition: ring rotates with scroll
      gsap.to(ring.current, {
        rotation: 200,
        svgOrigin: '0 0',
        ease: 'none',
        scrollTrigger: {
          trigger: '.comp',
          start: 'top bottom',
          end: 'bottom top',
          scrub: true,
        },
      })

      // Hide 3D bottle when scrolling past the 3D showcase (.comp)
      ScrollTrigger.create({
        trigger: '.comp',
        start: 'bottom 70%',
        onEnter: () => useStore.getState().set({ bottleVisible: false }),
        onLeaveBack: () => useStore.getState().set({ bottleVisible: true }),
      })
    }, root)

    return () => ctx.revert()
  }, [f.n])

  useEffect(() => {
    useStore.getState().set({ bottleVisible: true })
    window.scrollTo(0, 0)
  }, [f.n])

  const photos = worn.filter((p) => tag === 'All' || p.tag === tag)


  return (
    <div ref={root} className="product" style={{ ['--mood' as string]: f.mood }}>
      <section className="p-hero">
        <div className="p-title">
          <small>N° 0{f.n} / 0{fragrances.length}</small>
          <h1 className="burst">
            {first.toUpperCase().split('').map((c, i) => (
              <b key={i}>{c}</b>
            ))}
          </h1>
          <h1 className="p-italic">
            <em>{rest.join(' ') || ''}</em>
          </h1>
          <p className="fam">{f.family}</p>
          <p className="tag">
            <em>{f.tagline}</em>
          </p>
          <p className="sub">{f.blurb}</p>
          <p className="notes">{[f.top[0], f.heart[0], f.base[0]].join(' + ')}</p>

          {/* Interactive Fragrance Selector */}
          <div className="fragrance-selector">
            <span className="fs-label">Switch Fragrance:</span>
            <div className="fs-pills">
              {fragrances.map((item, idx) => (
                <button
                  key={item.id}
                  className={`fs-pill ${idx === safeIdx ? 'active' : ''}`}
                  onClick={() => enterProduct(idx)}
                  title={item.name}
                >
                  0{item.n}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Center: 3D interactive bottle stage on plinth */}
        <div className="p-hero-bottle-wrap">
          <div className="p-3d-hint">
            <span className="p-3d-icon">✦</span>
            <span>Drag 360° to inspect 3D flacon</span>
          </div>
        </div>

        <div className="plinth" />

        {/* Right side lockup: Polaroids & Collection Gallery preview cards */}
        <div className="p-hero-right">
          {heroPhotos.map((h, k) => (
            <div key={h.src} className={`polaroid pl${k + 1}`}>
              <div
                style={{
                  backgroundImage: `url(${h.src}), linear-gradient(160deg,#5a3b46,#1a1112)`,
                }}
              />
              <em>{h.title}</em>
            </div>
          ))}

          <div className="p-hero-gallery">
            <div className="p-mini-cards">
              {worn.slice(0, 3).map((w, idx) => (
                <div key={w.title} className={`p-mini-card ${idx === 0 ? 'has-bottle' : ''}`}>
                  <span className="p-mini-tag">{w.tag}</span>
                  <em className="p-mini-title">{w.title}</em>
                  <small className="p-mini-sub">ARCHIVE COLLECTION · GRASSE</small>
                </div>
              ))}
            </div>
            <div className="p-gallery-dots">
              <span />
              <span className="on" />
              <span />
              <span />
            </div>
          </div>
        </div>

        <footer>
          <span>N° 0{f.n} / 0{fragrances.length}</span>
          <span>EXTRAIT DE PARFUM · 28% CONCENTRATION</span>
        </footer>
      </section>

      {/* Story section: 3D model rotates to reveal glass facets */}
      <section id="story" className="story">
        <div className="story-sticky">
          <div className="story-words">
            {f.storyWords.map((w) => (
              <span key={w} className="story-word">
                {w}
              </span>
            ))}
          </div>
          <div className="story-bottle-wrap">
            <div className="story-3d-anchor" />
          </div>
        </div>
      </section>

      {/* Fragrance notes tunnel */}
      <section ref={tunnel} className="tunnel">
        <div className="tunnel-sticky">
          <div className="tunnel-stage">
            {f.tunnelWords.map((w) => (
              <span key={w} className="tw">
                {w}
              </span>
            ))}
          </div>
          <div className="tunnel-bottle-wrap">
            <div className="tunnel-3d-anchor" />
          </div>
          <small>Into the scent — keep scrolling</small>
        </div>
      </section>

      {/* Olfactory composition */}
      <section className="comp">
        <svg viewBox="-340 -340 680 680" className="comp-ring">
          <defs>
            <path id="cr" d="M -300 0 A 300 300 0 1 1 300 0 A 300 300 0 1 1 -300 0" />
          </defs>
          <g ref={ring}>
            <text>
              <textPath href="#cr">
                {[...f.top, ...f.heart, ...f.base].join(' · ').toUpperCase()} ·{' '}
              </textPath>
            </text>
          </g>
        </svg>

        <div className="comp-bottle-wrap">
          <div className="comp-3d-anchor" />
        </div>

        <div className="col l">
          <small>I Top notes</small>
          {f.top.map((n) => (
            <p key={n}>
              <em>{n}</em>
            </p>
          ))}
          <span>The first fifteen minutes</span>
        </div>

        <div className="col r">
          <small>II Heart notes</small>
          {f.heart.map((n) => (
            <p key={n}>
              <em>{n}</em>
            </p>
          ))}
          <span>From the first hour</span>
          <small>III Base notes</small>
          {f.base.map((n) => (
            <p key={n}>
              <em>{n}</em>
            </p>
          ))}
          <span>What stays on the skin</span>
        </div>
      </section>

      {/* Campaign imagery */}
      <section className="worn">
        <div className="worn-header">
          <h2>
            <b>WORN</b> <em>&amp; wanted</em>
          </h2>
          <div className="chips">
            {wornTags.map((t) => (
              <button
                key={t}
                className={t === tag ? 'on' : ''}
                onClick={() => setTag(t)}
              >
                {t}
              </button>
            ))}
          </div>
        </div>
        <Arc
          key={tag}
          n={photos.length}
          spacing={270}
          render={(i) => (
            <div
              className="photo"
              style={{
                backgroundImage: `url(${photos[i].src}), linear-gradient(170deg,#2d1f22,#140d0f)`,
              }}
            >
              <div className="photo-overlay" />
              <div className="photo-content">
                <span className="photo-tag">{photos[i].tag}</span>
                <em className="photo-title">{photos[i].title}</em>
                <small className="photo-sub">Archive Collection · Grasse</small>
              </div>
            </div>
          )}
        />
        <Marquee text="Worn on skin ✦ Shot in Grasse ✦ Campaign N°1 ✦ Rouge & oxblood" />
      </section>

      <footer className="cta">
    <h2>
      Let the <em>scent</em> find you.
    </h2>
    <button
      className="orb"
      onClick={() => {
        navigator.clipboard?.writeText(email)
        setCopied(true)
        setTimeout(() => setCopied(false), 1800)
      }}
    >
      {copied ? 'Copied' : email}
    </button>
    <a className="back cta-shop" href="#/shop">
      Shop all extraits →
    </a>
    <div className="giant">ALORA</div>
    <button className="back" onClick={backHome}>
      ← Back to the collection
    </button>
  </footer>
    </div >
  )
}
