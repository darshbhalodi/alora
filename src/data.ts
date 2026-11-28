// All copy + product data lives here.
import { PERFUMES, PerfumeConfig } from './perfumes'

export type Cap = 'sphere' | 'box' | 'black'
export interface Fragrance {
  n: number
  id: string
  name: string
  family: string
  price: number
  liquid: string
  cap: Cap
  capColor: string
  mood: string
  tagline: string
  blurb: string
  top: string[]
  heart: string[]
  base: string[]
  modelUrl: string
  storyWords: string[]
  tunnelWords: string[]
}

export const fragrances: Fragrance[] = PERFUMES.map((p) => ({
  n: p.n,
  id: p.id,
  name: p.name,
  family: p.family,
  price: p.price,
  liquid: p.liquidColor,
  cap: p.n % 3 === 0 ? 'sphere' : p.n % 2 === 0 ? 'box' : 'black',
  capColor: p.capColor,
  mood: p.mood,
  tagline: p.tagline,
  blurb: p.blurb,
  top: p.top,
  heart: p.heart,
  base: p.base,
  modelUrl: p.modelUrl,
  storyWords: p.storyWords,
  tunnelWords: p.tunnelWords,
}))

export const storyWords = ['Handcrafted flacon', 'cold glass', 'harvested essence', 'amber resin', 'intimate warmth', 'lingering memory']
export const tunnelWords = ['Bergamot', 'Pink pepper', 'Tuberose', 'Orris root', 'Smoked agarwood', 'Honey', 'Bourbon vanilla']
export const wornTags = ['All', 'Atelier', 'Campaign', 'Night', 'Skin']
export const worn = [
  { tag: 'Night', title: 'Pearl noir', src: '/photos/worn-1.jpg' },
  { tag: 'Night', title: 'After hours', src: '/photos/worn-2.jpg' },
  { tag: 'Night', title: 'Last light', src: '/photos/worn-3.jpg' },
  { tag: 'Night', title: 'Cypress', src: '/photos/worn-4.jpg' },
  { tag: 'Skin', title: 'Black silk', src: '/photos/worn-5.jpg' },
  { tag: 'Campaign', title: 'Gilded hour', src: '/photos/worn-6.jpg' },
  { tag: 'Atelier', title: 'Mirror', src: '/photos/worn-7.jpg' },
  { tag: 'Skin', title: 'Morning sheets', src: '/photos/worn-8.jpg' },
]

// hero polaroids (add your own files to public/photos)
export const heroPhotos = [
  { title: 'Gilded hour', src: '/photos/hero-1.jpg' },
  { title: 'Velvet dark', src: '/photos/hero-2.jpg' },
]

export const rupees = (n: number) => '₹' + n.toLocaleString('en-IN')
export const email = 'hello@alora.example'

// ---- shop config (edit here) ----
export const sizes = [{ ml: 30, mult: 1 }, { ml: 50, mult: 1.5 }, { ml: 100, mult: 2.3 }]
export const sizePrice = (base: number, ml: number) => Math.round((base * (sizes.find((s) => s.ml === ml)?.mult ?? 1)) / 100) * 100
export const shop = { freeShipAbove: 25000, shipping: 299 }
export const contact = {
  email,
  phone: '+91 98765 43210',
  whatsapp: '919876543210',
  address: 'Your studio address, City, India',
  hours: 'Mon–Sat · 10:00–18:00',
}

// "Hire me" panel
export const hire = {
  email: 'you@example.com',
  whatsapp: '919876543210',
  pitch: 'I design and build immersive, scroll-driven websites and online stores — like this one.',
  services: [
    'Immersive 3D / WebGL websites (React, Three.js, GSAP)',
    'E-commerce stores with Razorpay / UPI payments',
    'Custom web apps and dashboards',
    'Performance, SEO and mobile polish',
  ],
}
