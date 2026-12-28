import { useContext, useMemo } from 'react'
import type * as THREE from 'three'
import type { PartId } from '../types'
import { CabinContext } from './context'
import { shell } from './shell'
import { COP, PANEL, SHELL } from './geometry'
import { makeMetal, makePlain, useSurface } from './materialFactory'
import { Panel } from './Panel'
import { PlanarMirror } from './PlanarMirror'
import { Selectable } from './Selectable'

interface Rect { x: number; y: number; w: number; h: number; raised?: boolean }
interface Layout { panels: Rect[]; inlays: Rect[]; field?: Rect[] }

/** Divides one wall into panels. x runs across the wall from its centre, y from the floor. */
function layoutFor(model: string, L: number, H: number, part: PartId): Layout {
  const rear = part === 'wallRear'
  const gap = 0.007
  if (model === 'luxury') {
    const inlay = 0.014
    const cols = rear ? [0.19, 0.62, 0.19] : [0.3, 0.4, 0.3]
    const panels: Rect[] = []; const inlays: Rect[] = []
    let x = -L / 2
    cols.forEach((c, i) => {
      const w = c * L
      panels.push({ x: x + w / 2, y: H / 2, w: w - (i === 1 ? inlay * 2 : 0), h: H })
      if (i === 1) inlays.push({ x: x + inlay / 2, y: H / 2, w: inlay, h: H }, { x: x + w - inlay / 2, y: H / 2, w: inlay, h: H })
      x += w
    })
    return { panels, inlays }
  }
  if (model === 'classic') {
    const cols = Math.max(2, Math.round(L / 0.5))
    const cw = L / cols
    const dado = 0.78
    const field: Rect[] = [{ x: 0, y: H / 2, w: L, h: H }]
    const panels: Rect[] = []
    for (let i = 0; i < cols; i++) {
      const x = -L / 2 + cw * (i + 0.5)
      panels.push({ x, y: (0.15 + dado - 0.05) / 2, w: cw - 0.1, h: dado - 0.2, raised: true })
      panels.push({ x, y: (dado + 0.06 + H - 0.1) / 2, w: cw - 0.1, h: H - dado - 0.16, raised: true })
    }
    // The rail breaks around the control panel on the right-hand wall.
    const cut = part === 'wallRight' ? COP.inset + COP.width / 2 + 0.02 : 0
    const stub = COP.inset - COP.width / 2 - 0.02
    const inlays: Rect[] = [{ x: -cut / 2, y: dado, w: L - cut, h: 0.034 }]
    if (cut && stub > 0.03) inlays.push({ x: L / 2 - stub / 2, y: dado, w: stub, h: 0.034 })
    return { panels, field, inlays }
  }
  const cols = Math.max(2, Math.round(L / 0.48))
  const cw = L / cols
  return { panels: Array.from({ length: cols }, (_, i) => ({ x: -L / 2 + cw * (i + 0.5), y: H / 2, w: cw - gap, h: H })), inlays: [] }
}

const seam = makePlain('#101113', 0.9)

function Wall({ part, length, height, position, rotation, trim }: {
  part: PartId; length: number; height: number; trim: THREE.Material
  position: [number, number, number]; rotation: [number, number, number]
}) {
  const { config, find } = useContext(CabinContext)
  const finish = config.parts[part]
  const source = find(finish.materialId)
  const surface = useSurface(source, finish)
  const rear = part === 'wallRear'
  const { panels, inlays, field } = useMemo(() => layoutFor(config.modelId, length, height, part), [config.modelId, length, height, part])
  const mirror = source?.look.mirror && finish.finish !== 'matte' && finish.finish !== 'satin'
  // Local +z faces into the cabin; the finished surface sits at z = 0.
  return (
    <group position={position} rotation={rotation}>
      <Selectable part={part} box={{ size: [length - 0.02, height - 0.02, 0.01], center: [0, height / 2, 0.01] }}>
        <Panel size={[length + (rear ? SHELL * 2 : 0), height, SHELL - PANEL]} bevel={0} position={[0, height / 2, -PANEL - (SHELL - PANEL) / 2]} material={shell} castShadow={false} />
        {field?.map((r, i) => <Panel key={`f${i}`} size={[r.w, r.h, PANEL]} position={[r.x, r.y, -PANEL / 2]} material={surface} />)}
        {panels.map((r, i) => (
          <Panel key={i} size={[r.w, r.h, r.raised ? 0.022 : PANEL]} bevel={r.raised ? 0.009 : 0.0025}
            position={[r.x, r.y, r.raised ? 0.001 : -PANEL / 2]} offset={[i * 0.37 + (part === 'wallLeft' ? 0.6 : 0), (i % 3) * 0.21]} material={surface} />
        ))}
        {inlays.map((r, i) => <Panel key={`i${i}`} size={[r.w, r.h, field ? 0.026 : 0.012]} bevel={0.004} position={[r.x, r.y, field ? 0.008 : -0.003]} material={trim} />)}
        {mirror && !field && <PlanarMirror size={[length, height]} position={[0, height / 2, 0.0015]} tint={source!.look.color} />}
        {mirror && panels.slice(1).map((r, i) => (
          <mesh key={`s${i}`} position={[r.x - r.w / 2 - 0.0035, height / 2, 0.002]} material={seam}><boxGeometry args={[0.003, height, 0.001]} /></mesh>
        ))}
      </Selectable>
    </group>
  )
}

export function CabinWalls({ W, D, H, glow }: { W: number; D: number; H: number; glow: THREE.Material }) {
  const { config, find } = useContext(CabinContext)
  const railColor = find(config.parts.handrail.materialId)?.look.color ?? '#cccccc'
  const trim = useMemo(() => makeMetal(railColor, 0.22), [railColor])
  const h = H
  return (
    <>
      <group userData={{ cut: 'rear' }}>
        <Wall part="wallRear" length={W} height={h} position={[0, 0, -D / 2]} rotation={[0, 0, 0]} trim={trim} />
        {config.modelId === 'luxury' && [-1, 1].map((s) => (
          <mesh key={s} position={[s * (W / 2 - 0.012), H / 2, -D / 2 + 0.012]} rotation={[0, -s * Math.PI / 4, 0]} material={glow}>
            <boxGeometry args={[0.013, H - 0.16, 0.004]} />
          </mesh>
        ))}
      </group>
      <group userData={{ cut: 'left' }}>
        <Wall part="wallLeft" length={D} height={h} position={[-W / 2, 0, 0]} rotation={[0, Math.PI / 2, 0]} trim={trim} />
      </group>
      <group userData={{ cut: 'right' }}>
        <Wall part="wallRight" length={D} height={h} position={[W / 2, 0, 0]} rotation={[0, -Math.PI / 2, 0]} trim={trim} />
      </group>
    </>
  )
}
