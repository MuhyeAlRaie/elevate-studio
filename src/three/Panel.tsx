import type { ThreeElements } from '@react-three/fiber'
import type * as THREE from 'three'
import { usePanel } from './geometry'

type Props = Omit<ThreeElements['mesh'], 'args' | 'material'> & {
  size: [number, number, number]
  material: THREE.Material
  bevel?: number
  /** Texture offset in metres, so neighbouring panels do not repeat. */
  offset?: [number, number]
}

export function Panel({ size: [w, h, d], material, bevel = 0.002, offset = [0, 0], ...rest }: Props) {
  const geometry = usePanel(w, h, d, bevel, offset[0], offset[1])
  return <mesh geometry={geometry} material={material} castShadow receiveShadow {...rest} />
}
