import { useContext, useMemo } from 'react'
import * as THREE from 'three'
import { CabinContext } from './context'
import { shell } from './shell'
import { SHELL } from './geometry'
import { makeMetal, makePlain, useSurface } from './materialFactory'
import { Panel } from './Panel'
import { Selectable } from './Selectable'

const joint = makePlain('#3a3834', 0.9)

/** Soft contact darkening where the floor meets the walls. */
function useEdgeShade() {
  return useMemo(() => {
    const c = document.createElement('canvas'); c.width = c.height = 256
    const ctx = c.getContext('2d')!
    const img = ctx.createImageData(256, 256)
    for (let y = 0; y < 256; y++) for (let x = 0; x < 256; x++) {
      const d = Math.min(x, 255 - x, y, 255 - y) / 255
      img.data[(y * 256 + x) * 4 + 3] = 150 * Math.exp(-d * 26)
    }
    ctx.putImageData(img, 0, 0)
    return new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(c), transparent: true, depthWrite: false })
  }, [])
}

export function CabinFloor({ W, D }: { W: number; D: number }) {
  const { config, find } = useContext(CabinContext)
  const source = find(config.parts.floor.materialId)
  const surface = useSurface(source, config.parts.floor)
  const shade = useEdgeShade()
  const railColor = find(config.parts.handrail.materialId)?.look.color ?? '#cccccc'
  const inlay = useMemo(() => makeMetal(railColor, 0.25), [railColor])
  const tiles = source?.look.texture === 'granite-dark' || source?.look.texture === 'stone-beige'
  const m = 0.13
  const lines = (L: number) => { const out: number[] = []; for (let x = -L / 2 + (L % 0.6) / 2 + (L % 0.6 < 0.1 ? 0.6 : 0); x < L / 2 - 0.05; x += 0.6) if (x > -L / 2 + 0.05) out.push(x); return out }
  return (
    <Selectable part="floor" box={{ size: [W - 0.02, 0.01, D - 0.02], center: [0, 0.008, 0] }}>
      <Panel size={[W + SHELL * 2, 0.05, D + SHELL]} bevel={0} position={[0, -0.045, -SHELL / 2]} material={shell} />
      <Panel size={[W, 0.02, D]} bevel={0} position={[0, -0.01, 0]} offset={[0.3, 0.2]} material={surface} />
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.0012, 0]} material={shade} raycast={() => null}><planeGeometry args={[W, D]} /></mesh>
      {tiles && lines(W).map((x) => <mesh key={`x${x}`} position={[x, 0.0002, 0]} material={joint}><boxGeometry args={[0.0025, 0.0008, D]} /></mesh>)}
      {tiles && lines(D).map((z) => <mesh key={`z${z}`} position={[0, 0.0002, z]} material={joint}><boxGeometry args={[W, 0.0008, 0.0025]} /></mesh>)}
      {config.modelId === 'luxury' && [
        [0, -D / 2 + m, W - m * 2, 0.012], [0, D / 2 - m, W - m * 2, 0.012],
        [-W / 2 + m, 0, 0.012, D - m * 2 + 0.012], [W / 2 - m, 0, 0.012, D - m * 2 + 0.012],
      ].map(([x, z, w, d], i) => <mesh key={i} position={[x, 0.0006, z]} material={inlay} receiveShadow><boxGeometry args={[w, 0.0014, d]} /></mesh>)}
    </Selectable>
  )
}
