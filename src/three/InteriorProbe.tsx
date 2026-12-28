import { useFrame, useThree } from '@react-three/fiber'
import { useEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import { showWholeCabin } from './context'
import { probe, textureState } from './materialFactory'

/**
 * Captures the inside of the cabin into a cube map and uses it as the light and
 * reflection source for every interior surface. It runs only when the design
 * changes, not on every frame.
 */
export function InteriorProbe({ W, D, H, signature }: { W: number; D: number; H: number; signature: string }) {
  const { gl, scene, invalidate } = useThree()
  const loaded = textureState.use((s) => s.loaded)
  const passes = useRef(0)
  const wait = useRef(0)

  const rig = useMemo(() => {
    const cube = new THREE.WebGLCubeRenderTarget(256, { type: THREE.HalfFloatType, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter })
    return { cube, camera: new THREE.CubeCamera(0.03, 30, cube), pmrem: new THREE.PMREMGenerator(gl), target: null as THREE.WebGLRenderTarget | null }
  }, [gl])
  useEffect(() => () => { rig.cube.dispose(); rig.target?.dispose(); rig.pmrem.dispose(); scene.environment = null }, [rig, scene])

  useEffect(() => {
    probe.probeMin.value.set(-W / 2, 0, -D / 2)
    probe.probeMax.value.set(W / 2, H, D / 2)
    probe.probePos.value.set(0, H * 0.5, 0)
    // Two passes give light a second bounce.
    passes.current = 2
    wait.current = 1
    invalidate()
  }, [W, D, H, signature, loaded, invalidate])

  useFrame(() => {
    if (!passes.current) return
    invalidate()
    if (wait.current-- > 0) return
    const restore = showWholeCabin(scene)
    rig.camera.position.set(0, H * 0.5, 0)
    rig.camera.update(gl, scene)
    restore()
    const next = rig.pmrem.fromCubemap(rig.cube.texture)
    rig.target?.dispose()
    rig.target = next
    scene.environment = next.texture
    scene.environmentIntensity = 1.25
    passes.current--
  })
  return null
}
