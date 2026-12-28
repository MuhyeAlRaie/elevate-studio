import { useEffect, useMemo } from 'react'
import * as THREE from 'three'
import { Reflector } from 'three/examples/jsm/objects/Reflector.js'
import { showWholeCabin } from './context'

const shader = {
  name: 'TintedMirror',
  uniforms: { color: { value: null }, tDiffuse: { value: null }, textureMatrix: { value: null }, blur: { value: 0 } },
  vertexShader: /* glsl */ `
    uniform mat4 textureMatrix; varying vec4 vUvP;
    void main() { vUvP = textureMatrix * vec4( position, 1.0 ); gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 ); }`,
  fragmentShader: /* glsl */ `
    uniform vec3 color; uniform sampler2D tDiffuse; varying vec4 vUvP;
    void main() {
      gl_FragColor = vec4( texture2DProj( tDiffuse, vUvP ).rgb * color, 1.0 );
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }`,
}

/** A true mirror. While it renders its reflection, other mirrors fall back to the panel behind them. */
export function PlanarMirror({ size, tint = '#e9eef0', ...props }: {
  size: [number, number]; tint?: string; position?: [number, number, number]; rotation?: [number, number, number]
}) {
  const [w, h] = size
  const mirror = useMemo(() => {
    const m = new Reflector(new THREE.PlaneGeometry(w, h), { color: tint, shader, textureWidth: 1024, textureHeight: 1024, clipBias: 0.002 })
    m.userData.mirror = true
    m.raycast = () => {}
    const render = m.onBeforeRender
    m.onBeforeRender = (gl, scene, camera, ...rest) => {
      const restore = showWholeCabin(scene)
      render.call(m, gl, scene, camera, ...rest)
      restore()
    }
    return m
  }, [w, h, tint])
  useEffect(() => () => { mirror.dispose(); mirror.geometry.dispose() }, [mirror])
  return <primitive object={mirror} {...props} />
}
