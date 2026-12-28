import { useContext, useMemo } from 'react'
import * as THREE from 'three'
import { pick } from '../utils/i18n'
import { drawLogo } from '../utils/logo'
import { CabinContext } from './context'
import { COP } from './geometry'
import { makeMetal, makePlain } from './materialFactory'
import { Panel } from './Panel'
import { PlanarMirror } from './PlanarMirror'
import { FLOORS, travel } from './travel'
import { useCanvasTexture } from './useCanvasTexture'

const skirt = makeMetal('#b4b7bc', 0.32)
const black = makePlain('#141518', 0.3, 0.3)
const lens = makePlain('#08090b', 0.05, 0.6)
const silver = makeMetal('#dfe5e8', 0.06)

export function CabinAccessories({ W, D, H }: { W: number; D: number; H: number }) {
  const { config } = useContext(CabinContext)
  const { mirrorHalf, mirrorFull, skirting, screen, camera } = config.accessories
  const bottom = mirrorFull ? 0.14 : 1.0
  const mh = H - 0.2 - bottom
  const mw = W * (config.modelId === 'luxury' ? 0.56 : 0.72)
  return (
    <>
      {(mirrorHalf || mirrorFull) && (
        <group userData={{ cut: 'rear' }}>
          <group position={[0, bottom + mh / 2, -D / 2]}>
            <Panel size={[mw + 0.012, mh + 0.012, 0.03]} bevel={0.003} position={[0, 0, 0.012]} material={silver} />
            <PlanarMirror size={[mw, mh]} position={[0, 0, 0.0276]} />
          </group>
        </group>
      )}
      {skirting && (
        <>
          <group userData={{ cut: 'rear' }}><Panel size={[W, 0.09, 0.008]} position={[0, 0.045, -D / 2 + 0.009]} material={skirt} /></group>
          <group userData={{ cut: 'left' }}><Panel size={[0.008, 0.09, D]} position={[-W / 2 + 0.009, 0.045, 0]} material={skirt} /></group>
          <group userData={{ cut: 'right' }}><Panel size={[0.008, 0.09, D]} position={[W / 2 - 0.009, 0.045, 0]} material={skirt} /></group>
        </>
      )}
      {camera && (
        <group userData={{ cut: 'ceiling' }}>
          <group position={[-W / 2 + 0.13, H - 0.082, -D / 2 + 0.13]}>
            <mesh material={black}><cylinderGeometry args={[0.05, 0.052, 0.018, 40]} /></mesh>
            <mesh position={[0, -0.006, 0]} rotation={[Math.PI, 0, 0]} material={lens}><sphereGeometry args={[0.038, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2]} /></mesh>
          </group>
        </group>
      )}
      {screen && <InfoScreen W={W} D={D} />}
    </>
  )
}

function InfoScreen({ W, D }: { W: number; D: number }) {
  const { company } = useContext(CabinContext)
  const floor = travel.use((s) => s.floor)
  const texture = useCanvasTexture(560, 900, (g) => {
    const grad = g.createLinearGradient(0, 0, 560, 900)
    grad.addColorStop(0, company?.primary ?? '#1d2a3a'); grad.addColorStop(1, '#0c0f13')
    g.fillStyle = grad; g.fillRect(0, 0, 560, 900)
    g.textAlign = 'center'; g.fillStyle = '#fff'
    g.font = '300 300px "Alexandria Variable", sans-serif'; g.fillText(FLOORS[floor], 280, 520)
    g.font = '400 34px "Alexandria Variable", sans-serif'; g.fillStyle = company?.secondary ?? '#d9b36a'
    g.fillText(floor ? 'FLOOR' : 'GROUND FLOOR', 280, 225)
    if (company) {
      drawLogo(g, company, 240, 660, 80, '#ffffff')
      g.fillStyle = '#fff'; g.font = '400 30px "Alexandria Variable", sans-serif'; g.fillText(pick('en', company.name), 280, 800)
    }
  }, [floor, company])
  const mat = useMemo(() => new THREE.MeshBasicMaterial({ map: texture, toneMapped: false }), [texture])
  return (
    <group userData={{ cut: 'left' }}>
      <group position={[-W / 2, 1.55, D / 2 - COP.inset - 0.12]} rotation={[0, Math.PI / 2, 0]}>
        <Panel size={[0.3, 0.47, 0.024]} bevel={0.006} position={[0, 0, 0.012]} material={black} />
        <mesh position={[0, 0, 0.0247]} material={mat}><planeGeometry args={[0.28, 0.45]} /></mesh>
      </group>
    </group>
  )
}
