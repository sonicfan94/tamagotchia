import { useFrame, useThree } from '@react-three/fiber'
import { useMemo, useReducer, useRef, type RefObject } from 'react'
import {
  BackSide,
  CanvasTexture,
  Group,
  MeshBasicMaterial,
  NearestFilter,
  SRGBColorSpace,
} from 'three'
import type { PetSimState } from '../sim/petSim'
import { LCD_HEIGHT, LCD_WIDTH } from '../lcd/lcdConstants'
import { drawLcdFrame } from '../lcd/drawLcd'
import { createBezelStarTexture } from './bezelTexture'

const MAX_TILT = 0.28

const LCD_PLANE_W = 0.9
const LCD_PLANE_H = LCD_PLANE_W * (LCD_HEIGHT / LCD_WIDTH)
const LCD_CY = 0.02
const LCD_Z = 0.782
const FRAME_T = 0.07
const FRAME_TOP_W = LCD_PLANE_W + FRAME_T * 2.1
const SIDE_X = LCD_PLANE_W / 2 + FRAME_T / 2
const SIDE_H = LCD_PLANE_H + FRAME_T * 2.1
const STAR_W = FRAME_TOP_W + 0.16
const STAR_H = SIDE_H + 0.14

type PointerRef = RefObject<{ x: number; y: number }>

type Props = {
  pointerRef: PointerRef
  sim: PetSimState
  onButton: (idx: 0 | 1 | 2) => void
}

export function TamagotchiDevice({ pointerRef, sim, onButton }: Props) {
  const { clock } = useThree()
  const [, pulse] = useReducer((n: number) => n + 1, 0)
  const root = useRef<Group>(null)
  const smooth = useRef({ x: 0, y: 0 })
  const animT = useRef(0)
  const buttonPress = useRef<{ idx: number; until: number } | null>(null)
  const wasButtonAnimating = useRef(false)

  const bezelTex = useMemo(() => createBezelStarTexture(), [])

  useFrame((state, delta) => {
    animT.current += delta
    const p = pointerRef.current
    const k = 1 - Math.exp(-10 * delta)
    smooth.current.x += (p.x - smooth.current.x) * k
    smooth.current.y += (p.y - smooth.current.y) * k
    const g = root.current
    if (g) {
      g.rotation.x = smooth.current.y * MAX_TILT
      g.rotation.y = smooth.current.x * MAX_TILT
    }

    const bp = buttonPress.current
    const animating = !!(bp && state.clock.elapsedTime < bp.until)
    if (animating !== wasButtonAnimating.current) {
      wasButtonAnimating.current = animating
      pulse()
    }
    if (bp && state.clock.elapsedTime > bp.until) {
      buttonPress.current = null
    }
  })

  const pressDepth = (i: number) => {
    const bp = buttonPress.current
    if (bp && bp.idx === i && clock.elapsedTime < bp.until) return 0.06
    return 0
  }

  const bindButton = (idx: 0 | 1 | 2) => ({
    onPointerDown: (e: { stopPropagation: () => void }) => {
      e.stopPropagation()
      buttonPress.current = { idx, until: clock.elapsedTime + 0.15 }
      pulse()
      onButton(idx)
    },
  })

  return (
    <group ref={root} dispose={null}>
      {/* Main shell - pastel pink translucent */}
      <mesh scale={[1.06, 1.34, 0.8]} castShadow receiveShadow>
        <sphereGeometry args={[1, 48, 40]} />
        <meshPhysicalMaterial
          color="#f9a8d4"
          transmission={0.78}
          thickness={0.8}
          roughness={0.15}
          metalness={0}
          ior={1.45}
          attenuationColor="#fce7f3"
          attenuationDistance={1.2}
          clearcoat={1}
          clearcoatRoughness={0.08}
        />
      </mesh>

      {/* Inner shell */}
      <mesh scale={[0.98, 1.24, 0.72]} position={[0, 0, -0.02]}>
        <sphereGeometry args={[1, 32, 28]} />
        <meshPhysicalMaterial
          color="#fdf2f8"
          roughness={0.9}
          metalness={0.02}
          side={BackSide}
        />
      </mesh>

      {/* Internal board details */}
      <group position={[0, 0.05, 0.02]}>
        <mesh position={[0, 0.12, -0.18]} rotation={[0.1, 0.2, 0]}>
          <boxGeometry args={[0.95, 0.55, 0.04]} />
          <meshStandardMaterial color="#e8d5e0" roughness={0.85} metalness={0.05} />
        </mesh>
        <mesh position={[-0.22, -0.05, -0.12]}>
          <boxGeometry args={[0.18, 0.12, 0.03]} />
          <meshStandardMaterial color="#f9a8d4" roughness={0.35} metalness={0.3} />
        </mesh>
        <mesh position={[0.18, 0.02, -0.14]}>
          <boxGeometry args={[0.22, 0.16, 0.02]} />
          <meshStandardMaterial color="#ddd6fe" roughness={0.5} metalness={0.1} />
        </mesh>
      </group>

      {/* Bezel decoration */}
      <mesh position={[0, LCD_CY, 0.752]} rotation={[0, 0, 0]}>
        <planeGeometry args={[STAR_W, STAR_H]} />
        <meshStandardMaterial
          map={bezelTex}
          roughness={0.4}
          metalness={0.05}
          polygonOffset
          polygonOffsetFactor={1}
        />
      </mesh>

      {/* Frame borders */}
      <mesh position={[0, LCD_CY + LCD_PLANE_H / 2 + FRAME_T / 2, 0.778]}>
        <boxGeometry args={[FRAME_TOP_W, FRAME_T, 0.03]} />
        <meshStandardMaterial color="#f0e0ea" roughness={0.5} />
      </mesh>
      <mesh position={[0, LCD_CY - LCD_PLANE_H / 2 - FRAME_T / 2, 0.778]}>
        <boxGeometry args={[FRAME_TOP_W, FRAME_T, 0.03]} />
        <meshStandardMaterial color="#f0e0ea" roughness={0.5} />
      </mesh>
      <mesh position={[-SIDE_X, LCD_CY, 0.778]}>
        <boxGeometry args={[FRAME_T, SIDE_H, 0.03]} />
        <meshStandardMaterial color="#f0e0ea" roughness={0.5} />
      </mesh>
      <mesh position={[SIDE_X, LCD_CY, 0.778]}>
        <boxGeometry args={[FRAME_T, SIDE_H, 0.03]} />
        <meshStandardMaterial color="#f0e0ea" roughness={0.5} />
      </mesh>

      <LcdMesh sim={sim} animTRef={animT} />

      {/* Chain loop */}
      <mesh position={[-0.78, 0.95, 0.15]} rotation={[0.2, 0, -0.35]}>
        <cylinderGeometry args={[0.045, 0.05, 0.22, 12]} />
        <meshStandardMaterial color="#f9a8d4" roughness={0.3} metalness={0.15} />
      </mesh>
      <mesh position={[-0.92, 1.05, 0.12]}>
        <sphereGeometry args={[0.07, 16, 16]} />
        <meshStandardMaterial color="#fbcfe8" emissive="#ec4899" emissiveIntensity={0.08} />
      </mesh>

      {/* Ring charm */}
      <mesh position={[0.9, 1.02, 0.08]} rotation={[0.4, 0, 0.2]}>
        <torusGeometry args={[0.07, 0.018, 10, 24]} />
        <meshStandardMaterial color="#ddd6fe" metalness={0.7} roughness={0.2} />
      </mesh>

      {/* Buttons - pastel colored */}
      <mesh
        position={[-0.22, -0.92, 0.58 + pressDepth(0)]}
        {...bindButton(0)}
        castShadow
      >
        <sphereGeometry args={[0.09, 20, 20]} />
        <meshPhysicalMaterial color="#fed7aa" roughness={0.2} clearcoat={0.5} />
      </mesh>
      <mesh position={[0, -0.98, 0.52 + pressDepth(1)]} {...bindButton(1)} castShadow>
        <sphereGeometry args={[0.09, 20, 20]} />
        <meshPhysicalMaterial color="#bae6fd" roughness={0.2} clearcoat={0.5} />
      </mesh>
      <mesh position={[0.22, -0.92, 0.58 + pressDepth(2)]} {...bindButton(2)} castShadow>
        <sphereGeometry args={[0.09, 20, 20]} />
        <meshPhysicalMaterial color="#bbf7d0" roughness={0.2} clearcoat={0.5} />
      </mesh>
    </group>
  )
}

function LcdMesh({
  sim,
  animTRef,
}: {
  sim: PetSimState
  animTRef: RefObject<number>
}) {
  const canvas = useMemo(() => {
    const c = document.createElement('canvas')
    c.width = LCD_WIDTH
    c.height = LCD_HEIGHT
    return c
  }, [])

  const material = useMemo(() => {
    const tex = new CanvasTexture(canvas)
    tex.magFilter = NearestFilter
    tex.minFilter = NearestFilter
    tex.colorSpace = SRGBColorSpace
    tex.needsUpdate = true
    return new MeshBasicMaterial({ map: tex, toneMapped: false })
  }, [canvas])

  useFrame(() => {
    const ctx = canvas.getContext('2d')
    if (!ctx) return
    drawLcdFrame(ctx, sim, animTRef.current)
    const map = material.map as CanvasTexture
    map.needsUpdate = true
  })

  return (
    <mesh material={material} position={[0, LCD_CY, LCD_Z]}>
      <planeGeometry args={[LCD_PLANE_W, LCD_PLANE_H]} />
    </mesh>
  )
}
