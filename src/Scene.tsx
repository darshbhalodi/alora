import { Suspense, useEffect, useMemo, useRef, useState } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { Center, ContactShadows, Environment, useGLTF } from '@react-three/drei'
import * as THREE from 'three'
import gsap from 'gsap'
import { PERFUMES, PerfumeConfig } from './perfumes'
import { anim, useStore } from './store'

export function enterProduct(i: number) {
  const st = useStore.getState()
  st.set({ sel: i, target: i, mode: 'product', menu: false, drawer: false })
  gsap.to(anim, { m: 1, duration: 0.9, ease: 'power3.inOut' })
  if (location.hash !== `#/p/${i + 1}`) location.hash = `/p/${i + 1}`
}

export function backHome() {
  useStore.getState().set({ mode: 'home', menu: false, drawer: false })
  gsap.to(anim, { m: 0, duration: 0.9, ease: 'power3.inOut' })
  if (location.hash !== '#/') location.hash = '/'
}

// Traverse meshes to refine glass transmission, roughness, and metallic cap reflections
export function refineMaterials(root: THREE.Object3D, perfume: PerfumeConfig) {
  root.traverse((child) => {
    if ((child as THREE.Mesh).isMesh) {
      const mesh = child as THREE.Mesh
      mesh.castShadow = true
      mesh.receiveShadow = true

      const name = (mesh.name || '').toLowerCase()
      const rawMat = mesh.material
      const mats = Array.isArray(rawMat) ? rawMat : [rawMat]

      const updatedMats = mats.map((mat) => {
        if (!mat) return mat
        const matName = (mat.name || '').toLowerCase()

        // Specific model checks
        // Love Potion (sketchfab.glb)
        const isLovePotionGlass = perfume.id === 'love-potion' && name.includes('polysurface16_pcube4_1')
        const isLovePotionLiquid = perfume.id === 'love-potion' && name.includes('pcube4_polysurface18')
        const isLovePotionLabel = perfume.id === 'love-potion' && name.includes('polysurface16_pcube4_1_1')
        const isLovePotionCap = perfume.id === 'love-potion' && (name.includes('polysurface71') || name.includes('polysurface93') || name.includes('polysurface28'))

        // Powdered Iris (untitled.glb)
        const isIrisGlass = perfume.id === 'powdered-iris' && name.includes('sphere')
        const isIrisCap = perfume.id === 'powdered-iris' && name.includes('cylinder')

        // Smoked Oud (perfume.glb)
        const isOudGlass = perfume.id === 'smoked-oud' && (name === 'mesh6' || matName.includes('color_a05'))
        const isOudLiquid = perfume.id === 'smoked-oud' && (name === 'mesh5' || matName.includes('color_a01'))
        const isOudCap = perfume.id === 'smoked-oud' && (name === 'mesh2' || name === 'mesh3' || name === 'mesh4')

        // Generic checks
        const isLiquid =
          isLovePotionLiquid ||
          isOudLiquid ||
          /liquid|juice|perfume_liquid/i.test(name) ||
          /liquid|juice/i.test(matName)

        const isGlass =
          isLovePotionGlass ||
          isIrisGlass ||
          isOudGlass ||
          /glass|bottle|flacon|cristal|transp|tube/i.test(name) ||
          /glass|bottle|trans/i.test(matName) ||
          ('transmission' in mat && (mat as THREE.MeshPhysicalMaterial).transmission > 0.1) ||
          ('opacity' in mat && mat.opacity < 0.95 && mat.transparent)

        const isCap =
          isLovePotionCap ||
          isIrisCap ||
          isOudCap ||
          /cap|top|stopper|bouchon|lid|spray|nozzle|ring|cover|collar|metal/i.test(name) ||
          /cap|gold|metal|silver|brass|top|spray/i.test(matName)

        const isLabel =
          isLovePotionLabel ||
          /label|ticket|sticker|logo|brand|text|plaque/i.test(name) ||
          /label|logo|ticket/i.test(matName)

        if (isLiquid) {
          // Luminous liquid inside the flacon
          return new THREE.MeshPhysicalMaterial({
            color: new THREE.Color(perfume.liquidColor),
            transmission: 0.82,
            opacity: 0.92,
            transparent: true,
            roughness: 0.08,
            metalness: 0.02,
            ior: 1.45,
            thickness: 1.0,
            envMapIntensity: 1.8,
            attenuationColor: new THREE.Color(perfume.liquidColor),
            attenuationDistance: 0.6,
          })
        }

        if (isGlass) {
          // Luxury physical glass with high transmission and refractive index
          const glass = new THREE.MeshPhysicalMaterial({
            color: new THREE.Color(perfume.liquidColor).lerp(new THREE.Color(0xffffff), 0.65),
            transmission: 0.94,
            opacity: 1,
            transparent: true,
            roughness: 0.06,
            metalness: 0.05,
            ior: 1.52,
            thickness: 1.3,
            specularIntensity: 1.0,
            specularColor: new THREE.Color(0xffffff),
            envMapIntensity: 1.8,
            attenuationColor: new THREE.Color(perfume.liquidColor),
            attenuationDistance: 0.8,
          })
          if ((mat as THREE.MeshStandardMaterial).map) {
            glass.map = (mat as THREE.MeshStandardMaterial).map
          }
          return glass
        }

        if (isCap) {
          // Polished luxury metallic cap & collar
          const capMat = (mat as THREE.MeshStandardMaterial).clone()
          capMat.metalness = 0.92
          capMat.roughness = 0.16
          capMat.envMapIntensity = 2.4
          if (!capMat.map) {
            capMat.color = new THREE.Color(perfume.capColor)
          }
          capMat.needsUpdate = true
          return capMat
        }

        if (isLabel) {
          // Tactile paper / satin label
          const labelMat = (mat as THREE.MeshStandardMaterial).clone()
          labelMat.roughness = 0.4
          labelMat.metalness = 0.15
          labelMat.envMapIntensity = 1.2
          if (!labelMat.map && (mat as any).color?.getHex?.() === 0) {
            labelMat.color = new THREE.Color('#e8ded2')
          }
          labelMat.needsUpdate = true
          return labelMat
        }

        // Avoid pitch black untextured meshes
        const fallback = (mat as THREE.MeshStandardMaterial).clone()
        if (!fallback.map && fallback.color?.getHex?.() === 0) {
          fallback.color = new THREE.Color(perfume.mood)
        }
        if ('envMapIntensity' in fallback) {
          fallback.envMapIntensity = 1.3
        }
        fallback.needsUpdate = true
        return fallback
      })

      mesh.material = Array.isArray(rawMat) ? updatedMats : updatedMats[0]
    }
  })
}

// Single normalized 3D bottle
function PerfumeBottleModel({
  perfume,
  index,
}: {
  perfume: PerfumeConfig
  index: number
}) {
  const { scene } = useGLTF(perfume.modelUrl)
  const groupRef = useRef<THREE.Group>(null!)
  const innerRef = useRef<THREE.Group>(null!)

  // Clone scene & refine luxury materials
  const clonedScene = useMemo(() => {
    const s = scene.clone(true)
    refineMaterials(s, perfume)
    return s
  }, [scene, perfume])

  // Auto-normalization: Measure Box3 bounding box so visual height is uniformly ~2.8 units
  const { scaleFactor } = useMemo(() => {
    const box = new THREE.Box3().setFromObject(clonedScene)
    const size = new THREE.Vector3()
    box.getSize(size)
    const maxDim = Math.max(size.x, size.y, size.z)
    const height = size.y > 0.05 ? size.y : maxDim
    const TARGET_HEIGHT = 1.85
    const baseScale = TARGET_HEIGHT / (height || 1)
    const finalScale = baseScale * (perfume.scaleMultiplier ?? 1)

    if (typeof window !== 'undefined') {
      ;(window as any).__MODELS__ = (window as any).__MODELS__ || {}
      const meshList: any[] = []
      clonedScene.traverse((obj) => {
        if ((obj as THREE.Mesh).isMesh) {
          const m = obj as THREE.Mesh
          const mats = Array.isArray(m.material) ? m.material : [m.material]
          meshList.push({
            name: m.name,
            materials: mats.map((mat) => ({
              name: mat.name,
              type: mat.type,
              color: '#' + ((mat as any).color ? (mat as any).color.getHexString() : '000000'),
              roughness: (mat as any).roughness,
              metalness: (mat as any).metalness,
              transmission: (mat as any).transmission,
              transparent: mat.transparent,
              opacity: mat.opacity,
            })),
          })
        }
      })
      ;(window as any).__MODELS__[perfume.id] = {
        index,
        id: perfume.id,
        size: { x: size.x, y: size.y, z: size.z },
        meshes: meshList,
      }
    }

    return { scaleFactor: finalScale }
  }, [clonedScene, perfume, index])

  // Frame loop handling carousel, scroll transitions, and user 360 dragging
  useFrame(({ clock }, dt) => {
    if (!groupRef.current) return
    const st = useStore.getState()
    const t = clock.elapsedTime
    const m = anim.m // 0 = home, 1 = product

    // Home carousel position
    const d = index - anim.u
    const a = Math.abs(d)
    const near = a < 4.5

    // Carousel curve calculation
    const hx = d * 2.35
    const hy = 0.12 - a * 0.16 - d * d * 0.03
    const hz = -a * 1.45
    const hs = d === 0 ? 1.0 : Math.max(0.4, 0.92 - a * 0.15)

    let x = hx
    let y = hy
    let z = hz
    let s = hs
    let rotX = 0
    let rotY = 0
    let rotZ = 0

    if (m > 0.001) {
      if (index === st.sel) {
        // Active model in Product mode: center on plinth
        const isShown = st.bottleVisible ?? true
        const px = 0
        const py = isShown ? 0.06 - (st.scrollProgress || 0) * 0.75 : -5
        const pz = 0
        const ps = isShown ? 1.0 : 0.0001

        x = THREE.MathUtils.lerp(hx, px, m)
        y = THREE.MathUtils.lerp(hy, py, m)
        z = THREE.MathUtils.lerp(hz, pz, m)
        s = THREE.MathUtils.lerp(hs, ps, m)

        // ScrollTrigger-driven rotation across story & tunnel
        const storyTurn = (st.storyProgress || 0) * Math.PI * 2
        rotY = storyTurn + anim.rotY + anim.tiltX * 0.4
        rotX = anim.rotX + anim.tiltY * 0.3
        rotZ = Math.sin(t * 0.8) * 0.015
      } else {
        // Inactive models fall away and fade
        y = hy - m * 8
        s = hs * (1 - m)
        z = hz - m * 4
        rotZ = (index % 2 ? 0.6 : -0.6) * m
      }
    } else {
      // Home mode: subtle breathing rotation & drag
      rotY = d === 0 ? anim.rotY + Math.sin(t * 0.7) * 0.08 : d * -0.15
      rotX = d === 0 ? anim.rotX : 0
      y += Math.sin(t * 1.2 + index) * 0.03
    }

    // Smooth transform dampening
    const group = groupRef.current
    group.position.x += (x - group.position.x) * Math.min(1, dt * 10)
    group.position.y += (y - group.position.y) * Math.min(1, dt * 10)
    group.position.z += (z - group.position.z) * Math.min(1, dt * 10)
    group.scale.setScalar(s)

    if (innerRef.current) {
      innerRef.current.rotation.x = rotX
      innerRef.current.rotation.y = rotY
      innerRef.current.rotation.z = rotZ
    }

    group.visible =
      st.mode !== 'page' &&
      near &&
      (st.mode === 'home' || (index === st.sel && (st.bottleVisible ?? true)) || m < 0.95)
  })

  return (
    <group
      ref={groupRef}
      onClick={(e) => {
        e.stopPropagation()
        const st = useStore.getState()
        if (anim.drag > 6) return
        if (st.mode === 'home') {
          if (Math.abs(index - anim.u) < 0.5) {
            enterProduct(index)
          } else {
            st.set({ target: index })
          }
        }
      }}
      onPointerOver={() => {
        if (useStore.getState().mode === 'home') {
          document.body.dataset.cursor = 'view'
        }
      }}
      onPointerOut={() => {
        delete document.body.dataset.cursor
      }}
    >
      <group ref={innerRef}>
        {/* Center component guarantees geometry is centered on Y-axis */}
        <Center top={false} bottom={false}>
          <primitive
            object={clonedScene}
            scale={scaleFactor}
            position={perfume.positionOffset ?? [0, 0, 0]}
            rotation={perfume.rotationOffset ?? [0, 0, 0]}
          />
        </Center>
      </group>
    </group>
  )
}

// 3D Scene Controller
function SceneController() {
  const { scene, camera } = useThree()
  useEffect(() => {
    ;(window as any).__R3F_SCENE__ = scene
    ;(window as any).__R3F_CAMERA__ = camera
  }, [scene, camera])

  const sel = useStore((s) => s.sel)
  const target = useStore((s) => s.target)
  const mode = useStore((s) => s.mode)
  const bottleVisible = useStore((s) => s.bottleVisible)

  // Lerp anim.u smoothly towards target in the GSAP ticker
  useEffect(() => {
    const tick = () => {
      const st = useStore.getState()
      const t = st.mode === 'product' ? st.sel : st.target
      anim.u += (t - anim.u) * 0.12

      // Dampen rotation & tilt
      anim.rotY += (anim.targetRotY - anim.rotY) * 0.1
      anim.rotX += (anim.targetRotX - anim.rotX) * 0.1
    }
    gsap.ticker.add(tick)
    return () => gsap.ticker.remove(tick)
  }, [])

  // Interactive 360 drag & hover tilt listener
  useEffect(() => {
    let down = false
    let startX = 0
    let startY = 0

    const onPointerDown = (e: PointerEvent) => {
      // Allow interaction on 3D stage
      if ((e.target as HTMLElement)?.closest('.pill, button, input, textarea, a, .cart-drawer')) return
      down = true
      startX = e.clientX
      startY = e.clientY
      anim.drag = 0
    }

    const onPointerMove = (e: PointerEvent) => {
      const vw = window.innerWidth
      const vh = window.innerHeight
      anim.tiltX = (e.clientX / vw - 0.5) * 0.5
      anim.tiltY = (e.clientY / vh - 0.5) * 0.4

      if (!down) return
      const dx = e.clientX - startX
      const dy = e.clientY - startY
      anim.drag = Math.hypot(dx, dy)

      const st = useStore.getState()
      if (st.mode === 'product') {
        anim.targetRotY += (e.movementX || 0) * 0.012
        anim.targetRotX = Math.max(-0.4, Math.min(0.4, anim.targetRotX + (e.movementY || 0) * 0.008))
      }
    }

    const onPointerUp = () => {
      down = false
    }

    window.addEventListener('pointerdown', onPointerDown)
    window.addEventListener('pointermove', onPointerMove)
    window.addEventListener('pointerup', onPointerUp)
    return () => {
      window.removeEventListener('pointerdown', onPointerDown)
      window.removeEventListener('pointermove', onPointerMove)
      window.removeEventListener('pointerup', onPointerUp)
    }
  }, [])

  return (
    <>
      {/* Luxury Studio Environment & Lighting */}
      <Suspense fallback={null}>
        <Environment preset="studio" environmentIntensity={0.85} />
      </Suspense>
      <ambientLight intensity={0.6} />

      {/* Key Light */}
      <directionalLight
        position={[5, 8, 6]}
        intensity={1.8}
        castShadow
        shadow-mapSize={[2048, 2048]}
        shadow-camera-near={0.5}
        shadow-camera-far={25}
        shadow-camera-left={-4}
        shadow-camera-right={4}
        shadow-camera-top={4}
        shadow-camera-bottom={-4}
        shadow-bias={-0.0001}
      />

      {/* Fill Light */}
      <directionalLight position={[-5, 2, 4]} intensity={0.65} color="#e0e7ff" />

      {/* Rim Accent Spot Light */}
      <spotLight
        position={[-4, 7, -5]}
        intensity={2.4}
        angle={0.65}
        penumbra={1}
        color="#fef3c7"
      />

      {/* Soft Contact Shadows on Plinth */}
      <ContactShadows
        position={[0, -0.85, 0]}
        opacity={mode === 'page' || (mode === 'product' && !bottleVisible) ? 0 : 0.65}
        scale={7.5}
        blur={2.2}
        far={3.8}
        color="#150a06"
      />

      {/* All 7 Normalized Perfume Models with isolated Suspense boundaries */}
      {PERFUMES.map((perfume, i) => (
        <Suspense key={perfume.id} fallback={null}>
          <PerfumeBottleModel
            perfume={perfume}
            index={i}
          />
        </Suspense>
      ))}
    </>
  )
}

// Clean luxury loading indicator
export function Luxury3DLoader() {
  return (
    <div className="scene-loader">
      <div className="scene-loader-inner">
        <span className="scene-loader-brand">ALORA · ATELIER 3D</span>
        <div className="scene-loader-line">
          <i />
        </div>
        <small className="scene-loader-text">Loading flacon optics &amp; materials...</small>
      </div>
    </div>
  )
}

// Persistent R3F Canvas
export default function Scene() {
  const mode = useStore((s) => s.mode)

  return (
    <div
      className={`scene-canvas-container mode-${mode}`}
      style={{ display: mode === 'page' ? 'none' : 'block' }}
    >
      <Canvas
        shadows
        dpr={[1, 2]}
        camera={{ position: [0, 0, 7.2], fov: 42 }}
        gl={{
          antialias: true,
          toneMapping: THREE.ACESFilmicToneMapping,
          toneMappingExposure: 1.15,
          alpha: true,
        }}
        className="r3f-canvas"
      >
        <SceneController />
      </Canvas>
    </div>
  )
}
