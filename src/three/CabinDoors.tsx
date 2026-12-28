import { useFrame, useThree } from '@react-three/fiber'
import { useContext, useMemo, useRef } from 'react'
import * as THREE from 'three'
import { CabinContext } from './context'
import { doorSize } from './geometry'
import { makePlain, useSurface } from './materialFactory'
import { Panel } from './Panel'
import { Selectable } from './Selectable'
import { FLOORS, travel } from './travel'
import { useCanvasTexture } from './useCanvasTexture'

const gapMat = makePlain('#0c0d0f', 0.9)
const sillMat = makePlain('#9a9da2', 0.4, 1)

/** Front returns, header, two-leaf car doors, and the landing side seen from the lobby. */
export function CabinDoors({ W, D, H, lobby, onMoved }: { W: number; D: number; H: number; lobby: THREE.Texture | null; onMoved: () => void }) {
  const { config, find, doorsOpen } = useContext(CabinContext)
  const source = find(config.parts.doors.materialId)
  const inner = useSurface(source, config.parts.doors)
  const outer = useSurface(source, config.parts.doors, { lobby })
  const { width: dw, height: dh } = doorSize(W, H)
  const side = (W - dw) / 2
  const z = D / 2
  const invalidate = useThree((s) => s.invalidate)
  const t = useRef(doorsOpen ? 1 : 0)
  const leaves = useRef<(THREE.Group | null)[]>([])
  const moving = useRef(false)

  useFrame((_, dt) => {
    const goal = doorsOpen ? 1 : 0
    const d = goal - t.current
    if (Math.abs(d) > 0.001) {
      moving.current = true
      // Ease in and out like a real operator, about 1.8 s of travel.
      t.current += Math.sign(d) * Math.min(Math.abs(d), Math.min(dt, 0.05) * (0.12 + 2.1 * Math.sqrt(Math.max(0, t.current * (1 - t.current)))))
      invalidate()
    } else if (moving.current) { t.current = goal; moving.current = false; onMoved() }
    leaves.current.forEach((g, i) => { if (g) g.position.x = (i % 2 ? 1 : -1) * (dw / 4 + t.current * (dw / 2 - 0.02)) })
  })

  const wallMat = useMemo(() => new THREE.MeshStandardMaterial({ color: '#dfe2e5', roughness: 0.92, envMap: lobby, envMapIntensity: 0.8 }), [lobby])
  const floorMat = useMemo(() => new THREE.MeshStandardMaterial({ color: '#c3c7cb', roughness: 0.35, envMap: lobby, envMapIntensity: 0.6 }), [lobby])
  const FAR = 7
  return (
    <>
      <group userData={{ cut: 'front' }}>
        <Selectable part="doors" box={{ size: [dw, dh, 0.02], center: [0, dh / 2, z + 0.04] }}>
          {[-1, 1].map((s) => <Panel key={s} size={[side, H, 0.03]} position={[s * (dw / 2 + side / 2), H / 2, z + 0.015]} offset={[s, 0]} material={inner} />)}
          <Panel size={[dw, H - dh, 0.03]} position={[0, dh + (H - dh) / 2, z + 0.015]} offset={[0.4, 0]} material={inner} />
          {[0, 1].map((i) => (
            <group key={i} ref={(g) => { leaves.current[i] = g }} position={[(i ? 1 : -1) * (dw / 4), 0, z + 0.05]}>
              <Panel size={[dw / 2 - 0.002, dh, 0.03]} position={[0, dh / 2, 0]} offset={[i * 0.5, 0]} material={inner} />
            </group>
          ))}
        </Selectable>
        <mesh position={[0, -0.012, z + 0.1]} material={sillMat}><boxGeometry args={[dw + 0.02, 0.024, 0.2]} /></mesh>
        {[0.05, 0.075, 0.13, 0.155].map((o) => <mesh key={o} position={[0, 0.0006, z + o]} material={gapMat}><boxGeometry args={[dw, 0.001, 0.006]} /></mesh>)}
      </group>

      <group userData={{ cut: 'lobby' }}>
        <Selectable part="doors" box={{ size: [dw + 0.02, dh, 0.02], center: [0, dh / 2, z + 0.16] }}>
          {[0, 1].map((i) => (
            <group key={i} ref={(g) => { leaves.current[i + 2] = g }} position={[(i ? 1 : -1) * (dw / 4), 0, z + 0.14]}>
              <Panel size={[dw / 2 - 0.0015, dh, 0.03]} position={[0, dh / 2, 0]} offset={[i * 0.5 + 0.2, 0]} material={outer} />
            </group>
          ))}
          {/* Architrave */}
          {[-1, 1].map((s) => <Panel key={s} size={[0.09, dh + 0.09, 0.13]} position={[s * (dw / 2 + 0.045), (dh + 0.09) / 2, z + 0.225]} material={outer} offset={[s, 0]} />)}
          <Panel size={[dw, 0.09, 0.13]} position={[0, dh + 0.045, z + 0.225]} material={outer} />
        </Selectable>
        {/* Lobby wall and floor */}
        {[-1, 1].map((s) => <mesh key={s} position={[s * (dw / 2 + 0.09 + FAR / 2), 2, z + 0.21]} material={wallMat} receiveShadow><boxGeometry args={[FAR, 4, 0.1]} /></mesh>)}
        <mesh position={[0, dh + 0.09 + (4 - dh - 0.09) / 2, z + 0.21]} material={wallMat} receiveShadow><boxGeometry args={[dw + 0.18, 4 - dh - 0.09, 0.1]} /></mesh>
        {[-1, 1].map((s) => <mesh key={`k${s}`} position={[s * (dw / 2 + 0.09 + FAR / 2), 0.05, z + 0.265]} material={floorMat}><boxGeometry args={[FAR, 0.1, 0.012]} /></mesh>)}
        <mesh position={[0, -0.024, z + 0.2 + FAR / 2]} material={floorMat} receiveShadow><boxGeometry args={[FAR * 2 + 2, 0.048, FAR]} /></mesh>
        <LandingFixtures x={dw / 2 + 0.3} y={1.1} z={z + 0.262} top={dh + 0.24} lobby={lobby} />
      </group>
    </>
  )
}

function LandingFixtures({ x, y, z, top, lobby }: { x: number; y: number; z: number; top: number; lobby: THREE.Texture | null }) {
  const { company } = useContext(CabinContext)
  const accent = company?.secondary ?? '#c9a25c'
  const floor = travel.use((s) => s.floor)
  const target = travel.use((s) => s.target)
  const plate = useMemo(() => new THREE.MeshStandardMaterial({ color: '#c9ccd0', metalness: 1, roughness: 0.35, envMap: lobby }), [lobby])
  const lit = useMemo(() => new THREE.MeshBasicMaterial({ color: accent }), [accent])
  const display = useCanvasTexture(256, 96, (g) => {
    g.fillStyle = '#0d0e10'; g.fillRect(0, 0, 256, 96)
    g.fillStyle = '#ffd9a0'; g.textAlign = 'center'; g.textBaseline = 'middle'
    g.font = '600 62px "Alexandria Variable", sans-serif'; g.fillText(FLOORS[floor], 150, 51)
    const up = target >= floor
    g.beginPath(); g.moveTo(74, up ? 28 : 66); g.lineTo(96, up ? 62 : 32); g.lineTo(52, up ? 62 : 32); g.fill()
  }, [floor, target])
  return (
    <>
      <group position={[x, y, z]}>
        <mesh material={plate} castShadow><boxGeometry args={[0.085, 0.23, 0.008]} /></mesh>
        {[0.045, -0.045].map((dy) => (
          <group key={dy} position={[0, dy, 0.005]}>
            <mesh material={lit}><torusGeometry args={[0.023, 0.0028, 10, 48]} /></mesh>
            <mesh rotation={[Math.PI / 2, 0, 0]} material={plate}><cylinderGeometry args={[0.019, 0.019, 0.008, 32]} /></mesh>
          </group>
        ))}
      </group>
      <mesh position={[0, top, z]}><boxGeometry args={[0.24, 0.09, 0.01]} /><meshBasicMaterial map={display} toneMapped={false} /></mesh>
    </>
  )
}
