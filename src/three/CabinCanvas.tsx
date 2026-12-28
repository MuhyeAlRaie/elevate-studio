import { Canvas, useThree } from '@react-three/fiber'
import { useEffect, useMemo, type ReactNode } from 'react'
import * as THREE from 'three'
import type { Material } from '../types'
import { stage } from '../utils/capture'
import { CabinContext, type CabinContextValue } from './context'
import { ElevatorCabin } from './ElevatorCabin'

function RegisterStage() {
  const { gl, scene, camera, invalidate } = useThree()
  useEffect(() => {
    Object.assign(stage, { gl, scene, camera, invalidate })
    if (import.meta.env.DEV) Object.assign(window, { __stage: stage })
    return () => { stage.gl = stage.scene = stage.camera = undefined }
  }, [gl, scene, camera, invalidate])
  return null
}

type Props = Omit<CabinContextValue, 'find'> & { materials: Material[]; children?: ReactNode; className?: string; background?: string; onReady?: () => void }

export function CabinCanvas({ materials, children, className, background = '#e4e7ea', onReady, ...ctx }: Props) {
  const find = useMemo(() => { const m = new Map(materials.map((x) => [x.id, x])); return (id: string) => m.get(id) }, [materials])
  return (
    <Canvas
      className={className} frameloop="demand" shadows={{ type: THREE.PCFShadowMap }} dpr={[1, 2]}
      camera={{ fov: 40, near: 0.02, far: 60, position: [0, 1.3, 5] }}
      gl={{ antialias: true, powerPreference: 'high-performance', toneMapping: THREE.ACESFilmicToneMapping, toneMappingExposure: 0.82 }}
      onCreated={() => onReady?.()}
    >
      <color attach="background" args={[background]} />
      <CabinContext.Provider value={{ ...ctx, find }}>
        <ElevatorCabin />
        {children}
      </CabinContext.Provider>
      <RegisterStage />
    </Canvas>
  )
}
