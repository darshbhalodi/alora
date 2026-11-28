import { create } from 'zustand'

export type Page = 'shop' | 'contact' | 'checkout' | 'success'

interface S {
  mode: 'home' | 'product' | 'page'
  page: Page
  sel: number
  target: number
  ready: boolean
  menu: boolean
  drawer: boolean
  hire: boolean
  scrollProgress: number
  storyProgress: number
  bottleVisible: boolean
  set: (p: Partial<S>) => void
}

export const useStore = create<S>((set) => ({
  mode: 'home',
  page: 'shop',
  sel: 0,
  target: 0,
  ready: true,
  menu: false,
  drawer: false,
  hire: false,
  scrollProgress: 0,
  storyProgress: 0,
  bottleVisible: true,
  set: (p) => set(p),
}))

// mutable animation state read by the 3D frame loop (not React state)
export const anim = {
  u: 0,
  m: 0,
  drag: 0,
  rotX: 0,
  rotY: 0,
  targetRotX: 0,
  targetRotY: 0,
  tiltX: 0,
  tiltY: 0,
  scrollY: 0,
}

if (typeof window !== 'undefined') {
  ;(window as any).useStore = useStore
  ;(window as any).anim = anim
}
