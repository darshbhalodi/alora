import { Suspense, useMemo, useRef } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import { useGLTF } from '@react-three/drei'
import * as THREE from 'three'
import { PERFUMES, PerfumeConfig } from './perfumes'
import { refineMaterials } from './Scene'

interface BottleModelProps {
  perfume: PerfumeConfig
  autoRotate?: boolean
  rotateSpeed?: number
}

function MiniBottleModel({
  perfume,
  autoRotate = true,
  rotateSpeed = 1.0,
}: BottleModelProps) {
  const { scene } = useGLTF(perfume.modelUrl)
  const groupRef = useRef<THREE.Group>(null!)

  const clonedScene = useMemo(() => {
    const s = scene.clone(true)
    refineMaterials(s, perfume)
    return s
  }, [scene, perfume])

  const { scale, centerOffset } = useMemo(() => {
    const box = new THREE.Box3().setFromObject(clonedScene)
    const center = new THREE.Vector3()
    box.getCenter(center)
    const size = new THREE.Vector3()
    box.getSize(size)
    const maxDim = Math.max(size.x, size.y, size.z)
    const height = size.y > 0.05 ? size.y : maxDim
    const TARGET_HEIGHT = 1.55
    const baseScale = TARGET_HEIGHT / (height || 1)
    const finalScale = baseScale * (perfume.scaleMultiplier ?? 1)
    return {
      scale: finalScale,
      centerOffset: [
        -center.x * finalScale,
        -center.y * finalScale - 0.05,
        -center.z * finalScale,
      ] as [number, number, number],
    }
  }, [clonedScene, perfume])

  useFrame((_, dt) => {
    if (groupRef.current && autoRotate) {
      groupRef.current.rotation.y += dt * rotateSpeed
    }
  })

  return (
    <group ref={groupRef}>
      <group position={centerOffset} scale={scale}>
        <primitive object={clonedScene} />
      </group>
    </group>
  )
}

export default function Bottle3DView({
  index,
  autoRotate = true,
  rotateSpeed = 1.0,
  className = '',
}: {
  index: number
  autoRotate?: boolean
  rotateSpeed?: number
  className?: string
}) {
  const safeIdx = Math.max(0, Math.min(PERFUMES.length - 1, index))
  const perfume = PERFUMES[safeIdx]

  return (
    <div
      className={`bottle-3d-wrap ${className}`}
      style={{
        width: '100%',
        height: '100%',
        position: 'relative',
        overflow: 'hidden',
      }}
    >
      <Canvas
        dpr={[1, 1.5]}
        camera={{ position: [0, 0, 2.8], fov: 38 }}
        gl={{
          alpha: true,
          antialias: true,
          powerPreference: 'high-performance',
          toneMapping: THREE.ACESFilmicToneMapping,
        }}
        style={{ width: '100%', height: '100%', pointerEvents: 'none' }}
      >
        <ambientLight intensity={1.5} />
        <directionalLight position={[3, 5, 4]} intensity={2.0} color="#ffffff" />
        <directionalLight position={[-3, 2, 2]} intensity={0.9} color="#e0e7ff" />
        <pointLight position={[0, 4, -3]} intensity={1.8} color="#fef3c7" />
        <Suspense fallback={null}>
          <MiniBottleModel
            perfume={perfume}
            autoRotate={autoRotate}
            rotateSpeed={rotateSpeed}
          />
        </Suspense>
      </Canvas>
    </div>
  )
}

