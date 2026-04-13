import { Canvas } from '@react-three/fiber'
import { ContactShadows } from '@react-three/drei'
import { PCFSoftShadowMap } from 'three'
import type { RefObject } from 'react'
import { TamagotchiDevice } from './TamagotchiDevice'
import type { PetSimState } from '../sim/petSim'

type Props = {
  pointerRef: RefObject<{ x: number; y: number }>
  sim: PetSimState
  onDeviceButton: (idx: 0 | 1 | 2) => void
}

export function DeviceStage({ pointerRef, sim, onDeviceButton }: Props) {
  return (
    <Canvas
      shadows
      camera={{ position: [0, 0.12, 5.15], fov: 34 }}
      gl={{ antialias: true, alpha: true }}
      onCreated={({ gl }) => {
        gl.shadowMap.enabled = true
        gl.shadowMap.type = PCFSoftShadowMap
      }}
    >
      <color attach="background" args={['#fdf2f8']} />
      <ambientLight intensity={0.55} />
      <directionalLight
        castShadow
        position={[3, 5, 4]}
        intensity={0.9}
        shadow-mapSize={[1024, 1024]}
        color="#fff5f8"
      />
      <hemisphereLight args={['#fce7f3', '#ede9fe', 0.4]} />
      <pointLight position={[-3, 3, 2]} intensity={0.3} color="#e0f2fe" />
      <ContactShadows position={[0, -1.54, 0]} opacity={0.2} scale={14} blur={2.5} far={5} color="#f9a8d4" />
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -1.55, 0]} receiveShadow>
        <planeGeometry args={[20, 20]} />
        <shadowMaterial opacity={0.06} />
      </mesh>
      <group position={[0, -0.05, 0]} scale={1.05}>
        <TamagotchiDevice pointerRef={pointerRef} sim={sim} onButton={onDeviceButton} />
      </group>
    </Canvas>
  )
}
