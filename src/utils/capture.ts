import * as THREE from 'three'
import { poseFor } from '../three/CameraRig'
import { applyCutaway } from '../three/context'
import type { ViewId } from './editor'

/** Set by the live 3D canvas while it is mounted. */
export const stage: { gl?: THREE.WebGLRenderer; scene?: THREE.Scene; camera?: THREE.Camera; invalidate?: () => void } = {}

/** Renders the current cabin from a named view, independent of where the user's camera is. */
export function captureView(view: ViewId, width: number, height: number, dims: { W: number; D: number; H: number }, type = 'image/jpeg', quality = 0.9): string | null {
  const { gl, scene, camera, invalidate } = stage
  if (!gl || !scene || !camera) return null
  const { W, D, H } = dims
  const pose = poseFor(view, W, D, H, width / height)
  const cam = new THREE.PerspectiveCamera(pose.fov, width / height, 0.02, 60)
  cam.position.copy(pose.position); cam.lookAt(pose.target); cam.updateMatrixWorld()
  const size = gl.getSize(new THREE.Vector2())
  const ratio = gl.getPixelRatio()
  const helpers: THREE.Object3D[] = []
  scene.traverse((o) => { if (o.userData.helper && o.visible) { o.visible = false; helpers.push(o) } })
  try {
    gl.setPixelRatio(1)
    gl.setSize(width, height, false)
    applyCutaway(scene, cam.position, W, D, H, view === 'entrance')
    gl.render(scene, cam)
    return gl.domElement.toDataURL(type, quality)
  } catch {
    return null
  } finally {
    helpers.forEach((o) => { o.visible = true })
    gl.setPixelRatio(ratio)
    gl.setSize(size.x, size.y, false)
    invalidate?.()
  }
}
