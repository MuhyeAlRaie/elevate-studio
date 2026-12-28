import { useThree } from '@react-three/fiber'
import { useEffect, useMemo } from 'react'
import * as THREE from 'three'

/** A texture painted with the 2D canvas API and repainted when `deps` change. */
export function useCanvasTexture(w: number, h: number, draw: (g: CanvasRenderingContext2D) => void, deps: unknown[]) {
  const invalidate = useThree((s) => s.invalidate)
  const { ctx, texture } = useMemo(() => {
    const c = document.createElement('canvas'); c.width = w; c.height = h
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8
    return { ctx: c.getContext('2d')!, texture: t }
  }, [w, h])
  useEffect(() => () => texture.dispose(), [texture])
  useEffect(() => {
    ctx.clearRect(0, 0, w, h)
    draw(ctx)
    texture.needsUpdate = true
    invalidate()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ctx, texture, ...deps])
  return texture
}
