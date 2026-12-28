import { useEffect, useMemo } from 'react'
import * as THREE from 'three'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'

/**
 * A softly bevelled box whose UVs are measured in metres, so every material
 * keeps its real-world scale when the cabin is resized.
 */
export function makePanel(w: number, h: number, d: number, bevel = 0.002, u = 0, v = 0): THREE.BufferGeometry {
  const r = Math.min(bevel, w / 2.01, h / 2.01, d / 2.01)
  const g = r > 0 ? new RoundedBoxGeometry(w, h, d, 2, r) : new THREE.BoxGeometry(w, h, d)
  const p = g.attributes.position
  const n = g.attributes.normal
  const uv = g.attributes.uv
  for (let i = 0; i < p.count; i++) {
    const ax = Math.abs(n.getX(i)), ay = Math.abs(n.getY(i)), az = Math.abs(n.getZ(i))
    const x = p.getX(i), y = p.getY(i), z = p.getZ(i)
    if (az >= ax && az >= ay) uv.setXY(i, x + u, y + v)
    else if (ax >= ay) uv.setXY(i, z + u, y + v)
    else uv.setXY(i, x + u, -z + v)
  }
  return g
}

export function usePanel(w: number, h: number, d: number, bevel = 0.002, u = 0, v = 0) {
  const g = useMemo(() => makePanel(w, h, d, bevel, u, v), [w, h, d, bevel, u, v])
  useEffect(() => () => g.dispose(), [g])
  return g
}

/** Shell thickness of the structural cabin, in metres. */
export const SHELL = 0.045
/** Depth of the decorative panels in front of the shell. */
export const PANEL = 0.014

export const metres = (d: { width: number; depth: number; height: number }) => ({ W: d.width / 1000, D: d.depth / 1000, H: d.height / 1000 })

export const doorSize = (W: number, H: number) => ({
  width: THREE.MathUtils.clamp(W * 0.6, 0.7, 1.1),
  height: Math.min(2.1, H - 0.2),
})
/** Control panel placement on the right-hand wall, near the entrance. */
export const COP = { width: 0.25, height: 1.3, y: 1.27, inset: 0.3 }
