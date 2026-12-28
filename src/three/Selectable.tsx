import { Line } from '@react-three/drei'
import { useFrame, useThree } from '@react-three/fiber'
import { useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import type * as THREE from 'three'
import type { PartId } from '../types'
import { CabinContext } from './context'

interface Props {
  part: PartId
  /** Outline box: size and centre in the wrapper's local space. */
  box: { size: [number, number, number]; center: [number, number, number] }
  children: ReactNode
}

/** Raycasts also hit walls hidden by the cutaway, so those hits must fall through to what is visible. */
function isShown(o: THREE.Object3D | null) {
  for (; o; o = o.parent) if (!o.visible) return false
  return true
}

/** Makes a component hoverable and clickable, and outlines it when selected. */
export function Selectable({ part, box, children }: Props) {
  const { onSelect, onHover, flash } = useContext(CabinContext)
  const [hover, setHover] = useState(false)
  const line = useRef<THREE.Object3D & { material: THREE.Material }>(null)
  const glow = useRef(0)
  const invalidate = useThree((s) => s.invalidate)
  const [w, h, d] = box.size
  const points = useMemo(() => {
    const [x, y, z] = [w / 2, h / 2, d / 2]
    const c = (a: number, b: number, e: number) => [a * x, b * y, e * z] as [number, number, number]
    const out: [number, number, number][] = []
    for (const a of [-1, 1]) for (const b of [-1, 1]) out.push(c(-1, a, b), c(1, a, b), c(a, -1, b), c(a, 1, b), c(a, b, -1), c(a, b, 1))
    return out
  }, [w, h, d])

  useEffect(() => { if (flash && flash.part === part && flash.n) { glow.current = 1.6; invalidate() } }, [flash, part, invalidate])
  useFrame((_, dt) => {
    if (!line.current) return
    if (glow.current > 0) { glow.current -= Math.min(dt, 0.05); invalidate() }
    const opacity = hover ? 0.9 : Math.max(0, Math.min(1, glow.current))
    line.current.visible = opacity > 0.01
    line.current.material.opacity = opacity
  })

  if (!onSelect) return <group>{children}</group>
  return (
    <group
      onClick={(e) => { if (e.delta < 5 && isShown(e.eventObject)) { e.stopPropagation(); onSelect(part) } }}
      onPointerOver={(e) => { if (!isShown(e.eventObject)) return; e.stopPropagation(); setHover(true); onHover?.(part); invalidate() }}
      onPointerOut={() => { if (!hover) return; setHover(false); onHover?.(null); invalidate() }}
    >
      {children}
      <Line ref={line as never} points={points} segments color="#c9a25c" lineWidth={2} transparent
        position={box.center} userData={{ helper: true }} raycast={() => null} renderOrder={10} />
    </group>
  )
}
