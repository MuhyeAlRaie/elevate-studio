import { useContext, useEffect, useMemo } from 'react'
import * as THREE from 'three'
import { CabinContext } from './context'
import { shell } from './shell'
import { SHELL } from './geometry'
import { useSurface } from './materialFactory'
import { Panel } from './Panel'
import { Selectable } from './Selectable'

const DROP = 0.07

/** Eight-fold star lattice used by the decorative ceiling (white = open, lets light through). */
function drawLattice() {
  const S = 512
  const c = document.createElement('canvas'); c.width = c.height = S
  const g = c.getContext('2d')!
  g.fillStyle = '#fff'; g.fillRect(0, 0, S, S)
  g.strokeStyle = '#000'; g.lineWidth = 15; g.lineJoin = 'miter'
  const star = (cx: number, cy: number, r: number) => {
    for (const rot of [0, Math.PI / 4]) {
      g.beginPath()
      for (let i = 0; i < 4; i++) { const a = rot + Math.PI / 4 + (i * Math.PI) / 2; g[i ? 'lineTo' : 'moveTo'](cx + r * Math.cos(a), cy + r * Math.sin(a)) }
      g.closePath(); g.stroke()
    }
  }
  const r = S / 4 * Math.SQRT2 * 0.71
  for (const x of [0, S / 2, S]) for (const y of [0, S / 2, S]) star(x, y, r)
  g.lineWidth = 11
  for (const x of [S / 4, (3 * S) / 4]) for (const y of [S / 4, (3 * S) / 4]) { g.beginPath(); g.arc(x, y, S * 0.052, 0, 7); g.stroke() }
  return c
}

export function CabinCeiling({ W, D, H, glow }: { W: number; D: number; H: number; glow: THREE.MeshBasicMaterial }) {
  const { config, find } = useContext(CabinContext)
  const source = find(config.parts.ceiling.materialId)
  const surface = useSurface(source, config.parts.ceiling)
  const variant = source?.ceiling ?? 'linear'
  const y = H - DROP
  const lattice = useMemo(() => {
    const t = new THREE.CanvasTexture(drawLattice()); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8
    return t
  }, [])
  const screen = useMemo(() => {
    const m = surface.clone(); m.onBeforeCompile = surface.onBeforeCompile
    const inv = lattice.clone(); inv.repeat.setScalar(1 / 0.36); inv.needsUpdate = true
    m.alphaMap = inv; m.alphaTest = 0.5; m.side = THREE.DoubleSide
    // alphaMap keeps the dark lines, so flip it.
    const c = m.onBeforeCompile
    m.onBeforeCompile = (s, r) => { c.call(m, s, r); s.fragmentShader = s.fragmentShader.replace('#include <alphamap_fragment>', 'diffuseColor.a *= 1.0 - texture2D( alphaMap, vAlphaMapUv ).g;') }
    m.customProgramCacheKey = () => 'lattice'
    return m
  }, [surface, lattice])
  useEffect(() => () => screen.dispose(), [screen])

  const squares = useMemo(() => {
    const nx = W > 1.5 ? 3 : 2, nz = D > 1.5 ? 3 : 2
    const out: [number, number, number][] = []
    const s = Math.min((W * 0.78) / nx, (D * 0.78) / nz) * 0.72
    for (let i = 0; i < nx; i++) for (let k = 0; k < nz; k++) out.push([((i + 0.5) / nx - 0.5) * W * 0.86, ((k + 0.5) / nz - 0.5) * D * 0.86, s])
    return out
  }, [W, D])

  return (
    <group userData={{ cut: 'ceiling' }}>
      <Selectable part="ceiling" box={{ size: [W - 0.03, 0.02, D - 0.03], center: [0, y - 0.01, 0] }}>
        <Panel size={[W + SHELL * 2, SHELL, D + SHELL]} bevel={0} position={[0, H + SHELL / 2, -SHELL / 2]} material={shell} castShadow={false} />
        {variant === 'linear' && (
          <>
            {/* Three tray sections with light slots between them, floating off the walls. */}
            {[-1, 0, 1].map((i) => {
              const inner = W - 0.1, slot = 0.045, w = (inner - slot * 2) / 3
              return <Panel key={i} size={[w, 0.022, D - 0.1]} bevel={0.004} position={[i * (w + slot), y, 0]} material={surface} castShadow={false} />
            })}
            <mesh position={[0, H - 0.012, 0]} rotation={[Math.PI / 2, 0, 0]} material={glow}><planeGeometry args={[W, D]} /></mesh>
          </>
        )}
        {variant === 'square' && (
          <>
            <Panel size={[W, 0.02, D]} bevel={0} position={[0, y, 0]} material={surface} castShadow={false} />
            {squares.map(([x, z, s]) => (
              <group key={`${x}${z}`} position={[x, y - 0.011, z]}>
                <Panel size={[s + 0.03, 0.012, s + 0.03]} bevel={0.004} material={surface} castShadow={false} />
                <mesh position={[0, -0.0072, 0]} rotation={[Math.PI / 2, 0, 0]} material={glow}><planeGeometry args={[s, s]} /></mesh>
              </group>
            ))}
          </>
        )}
        {variant === 'circular' && (
          <>
            <Panel size={[W, 0.02, D]} bevel={0} position={[0, y, 0]} material={surface} castShadow={false} />
            {(() => {
              const r = Math.min(W, D) * 0.36
              return (
                <group position={[0, y - 0.012, 0]} rotation={[Math.PI / 2, 0, 0]}>
                  <mesh position={[0, 0, 0.004]} material={glow}><ringGeometry args={[r * 0.8, r, 96]} /></mesh>
                  <mesh position={[0, 0, 0.004]} material={glow}><circleGeometry args={[r * 0.4, 64]} /></mesh>
                  {[r, r * 0.8, r * 0.4].map((q) => <mesh key={q} material={surface}><torusGeometry args={[q, 0.008, 12, 96]} /></mesh>)}
                </group>
              )
            })()}
          </>
        )}
        {variant === 'decorative' && (() => {
          const b = 0.2
          return (
            <>
              {/* Stepped frame around a back-lit lattice. */}
              {[[0, -D / 2 + b / 2, W, b], [0, D / 2 - b / 2, W, b], [-W / 2 + b / 2, 0, b, D - b * 2], [W / 2 - b / 2, 0, b, D - b * 2]].map(([x, z, w, d], i) => (
                <Panel key={i} size={[w, 0.05, d]} bevel={0.006} position={[x, y, z]} material={surface} castShadow={false} />
              ))}
              {[[0, -D / 2 + b + 0.02, W - b * 2, 0.04], [0, D / 2 - b - 0.02, W - b * 2, 0.04], [-W / 2 + b + 0.02, 0, 0.04, D - b * 2 - 0.08], [W / 2 - b - 0.02, 0, 0.04, D - b * 2 - 0.08]].map(([x, z, w, d], i) => (
                <Panel key={`s${i}`} size={[w, 0.03, d]} bevel={0.005} position={[x, y + 0.02, z]} material={surface} castShadow={false} />
              ))}
              <Lattice w={W - b * 2 - 0.06} d={D - b * 2 - 0.06} y={y + 0.012} material={screen} />
              <mesh position={[0, H - 0.014, 0]} rotation={[Math.PI / 2, 0, 0]} material={glow}><planeGeometry args={[W - b * 1.6, D - b * 1.6]} /></mesh>
              {[-1, 1].flatMap((sx) => [-1, 1].map((sz) => (
                <group key={`${sx}${sz}`} position={[sx * (W / 2 - b / 2), y - 0.026, sz * (D / 2 - b / 2)]} rotation={[Math.PI / 2, 0, 0]}>
                  <mesh material={glow} position={[0, 0, 0.001]}><circleGeometry args={[0.03, 32]} /></mesh>
                  <mesh material={surface}><torusGeometry args={[0.034, 0.006, 10, 40]} /></mesh>
                </group>
              )))}
            </>
          )
        })()}
      </Selectable>
    </group>
  )
}

function Lattice({ w, d, y, material }: { w: number; d: number; y: number; material: THREE.Material }) {
  const geometry = useMemo(() => {
    const g = new THREE.PlaneGeometry(w, d)
    const p = g.attributes.position, uv = g.attributes.uv
    for (let i = 0; i < p.count; i++) uv.setXY(i, p.getX(i), p.getY(i))
    return g
  }, [w, d])
  useEffect(() => () => geometry.dispose(), [geometry])
  return <mesh geometry={geometry} material={material} position={[0, y, 0]} rotation={[Math.PI / 2, 0, 0]} />
}
