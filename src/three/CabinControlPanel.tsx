import type { ThreeEvent } from '@react-three/fiber'
import { useContext, useEffect, useMemo, useState } from 'react'
import * as THREE from 'three'
import { FACTORY } from '../data/companies'
import type { PanelVariant } from '../types'
import { pick } from '../utils/i18n'
import { drawLogo, loadLogo } from '../utils/logo'
import { CabinContext } from './context'
import { COP } from './geometry'
import { makePlain, useSurface } from './materialFactory'
import { Panel } from './Panel'
import { Selectable } from './Selectable'
import { callFloor, FLOORS, travel } from './travel'
import { useCanvasTexture } from './useCanvasTexture'

const PX = 1000 // canvas pixels per metre
const cw = COP.width * PX * 2
const ch = COP.height * PX * 2
/** Button centres in metres from the panel centre, G at the bottom left. */
const BUTTONS = FLOORS.map((label, i) => ({ label, i, x: i % 2 ? 0.045 : -0.045, y: -0.26 + Math.floor(i / 2) * 0.088 }))
const SERVICE = [{ label: '◂▸', x: -0.045, y: -0.4 }, { label: '▸◂', x: 0.045, y: -0.4 }]
const FONT = '"Alexandria Variable", "IBM Plex Sans Arabic", sans-serif'
const capMat = makePlain('#b9bcc1', 0.3, 1)

export function CabinControlPanel({ W, D }: { W: number; D: number }) {
  const { config, find, company, onSelect } = useContext(CabinContext)
  const source = find(config.parts.panel.materialId)
  const variant: PanelVariant = source?.panel ?? 'buttons'
  const surface = useSurface(source, config.parts.panel)
  const floor = travel.use((s) => s.floor)
  const target = travel.use((s) => s.target)
  const accent = company?.secondary ?? '#d9b36a'
  const [logoReady, setLogoReady] = useState(0)
  useEffect(() => {
    let live = true
    if (company?.logoImage) loadLogo(company.logoImage).then(() => live && setLogoReady((n) => n + 1), () => {})
    return () => { live = false }
  }, [company?.logoImage])
  const [fonts, setFonts] = useState(false)
  useEffect(() => { document.fonts?.load(`600 40px "Alexandria Variable"`).then(() => setFonts(true), () => {}) }, [])

  // Everything printed or lit on the panel face. The texture is transparent over the metal plate.
  const face = useCanvasTexture(cw, ch, (g) => {
    const X = (m: number) => cw / 2 + m * PX * 2
    const Y = (m: number) => ch / 2 - m * PX * 2
    const steel = variant === 'buttons'
    const ink = steel ? '#26292e' : '#e8eaed'
    const text = (s: string, x: number, y: number, size: number, color = ink, weight = 500) => {
      g.fillStyle = color; g.font = `${weight} ${size}px ${FONT}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(s, X(x), Y(y))
    }
    const round = (x: number, y: number, w: number, h: number, r: number, fill: string) => {
      g.fillStyle = fill; g.beginPath(); g.roundRect(X(x - w / 2), Y(y + h / 2), w * PX * 2, h * PX * 2, r); g.fill()
    }
    const up = target >= floor
    const arrow = (x: number, y: number, s: number, color: string) => {
      g.fillStyle = color; g.beginPath()
      const k = up ? -1 : 1
      g.moveTo(X(x), Y(y) + k * s); g.lineTo(X(x) + s, Y(y) - k * s * 0.7); g.lineTo(X(x) - s, Y(y) - k * s * 0.7); g.fill()
    }

    if (variant === 'touch') {
      const grad = g.createLinearGradient(0, Y(0.46), 0, Y(-0.46))
      grad.addColorStop(0, '#1c2632'); grad.addColorStop(1, '#0e1218')
      g.fillStyle = grad; g.beginPath(); g.roundRect(X(-0.105), Y(0.5), 0.21 * PX * 2, 0.98 * PX * 2, 18); g.fill()
    } else round(0, 0.36, 0.17, 0.2, 14, '#08090b')

    text(FLOORS[floor], variant === 'touch' ? 0 : 0.02, 0.36, 190, '#ffe0b0', 500)
    arrow(variant === 'touch' ? 0 : -0.05, variant === 'touch' ? 0.445 : 0.36, 22, floor === target ? '#6b5a40' : '#ffc979')

    if (company) {
      drawLogo(g, company, X(-0.018), Y(0.585), 72, steel ? '#3a3e44' : accent)
      text(pick('en', company.name).toUpperCase(), 0, 0.525, 24, steel ? '#3a3e44' : '#c8ccd2', 500)
    }
    BUTTONS.forEach((b) => {
      const on = b.i === target
      if (variant === 'touch') {
        round(b.x, b.y, 0.078, 0.07, 16, on ? accent : '#27323f')
        text(b.label, b.x, b.y, 62, on ? '#14171b' : '#eef1f4', 500)
      } else if (variant === 'glass') {
        g.lineWidth = on ? 9 : 4; g.strokeStyle = on ? accent : '#8e939b'
        g.beginPath(); g.arc(X(b.x), Y(b.y), 58, 0, 7); g.stroke()
        text(b.label, b.x, b.y, 58, on ? accent : '#f0f2f4', 500)
      } else text(b.label, b.x * 1.95, b.y, 46, ink, 500)
    })
    SERVICE.forEach((b) => {
      if (variant === 'touch') round(b.x, b.y, 0.078, 0.05, 14, '#27323f')
      else if (variant === 'glass') { g.lineWidth = 3; g.strokeStyle = '#6f747c'; g.beginPath(); g.arc(X(b.x), Y(b.y), 48, 0, 7); g.stroke() }
      if (!steel) text(b.label, b.x, b.y, 34, '#cfd3d8')
    })
    text(pick('en', FACTORY.name).toUpperCase(), 0, -0.56, 19, steel ? '#5a5e65' : '#848a93', 500)
    text('DEMONSTRATION UNIT', 0, -0.59, 15, steel ? '#6b6f76' : '#6d737c', 500)
  }, [variant, floor, target, company, accent, logoReady, fonts])

  const faceMat = useMemo(() => new THREE.MeshBasicMaterial({ map: face, transparent: true, toneMapped: false, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 }), [face])
  useEffect(() => () => faceMat.dispose(), [faceMat])
  const halo = useMemo(() => new THREE.MeshBasicMaterial({ color: new THREE.Color(accent).multiplyScalar(1.7) }), [accent])
  useEffect(() => () => halo.dispose(), [halo])

  // Pressing a floor button lights it and sends the simulated car there.
  const press = (e: ThreeEvent<MouseEvent>) => {
    if (!onSelect || e.delta > 4 ) return
    const p = e.eventObject.worldToLocal(e.point.clone())
    const hit = BUTTONS.find((b) => Math.hypot(b.x - p.x, b.y - p.y) < 0.038)
    if (hit) callFloor(hit.i)
  }

  return (
    <group userData={{ cut: 'right' }}>
      <group position={[W / 2, COP.y, D / 2 - COP.inset]} rotation={[0, -Math.PI / 2, 0]}>
        <Selectable part="panel" box={{ size: [COP.width + 0.01, COP.height + 0.01, 0.03], center: [0, 0, 0.012] }}>
          <group onClick={press}>
            <Panel size={[COP.width, COP.height, 0.018]} bevel={0.004} position={[0, 0, 0.008]} material={surface} />
            <mesh position={[0, 0, 0.0176]} material={faceMat}><planeGeometry args={[COP.width, COP.height]} /></mesh>
            {variant === 'buttons' && [...BUTTONS, ...SERVICE.map((s) => ({ ...s, i: -1 }))].map((b) => (
              <group key={`${b.i}${b.x}`} position={[b.x, b.y, 0.018]}>
                <mesh rotation={[Math.PI / 2, 0, 0]} material={capMat} castShadow><cylinderGeometry args={[0.0165, 0.0175, 0.009, 36]} /></mesh>
                <mesh material={b.i === target ? halo : capMat}><torusGeometry args={[0.0215, 0.0022, 10, 48]} /></mesh>
              </group>
            ))}
          </group>
        </Selectable>
      </group>
    </group>
  )
}
