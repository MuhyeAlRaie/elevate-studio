import { OrbitControls } from '@react-three/drei'
import { useFrame, useThree } from '@react-three/fiber'
import { useEffect, useRef } from 'react'
import * as THREE from 'three'
import type { OrbitControls as Controls } from 'three-stdlib'
import type { ViewId } from '../utils/editor'
import { applyCutaway } from './context'
import { COP } from './geometry'

export interface CameraPose { position: THREE.Vector3; target: THREE.Vector3; fov: number }

const rad = THREE.MathUtils.degToRad

export function poseFor(view: ViewId, W: number, D: number, H: number, aspect: number): CameraPose {
  const v = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z)
  /** Distance at which a w x h frame fills the view. */
  const fit = (w: number, h: number, fov: number, pad = 1.12) => {
    const t = Math.tan(rad(fov) / 2)
    return Math.max((h * pad) / 2 / t, (w * pad) / 2 / t / aspect)
  }
  switch (view) {
    case 'interior': return { position: v(-W * 0.16, H * 0.58, D / 2 + fit(W, H, 40, 1.24)), target: v(0.015, H * 0.53, 0), fov: 40 }
    case 'inside': return { position: v(-W * 0.3, 1.58, D / 2 - 0.12), target: v(W * 0.06, 1.2, -D * 0.2), fov: aspect < 1 ? 88 : 74 }
    case 'entrance': return { position: v(0.55, 1.5, D / 2 + 0.2 + fit(W * 0.6 + 0.9, 2.75, 38)), target: v(0.02, 1.2, D / 2 + 0.2), fov: 38 }
    case 'exit': return { position: v(-W * 0.18, 1.55, -D / 2 + 0.16), target: v(W * 0.05, 1.18, D / 2 - 0.3), fov: aspect < 1 ? 90 : 78 }
    case 'panel': return { position: v(-W / 2 + 0.12, 1.42, D / 2 - COP.inset - 0.22), target: v(W / 2, 1.27, D / 2 - COP.inset), fov: THREE.MathUtils.clamp(THREE.MathUtils.radToDeg(2 * Math.atan(0.78 / (W - 0.15))), 36, 80) }
    case 'ceiling': return { position: v(-W * 0.1, 0.62, D / 2 + fit(W, H * 0.8, 50) * 0.72), target: v(0, H * 0.86, -D * 0.12), fov: 50 }
    case 'floor': return { position: v(-W * 0.12, H * 0.86, D / 2 + fit(W, H * 0.8, 50) * 0.72), target: v(0, 0.12, -D * 0.12), fov: 50 }
    case 'iso': return { position: v(-W / 2 - 2.3, H + 1.5, D / 2 + 3.4).multiplyScalar(Math.max(1, 0.95 / aspect)), target: v(0, H * 0.42, 0), fov: 34 }
  }
}

interface Props { view: { id: ViewId; n: number }; W: number; D: number; H: number; showFront: boolean }

/** Orbit controls plus smooth moves between named views, and the wall cutaway. */
export function CameraRig({ view, W, D, H, showFront }: Props) {
  const { camera, scene, size, invalidate } = useThree()
  const controls = useRef<Controls>(null)
  const move = useRef<{ from: CameraPose; to: CameraPose; t: number } | null>(null)
  const first = useRef(true)
  const dims = useRef({ W, D, H }); dims.current = { W, D, H }
  const aspect = size.width / Math.max(1, size.height)
  const aspectRef = useRef(aspect); aspectRef.current = aspect

  useEffect(() => {
    const { W, D, H } = dims.current
    const to = poseFor(view.id, W, D, H, aspectRef.current)
    const cam = camera as THREE.PerspectiveCamera
    if (first.current || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      first.current = false
      cam.position.copy(to.position); cam.fov = to.fov; cam.updateProjectionMatrix()
      controls.current?.target.copy(to.target); controls.current?.update()
    } else {
      move.current = { from: { position: cam.position.clone(), target: controls.current!.target.clone(), fov: cam.fov }, to, t: 0 }
    }
    invalidate()
  }, [view.id, view.n, camera, invalidate])

  // Refit the current view when the viewport shape changes a lot (panel toggles, fullscreen, rotation).
  const fitted = useRef(aspect)
  useEffect(() => {
    if (Math.abs(aspect - fitted.current) < 0.04 || !controls.current) return
    fitted.current = aspect
    const { W, D, H } = dims.current
    const cam = camera as THREE.PerspectiveCamera
    move.current = { from: { position: cam.position.clone(), target: controls.current.target.clone(), fov: cam.fov }, to: poseFor(view.id, W, D, H, aspect), t: 0 }
    invalidate()
  }, [aspect, camera, invalidate, view.id])

  useFrame((_, dt) => {
    const m = move.current
    const cam = camera as THREE.PerspectiveCamera
    if (m && controls.current) {
      m.t = Math.min(1, m.t + Math.min(dt, 0.05) / 1.05)
      const e = m.t < 0.5 ? 4 * m.t ** 3 : 1 - (-2 * m.t + 2) ** 3 / 2
      cam.position.lerpVectors(m.from.position, m.to.position, e)
      controls.current.target.lerpVectors(m.from.target, m.to.target, e)
      cam.fov = THREE.MathUtils.lerp(m.from.fov, m.to.fov, e)
      cam.updateProjectionMatrix()
      controls.current.update()
      if (m.t >= 1) move.current = null
      invalidate()
    }
    applyCutaway(scene, camera.position, W, D, H, showFront)
  })

  return (
    <OrbitControls
      ref={controls as never} makeDefault enableDamping dampingFactor={0.08} rotateSpeed={0.55} zoomSpeed={0.7} panSpeed={0.5}
      minDistance={0.12} maxDistance={9} minPolarAngle={0.15} maxPolarAngle={Math.PI * 0.8}
      onStart={() => { move.current = null }}
    />
  )
}
