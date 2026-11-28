import { useGLTF } from '@react-three/drei'

export interface PerfumeConfig {
  id: string
  n: number
  name: string
  family: string
  price: number
  modelUrl: string
  liquidColor: string
  capColor: string
  mood: string
  tagline: string
  blurb: string
  top: string[]
  heart: string[]
  base: string[]
  storyWords: string[]
  tunnelWords: string[]
  scaleMultiplier?: number
  rotationOffset?: [number, number, number]
  positionOffset?: [number, number, number]
}

export const PERFUMES: PerfumeConfig[] = [
  {
    id: 'vetiver-sand',
    n: 1,
    name: 'Vetiver Sand',
    family: 'Woody — Earthy',
    price: 17000,
    modelUrl: '/Perfume/612aecfbb35f41f9ba7ccd65a04bd992/perfume.glb',
    liquidColor: '#c9a64a',
    capColor: '#181412',
    mood: '#c8b27a',
    tagline: 'Dry roots, warm sand.',
    blurb: 'Vetiver roots dried on a Provençal sun terrace, dusted with mineral warmth and sunlit citrus.',
    top: ['Grapefruit', 'Pink Pepper'],
    heart: ['Haitian Vetiver', 'Atlas Cedar'],
    base: ['Warm Sand', 'Tonka Bean'],
    storyWords: ['Vetiver roots', 'sunlit stone', 'mineral dust', 'warm citrus', 'dry earth', 'golden hour'],
    tunnelWords: ['Grapefruit', 'Pink pepper', 'Haitian vetiver', 'Atlas cedar', 'Warm sand', 'Tonka bean'],
    scaleMultiplier: 0.92,
    rotationOffset: [0, 0, 0],
    positionOffset: [0, 0, 0],
  },
  {
    id: 'milk-flower',
    n: 2,
    name: 'Milk Flower',
    family: 'Floral — Lactonic',
    price: 17500,
    modelUrl: '/Perfume/perfume/perfume.glb',
    liquidColor: '#efe4d6',
    capColor: '#efe7dc',
    mood: '#e6d6c8',
    tagline: 'Milk, petals, morning skin.',
    blurb: 'Tuberose softened with warm steamed milk, sweet pear, and intimate morning light.',
    top: ['Williams Pear', 'Green Mandarin'],
    heart: ['Tuberose Petals', 'Steamed Milk'],
    base: ['White Musk', 'Mysore Sandalwood'],
    storyWords: ['Tuberose petals', 'warm milk', 'silk sheets', 'morning skin', 'creamy pear', 'soft light'],
    tunnelWords: ['Pear', 'Mandarin', 'Tuberose', 'Steamed milk', 'White musk', 'Sandalwood'],
    scaleMultiplier: 1.0,
    rotationOffset: [0, 0, 0],
    positionOffset: [0, 0, 0],
  },
  {
    id: 'smoked-oud',
    n: 3,
    name: 'Smoked Oud',
    family: 'Woody — Smoky',
    price: 19500,
    modelUrl: '/Perfume/perfume%20bottle/perfume.glb',
    liquidColor: '#6b3a26',
    capColor: '#4a2d1d',
    mood: '#b79a86',
    tagline: 'A fire seen from far away.',
    blurb: 'Smoked Cambodian oud resting on a bed of cold hearth ash, elemi resin, and dark amber.',
    top: ['Persian Saffron', 'Elemi Resin'],
    heart: ['Smoked Agarwood', 'Frankincense'],
    base: ['Cold Ash', 'Dark Amber'],
    storyWords: ['Smoked hearth', 'saffron threads', 'elemi incense', 'dark resin', 'cold embers', 'night air'],
    tunnelWords: ['Saffron', 'Elemi', 'Smoked oud', 'Frankincense', 'Cold ash', 'Dark amber'],
    scaleMultiplier: 1.0,
    rotationOffset: [0, 0, 0],
    positionOffset: [0, 0, 0],
  },
  {
    id: 'powdered-iris',
    n: 4,
    name: 'Powdered Iris',
    family: 'Powdery — Floral',
    price: 18000,
    modelUrl: '/Perfume/perfume-bottle%20(1)/untitled.glb',
    liquidColor: '#d9cfe0',
    capColor: '#e9e2ea',
    mood: '#d8cddb',
    tagline: 'Orris root, cold hands.',
    blurb: 'Aged Florentine iris butter, powdered and pale, lingering like parchment in winter air.',
    top: ['Calabrian Bergamot', 'Violet Leaves'],
    heart: ['Florentine Orris', 'Pale Violet'],
    base: ['Cashmeran', 'White Musk'],
    storyWords: ['Orris root', 'pale violet', 'cold marble', 'powdered velvet', 'cashmeran veil', 'linen'],
    tunnelWords: ['Bergamot', 'Violet leaves', 'Orris butter', 'Pale violet', 'Cashmeran', 'White musk'],
    scaleMultiplier: 1.0,
    rotationOffset: [0, 0, 0],
    positionOffset: [0, 0, 0],
  },
  {
    id: 'black-tea',
    n: 5,
    name: 'Black Tea',
    family: 'Tea — Smoky',
    price: 17000,
    modelUrl: '/Perfume/perfume-bottle-triangle/Perfume_Triangle.glb',
    liquidColor: '#a2602a',
    capColor: '#7a5230',
    mood: '#cdb08e',
    tagline: 'A cup left on the sill.',
    blurb: 'Lapsang souchong smoke infused with a golden thread of wild mountain honey and Italian cypress.',
    top: ['Black Ceylon Tea', 'Amalfi Lemon'],
    heart: ['Wild Honey', 'Italian Cypress'],
    base: ['Smoked Vetiver', 'Russian Leather'],
    storyWords: ['Black tea steam', 'wild honey', 'cypress boughs', 'antique leather', 'morning rain', 'window sill'],
    tunnelWords: ['Black tea', 'Lemon', 'Wild honey', 'Cypress', 'Smoked vetiver', 'Russian leather'],
    scaleMultiplier: 1.0,
    rotationOffset: [0, 0, 0],
    positionOffset: [0, 0, 0],
  },
  {
    id: 'love-potion',
    n: 6,
    name: 'Love Potion',
    family: 'Amber — Gourmand',
    price: 21000,
    modelUrl: '/Perfume/sketchfab/sketchfab.glb',
    liquidColor: '#b9824a',
    capColor: '#c9b79c',
    mood: '#d3b896',
    tagline: 'An intoxicating vintage elixir.',
    blurb: 'Intoxicating night-blooming florals steeped in spiced dark nectar, ripe plum, and radiant amber.',
    top: ['Wild Raspberry', 'Blood Orange'],
    heart: ['Damask Rose', 'Spiced Plum'],
    base: ['Bourbon Vanilla', 'Golden Amber'],
    storyWords: ['Night flowers', 'vintage decanter', 'spiced nectar', 'blood orange', 'dark amber', 'velvet spell'],
    tunnelWords: ['Wild raspberry', 'Blood orange', 'Damask rose', 'Spiced plum', 'Bourbon vanilla', 'Golden amber'],
    scaleMultiplier: 0.95,
    rotationOffset: [0, 0, 0],
    positionOffset: [0, 0, 0],
  },
  {
    id: 'valentino-roma',
    n: 7,
    name: 'Valentino Roma',
    family: 'Haute Couture — Floral Woody',
    price: 23500,
    modelUrl: '/Perfume/valentino%20perfume/perfume.glb',
    liquidColor: '#c9403a',
    capColor: '#171314',
    mood: '#dba3a0',
    tagline: 'Roman studs & midnight rock.',
    blurb: 'Iconic studded flacon housing high-voltage jasmine grandiflorum, cashmeran, and bourbon vanilla.',
    top: ['Italian Bergamot', 'Pink Pepper'],
    heart: ['Jasmine Grandiflorum', 'Cashmeran'],
    base: ['Bourbon Vanilla', 'Roman Guaiac'],
    storyWords: ['Studded glass', 'midnight rock', 'bourbon vanilla', 'Roman jasmine', 'black leather', 'high couture'],
    tunnelWords: ['Bergamot', 'Pink pepper', 'Jasmine', 'Cashmeran', 'Bourbon vanilla', 'Roman guaiac'],
    scaleMultiplier: 1.0,
    rotationOffset: [0, 0, 0],
    positionOffset: [0, 0, 0],
  },
]

// Preload all 7 3D models immediately
if (typeof window !== 'undefined') {
  PERFUMES.forEach((p) => {
    try {
      useGLTF.preload(p.modelUrl)
    } catch {
      // Ignore in non-browser environments
    }
  })
}

