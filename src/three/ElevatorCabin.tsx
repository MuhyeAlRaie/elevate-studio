import { useThree } from '@react-three/fiber'
import { useContext, useEffect, useMemo, useState } from 'react'
import * as THREE from 'three'
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js'
import { RectAreaLightUniformsLib } from 'three/examples/jsm/lights/RectAreaLightUniformsLib.js'
import { CabinAccessories } from './CabinAccessories'
import { CabinCeiling } from './CabinCeiling'
import { CabinControlPanel } from './CabinControlPanel'
import { CabinDoors } from './CabinDoors'
import { CabinFloor } from './CabinFloor'
import { CabinHandrail } from './CabinHandrail'
import { CabinWalls } from './CabinWalls'
import { CabinContext } from './context'
import { metres } from './geometry'
import { InteriorProbe } from './InteriorProbe'
import { kelvinColor } from './kelvin'
import { probe } from './materialFactory'

RectAreaLightUniformsLib.init()

/** The complete cabin. Every customisable component is its own mesh group. */
export function ElevatorCabin() {
  const { config, find } = useContext(CabinContext)
  const { W, D, H } = metres(config.dims)
  const gl = useThree((s) => s.gl)
  const [lobby, setLobby] = useState<THREE.Texture | null>(null)
  const [moved, setMoved] = useState(0)

  // Neutral studio light for everything outside the cabin.
  useEffect(() => {
    const pmrem = new THREE.PMREMGenerator(gl)
    const target = pmrem.fromScene(new RoomEnvironment(), 0.04)
    setLobby(target.texture)
    return () => { target.dispose(); pmrem.dispose() }
  }, [gl])

  const lamp = find(config.parts.lighting.materialId)
  const kelvin = lamp?.kelvin ?? 4000
  const color = useMemo(() => kelvinColor(kelvin), [kelvin])
  const variant = find(config.parts.ceiling.materialId)?.ceiling ?? 'linear'
  // Smaller fittings are brighter, so every ceiling lights the cabin to a similar level.
  // Larger ceilings give more light, so the output is balanced against the floor area.
  const balance = Math.sqrt(2.4 / (W * D))
  const level = balance * config.brightness * { linear: 9, square: 4.5, circular: 9, decorative: 7 }[variant]
  const glow = useMemo(() => new THREE.MeshBasicMaterial({ color: color.clone().multiplyScalar(level) }), [color, level])
  useEffect(() => () => glow.dispose(), [glow])
  const direct = config.brightness * balance
  probe.probeFill.value.copy(color).multiplyScalar(0.15 * direct)

  const signature = JSON.stringify([config, moved])
  return (
    <group>
      <CabinWalls W={W} D={D} H={H} glow={glow} />
      <CabinFloor W={W} D={D} />
      <CabinCeiling W={W} D={D} H={H} glow={glow} />
      <CabinDoors W={W} D={D} H={H} lobby={lobby} onMoved={() => setMoved((n) => n + 1)} />
      <CabinControlPanel W={W} D={D} />
      <CabinHandrail W={W} D={D} />
      <CabinAccessories W={W} D={D} H={H} />
      <rectAreaLight args={[color, 3.2 * direct, W * 0.8, D * 0.8]} position={[0, H - 0.09, 0]} rotation={[-Math.PI / 2, 0, 0]} />
      <spotLight color={color} intensity={5 * direct} position={[0, H - 0.1, 0]} angle={1.25} penumbra={1} decay={1.6} distance={6}
        castShadow shadow-mapSize={[1024, 1024]} shadow-bias={-0.002} shadow-normalBias={0.03} shadow-radius={6} target-position={[0, 0, 0]} />
      <InteriorProbe W={W} D={D} H={H} signature={signature} />
    </group>
  )
}
