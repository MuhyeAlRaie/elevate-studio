import { useFrame, useThree } from '@react-three/fiber'
import { useEffect, useRef, useState } from 'react'
import * as THREE from 'three'
import { CabinCanvas } from '../../three/CabinCanvas'
import { applyCutaway } from '../../three/context'
import { textureState } from '../../three/materialFactory'
import type { DesignConfig } from '../../types'
import { useLang } from '../../utils/i18n'
import { app } from '../../utils/storage'

/** Lobby camera: glides closer while the doors open, then follows the pointer slightly. */
function LobbyCamera({ config, go, rtl }: { config: DesignConfig; go: boolean; rtl: boolean }) {
  const { camera, scene, size, invalidate, gl } = useThree()
  const t = useRef(0)
  const aim = useRef({ x: 0, y: 0 })
  const now = useRef({ x: 0, y: 0 })
  const wide = size.width > 900
  useEffect(() => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches || matchMedia('(pointer: coarse)').matches) return
    const move = (e: PointerEvent) => { aim.current = { x: e.clientX / innerWidth - 0.5, y: e.clientY / innerHeight - 0.5 }; invalidate() }
    window.addEventListener('pointermove', move)
    return () => window.removeEventListener('pointermove', move)
  }, [gl, invalidate])
  useEffect(() => {
    const cam = camera as THREE.PerspectiveCamera
    // Shift the picture sideways so the doorway sits beside the headline.
    if (wide) cam.setViewOffset(size.width, size.height, (rtl ? 0.21 : -0.21) * size.width, 0, size.width, size.height)
    else cam.clearViewOffset()
    invalidate()
    return () => cam.clearViewOffset()
  }, [camera, size, wide, rtl, invalidate])
  useFrame((_, dt) => {
    const step = Math.min(dt, 0.05)
    if (go && t.current < 1) { t.current = Math.min(1, t.current + step / 3.2); invalidate() }
    const n = now.current, a = aim.current
    n.x += (a.x - n.x) * step * 4; n.y += (a.y - n.y) * step * 4
    if (Math.abs(a.x - n.x) + Math.abs(a.y - n.y) > 0.002) invalidate()
    const e = 1 - (1 - t.current) ** 3
    const z = config.dims.depth / 2000
    const cam = camera as THREE.PerspectiveCamera
    if (cam.fov !== 34) { cam.fov = 34; cam.updateProjectionMatrix() }
    const far = wide ? 5.1 : 4.9
    camera.position.set((rtl ? 0.35 : -0.35) + n.x * 0.5, 1.45 - n.y * 0.16, z + far - e * 0.6)
    camera.lookAt(0, 1.22, z)
    applyCutaway(scene, camera.position, config.dims.width / 1000, config.dims.depth / 1000, config.dims.height / 1000, true)
  }, -1)
  return null
}

export default function HeroCabin({ config, onReady }: { config: DesignConfig; onReady: () => void }) {
  const { rtl } = useLang()
  const materials = app.use((s) => s.materials)
  const pending = textureState.use((s) => s.pending)
  const [mounted, setMounted] = useState(false)
  const [open, setOpen] = useState(false)
  useEffect(() => {
    if (!mounted || pending > 0 || open) return
    onReady()
    const id = setTimeout(() => setOpen(true), 700)
    return () => clearTimeout(id)
  }, [mounted, pending, open, onReady])
  return (
    <CabinCanvas config={config} materials={materials} company={null} doorsOpen={open} background="#d5d8db" onReady={() => setMounted(true)} className="!pointer-events-none">
      <LobbyCamera config={config} go={open} rtl={rtl} />
    </CabinCanvas>
  )
}
