import { useEffect, useMemo } from 'react'
import * as THREE from 'three'
import { FINISHES } from '../data/materials'
import type { Material, PartFinish, TextureId } from '../types'
import { createStore } from '../utils/createStore'

/** Bumped whenever a texture finishes decoding, so reflections are captured again. */
export const textureState = createStore({ loaded: 0, pending: 0 })

const loader = new THREE.TextureLoader()
const cache = new Map<string, THREE.Texture>()

function baseTexture(file: string, srgb: boolean): THREE.Texture {
  const hit = cache.get(file)
  if (hit) return hit
  textureState.set((s) => ({ pending: s.pending + 1 }))
  const done = () => {
    listeners.get(file)?.forEach((fn) => fn())
    textureState.set((s) => ({ loaded: s.loaded + 1, pending: s.pending - 1 }))
  }
  const tex = loader.load(`${import.meta.env.BASE_URL}textures/${file}.jpg`, done, undefined, done)
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping
  tex.anisotropy = 8
  if (srgb) tex.colorSpace = THREE.SRGBColorSpace
  cache.set(file, tex)
  return tex
}
const listeners = new Map<string, Set<() => void>>()

/** Copies share the decoded image; only the repeat differs. */
function tiled(file: string, tile: number, srgb: boolean): THREE.Texture {
  const key = `${file}@${tile}`
  const hit = cache.get(key)
  if (hit) return hit
  const base = baseTexture(file, srgb)
  const tex = base.clone()
  tex.repeat.setScalar(1 / tile)
  if (base.image) tex.needsUpdate = true
  else {
    // clone() marks the copy for upload before the image exists; wait for the decode instead.
    ;(tex as { version: number }).version = 0
    const set = listeners.get(file) ?? new Set()
    set.add(() => { tex.needsUpdate = true })
    listeners.set(file, set)
  }
  cache.set(key, tex)
  return tex
}

/**
 * Box-projected reflections. The cabin interior is captured into a cube map
 * (see InteriorProbe); intersecting each reflected ray with the cabin box makes
 * the reflections line up with the real walls, floor and ceiling.
 */
export const probe = {
  probeMin: { value: new THREE.Vector3(-1, 0, -1) },
  probeMax: { value: new THREE.Vector3(1, 2, 1) },
  probePos: { value: new THREE.Vector3(0, 1, 0) },
  /** Soft photographic fill, so polished metal beside a dark floor does not turn black. */
  probeFill: { value: new THREE.Color(0.2, 0.2, 0.2) },
}

export function boxProjected<T extends THREE.Material>(material: T): T {
  material.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, probe)
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vProbeWorld;')
      .replace('#include <project_vertex>', '#include <project_vertex>\nvProbeWorld = ( modelMatrix * vec4( transformed, 1.0 ) ).xyz;')
    const chunk = THREE.ShaderChunk.envmap_physical_pars_fragment
      .replaceAll('envMapRotation * worldNormal', 'envMapRotation * boxProject( worldNormal )')
      .replaceAll('envMapRotation * reflectVec', 'envMapRotation * boxProject( reflectVec )')
      .replaceAll('envMapColor.rgb * envMapIntensity', '( envMapColor.rgb + probeFill * mix( 0.12, 1.0, metalness ) ) * envMapIntensity')
    shader.fragmentShader = shader.fragmentShader.replace('#include <envmap_physical_pars_fragment>', /* glsl */ `
      varying vec3 vProbeWorld;
      uniform vec3 probeMin; uniform vec3 probeMax; uniform vec3 probePos; uniform vec3 probeFill;
      vec3 boxProject( vec3 dir ) {
        vec3 p = clamp( vProbeWorld, probeMin + 0.001, probeMax - 0.001 );
        vec3 d = dir + vec3( 1e-5 );
        vec3 far = max( ( probeMax - p ) / d, ( probeMin - p ) / d );
        return normalize( p + d * min( far.x, min( far.y, far.z ) ) - probePos );
      }
      ${chunk}`)
  }
  return material
}

/** Builds the PBR material for a customisable part. */
export function useSurface(source: Material | undefined, part: PartFinish, opts: { lobby?: THREE.Texture | null } = {}) {
  const look = source?.look
  const lobby = opts.lobby
  const material = useMemo(() => {
    const l = look ?? { color: '#cccccc', metalness: 1, roughness: 0.4 }
    const finish = FINISHES.find((f) => f.id === part.finish)!.roughness
    const color = new THREE.Color(l.color)
    if (part.tint) color.multiply(new THREE.Color(part.tint))
    const m = new THREE.MeshPhysicalMaterial({
      color, metalness: l.metalness, roughness: THREE.MathUtils.clamp(l.roughness * finish, 0.03, 0.9),
    })
    if (l.texture === 'brushed') {
      const tile = l.tile ?? 0.9
      m.map = tiled('brushed-tint', tile, true)
      m.bumpMap = tiled('brushed', tile, false)
      m.bumpScale = 0.12
      m.anisotropy = part.finish === 'polished' ? 0.2 : 0.65
    } else if (l.texture) {
      m.map = tiled(l.texture as TextureId, l.tile ?? 1, true)
      const stone = l.texture.startsWith('marble')
      if (stone && part.finish !== 'matte') { m.clearcoat = 0.6; m.clearcoatRoughness = 0.04 }
      if (l.texture === 'oak-dark' || l.texture === 'wood-light') { m.bumpMap = tiled(l.texture, l.tile ?? 1, true); m.bumpScale = 0.35 }
    }
    if (lobby !== undefined) { m.envMap = lobby; m.envMapIntensity = 0.62 }
    else boxProjected(m)
    return m
  }, [look, part.finish, part.tint, lobby])
  useEffect(() => () => material.dispose(), [material])
  return material
}

export function makeMetal(color: string, roughness = 0.3) {
  return boxProjected(new THREE.MeshStandardMaterial({ color, metalness: 1, roughness }))
}
export function makePlain(color: string, roughness = 0.7, metalness = 0) {
  return boxProjected(new THREE.MeshStandardMaterial({ color, roughness, metalness }))
}
