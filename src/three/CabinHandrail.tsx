import { useContext } from 'react'
import * as THREE from 'three'
import { CabinContext } from './context'
import { COP } from './geometry'
import { useSurface } from './materialFactory'
import { Selectable } from './Selectable'

const Y = 0.9
const OFF = 0.062
const R = 0.019

/** One rail along local x, standing off the wall at z = 0. */
function Rail({ length, material }: { length: number; material: THREE.Material }) {
  const n = Math.max(2, Math.round(length / 0.7) + 1)
  const inset = Math.min(0.14, length * 0.15)
  return (
    <group>
      <mesh position={[0, 0, OFF]} rotation={[0, 0, Math.PI / 2]} material={material} castShadow><cylinderGeometry args={[R, R, length, 28]} /></mesh>
      {[-1, 1].map((s) => (
        <group key={s} position={[(s * length) / 2, 0, OFF]}>
          <mesh material={material}><sphereGeometry args={[R, 24, 16]} /></mesh>
        </group>
      ))}
      {Array.from({ length: n }, (_, i) => -length / 2 + inset + ((length - inset * 2) * i) / (n - 1)).map((x) => (
        <group key={x} position={[x, 0, 0]}>
          <mesh position={[0, 0, OFF / 2]} rotation={[Math.PI / 2, 0, 0]} material={material} castShadow><cylinderGeometry args={[0.007, 0.007, OFF, 16]} /></mesh>
          <mesh position={[0, 0, 0.004]} rotation={[Math.PI / 2, 0, 0]} material={material}><cylinderGeometry args={[0.024, 0.026, 0.008, 28]} /></mesh>
        </group>
      ))}
    </group>
  )
}

export function CabinHandrail({ W, D }: { W: number; D: number }) {
  const { config, find } = useContext(CabinContext)
  const surface = useSurface(find(config.parts.handrail.materialId), config.parts.handrail)
  const m = 0.13
  const side = D - m * 2
  // The right-hand rail stops short of the control panel.
  const right = D - m - COP.inset - COP.width / 2 - 0.09
  const box = (l: number) => ({ size: [l + 0.05, 0.07, 0.1] as [number, number, number], center: [0, 0, 0.045] as [number, number, number] })
  return (
    <>
      <group userData={{ cut: 'rear' }}><group position={[0, Y, -D / 2 + 0.002]}><Selectable part="handrail" box={box(W - m * 2)}><Rail length={W - m * 2} material={surface} /></Selectable></group></group>
      <group userData={{ cut: 'left' }}><group position={[-W / 2 + 0.002, Y, 0]} rotation={[0, Math.PI / 2, 0]}><Selectable part="handrail" box={box(side)}><Rail length={side} material={surface} /></Selectable></group></group>
      <group userData={{ cut: 'right' }}><group position={[W / 2 - 0.002, Y, -D / 2 + m + right / 2]} rotation={[0, -Math.PI / 2, 0]}><Selectable part="handrail" box={box(right)}><Rail length={right} material={surface} /></Selectable></group></group>
    </>
  )
}
