import { createContext } from 'react'
import * as THREE from 'three'
import type { Company, DesignConfig, Material, PartId } from '../types'

export interface CabinContextValue {
  config: DesignConfig
  find: (id: string) => Material | undefined
  company: Company | null
  doorsOpen: boolean
  flash?: { part: PartId | null; n: number }
  onSelect?: (part: PartId) => void
  onHover?: (part: PartId | null) => void
}
export const CabinContext = createContext<CabinContextValue>(null!)

export type CutId = 'left' | 'right' | 'rear' | 'front' | 'ceiling' | 'lobby'

function eachCut(scene: THREE.Object3D, fn: (o: THREE.Object3D, cut: CutId) => void) {
  scene.traverse((o) => { if (o.userData.cut) fn(o, o.userData.cut as CutId) })
}

/** Hides the walls between the camera and the interior, like an architectural section. */
export function applyCutaway(scene: THREE.Object3D, cam: THREE.Vector3, W: number, D: number, H: number, showFront: boolean) {
  const hidden: Record<CutId, boolean> = {
    left: cam.x < -W / 2, right: cam.x > W / 2, rear: cam.z < -D / 2, ceiling: cam.y > H,
    front: cam.z > D / 2 && !showFront,
    lobby: !showFront && cam.z > D / 2,
  }
  eachCut(scene, (o, cut) => { o.visible = !hidden[cut] })
}

/** Temporarily shows the closed cabin (for reflections) and returns a restore function. */
export function showWholeCabin(scene: THREE.Object3D) {
  const undo: (() => void)[] = []
  const set = (o: THREE.Object3D, v: boolean) => { const was = o.visible; o.visible = v; undo.push(() => { o.visible = was }) }
  scene.traverse((o) => {
    if (o.userData.cut) set(o, true)
    if (o.userData.helper || o.userData.mirror) set(o, false)
  })
  return () => undo.reverse().forEach((fn) => fn())
}
