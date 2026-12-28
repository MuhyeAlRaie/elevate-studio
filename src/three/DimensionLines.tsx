import { Html, Line } from '@react-three/drei'

type P = [number, number, number]

function Dimension({ a, b, tick, label }: { a: P; b: P; tick: P; label: string }) {
  const off = (p: P, s: number): P => [p[0] + tick[0] * s, p[1] + tick[1] * s, p[2] + tick[2] * s]
  const mid: P = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2]
  return (
    <group userData={{ helper: true }}>
      {([[a, b], [off(a, -0.06), off(a, 0.06)], [off(b, -0.06), off(b, 0.06)]] as [P, P][]).map((pts, i) => (
        <Line key={i} points={pts} color="#8a6a2f" lineWidth={1.8} raycast={() => null} />
      ))}
      <Html position={mid} center zIndexRange={[5, 0]} style={{ pointerEvents: 'none' }}>
        <div dir="ltr" className="whitespace-nowrap rounded-md bg-white px-2 py-1 text-xs font-medium tabular-nums text-ink shadow-soft">{label}</div>
      </Html>
    </group>
  )
}

export function DimensionLines({ W, D, H }: { W: number; D: number; H: number }) {
  const mm = (m: number) => `${Math.round(m * 1000)} mm`
  const o = 0.2
  return (
    <>
      <Dimension a={[-W / 2, -0.05, D / 2 + o]} b={[W / 2, -0.05, D / 2 + o]} tick={[0, 0, 1]} label={`W ${mm(W)}`} />
      <Dimension a={[-W / 2 - o, -0.05, -D / 2]} b={[-W / 2 - o, -0.05, D / 2]} tick={[1, 0, 0]} label={`D ${mm(D)}`} />
      <Dimension a={[W / 2 + o, 0, D / 2]} b={[W / 2 + o, H, D / 2]} tick={[1, 0, 0]} label={`H ${mm(H)}`} />
    </>
  )
}
