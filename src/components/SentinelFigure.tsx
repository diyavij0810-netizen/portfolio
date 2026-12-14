import { Canvas, useFrame } from '@react-three/fiber'
import { useRef } from 'react'
import * as THREE from 'three'

// An original, abstract "sentinel" placeholder figure built from primitives —
// not a copy of any studio's branded mascot. Reacts to scroll position
// (rotation / bob) and to the pointer (subtle look-at tilt).

function Sentinel({ scrollProgress }: { scrollProgress: React.MutableRefObject<number> }) {
  const group = useRef<THREE.Group>(null)
  const head = useRef<THREE.Mesh>(null)
  const coreMat = useRef<THREE.MeshStandardMaterial>(null)
  const pointer = useRef({ x: 0, y: 0 })

  useFrame((state, delta) => {
    if (!group.current) return
    const t = state.clock.elapsedTime
    const p = scrollProgress.current

    // Scroll-driven rotation + vertical drift
    group.current.rotation.y = p * Math.PI * 2 + Math.sin(t * 0.3) * 0.05
    group.current.position.y = -0.7 - p * 1.2 + Math.sin(t * 0.8) * 0.06

    // Pointer-driven look (lerped)
    pointer.current.x += (state.pointer.x - pointer.current.x) * delta * 2
    pointer.current.y += (state.pointer.y - pointer.current.y) * delta * 2
    if (head.current) {
      head.current.rotation.y = pointer.current.x * 0.3
      head.current.rotation.x = -pointer.current.y * 0.2
    }

    // Pulsing core glow
    if (coreMat.current) {
      coreMat.current.emissiveIntensity = 1.4 + Math.sin(t * 2) * 0.4 + p * 1.5
    }
  })

  return (
    <group ref={group} position={[0, -0.7, 0]}>
      {/* Head */}
      <mesh ref={head} position={[0, 1.55, 0]}>
        <icosahedronGeometry args={[0.42, 1]} />
        <meshStandardMaterial color="#17181d" roughness={0.3} metalness={0.7} flatShading />
      </mesh>
      {/* Visor glow */}
      <mesh position={[0, 1.55, 0.36]}>
        <boxGeometry args={[0.46, 0.14, 0.05]} />
        <meshStandardMaterial
          ref={coreMat}
          color="#b4ff39"
          emissive="#b4ff39"
          emissiveIntensity={1.4}
          toneMapped={false}
        />
      </mesh>
      {/* Torso */}
      <mesh position={[0, 0.65, 0]}>
        <cylinderGeometry args={[0.46, 0.58, 1.3, 6]} />
        <meshStandardMaterial color="#101014" roughness={0.4} metalness={0.6} flatShading />
      </mesh>
      {/* Core light */}
      <mesh position={[0, 0.75, 0.42]}>
        <circleGeometry args={[0.1, 24]} />
        <meshStandardMaterial color="#b4ff39" emissive="#b4ff39" emissiveIntensity={2} toneMapped={false} />
      </mesh>
      {/* Shoulders */}
      <mesh position={[0.62, 1.05, 0]} rotation={[0, 0, 0.3]}>
        <capsuleGeometry args={[0.18, 0.5, 4, 8]} />
        <meshStandardMaterial color="#17181d" roughness={0.35} metalness={0.65} flatShading />
      </mesh>
      <mesh position={[-0.62, 1.05, 0]} rotation={[0, 0, -0.3]}>
        <capsuleGeometry args={[0.18, 0.5, 4, 8]} />
        <meshStandardMaterial color="#17181d" roughness={0.35} metalness={0.65} flatShading />
      </mesh>
      {/* Base ring */}
      <mesh position={[0, -0.05, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.7, 0.015, 8, 48]} />
        <meshStandardMaterial color="#b4ff39" emissive="#b4ff39" emissiveIntensity={0.8} toneMapped={false} />
      </mesh>
    </group>
  )
}

export default function SentinelFigure({ scrollProgress }: { scrollProgress: React.MutableRefObject<number> }) {
  return (
    <div className="absolute inset-y-0 right-0 w-full md:w-3/5" aria-hidden="true">
      <Canvas camera={{ position: [0, 0.6, 5.4], fov: 34 }} dpr={[1, 1.5]}>
        <ambientLight intensity={0.25} />
        <pointLight position={[2, 3, 2]} intensity={1.2} color="#ffffff" />
        <pointLight position={[-2, 0, 1]} intensity={0.8} color="#b4ff39" />
        <Sentinel scrollProgress={scrollProgress} />
      </Canvas>
    </div>
  )
}
