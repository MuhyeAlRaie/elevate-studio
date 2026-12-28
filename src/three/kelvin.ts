import * as THREE from 'three'

const STOPS: [number, string][] = [[2700, '#ffdcb4'], [3000, '#ffe8cd'], [4000, '#fff6ea'], [5000, '#fdfcff'], [6500, '#e8f1ff']]

/** Approximate light colour for a colour temperature, tuned for display. */
export function kelvinColor(k: number): THREE.Color {
  const i = Math.max(1, STOPS.findIndex(([t]) => t >= k))
  const [t0, a] = STOPS[i - 1]
  const [t1, b] = STOPS[i] ?? STOPS[STOPS.length - 1]
  return new THREE.Color(a).lerp(new THREE.Color(b), THREE.MathUtils.clamp((k - t0) / (t1 - t0), 0, 1))
}
