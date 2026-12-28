import type { Dimensions } from '../../types'
import { COP, doorSize } from '../../three/geometry'
import { useLang } from '../../utils/i18n'

/** Plan and front elevation, drawn to scale from the current dimensions. */
export function TechnicalDrawing({ dims, className }: { dims: Dimensions; className?: string }) {
  const { L } = useLang()
  const { width: w, depth: d, height: h } = dims
  const door = doorSize(w / 1000, h / 1000)
  const dw = door.width * 1000, dh = door.height * 1000
  const T = 55
  const text = { fontSize: 105, textAnchor: 'middle' as const, fill: '#1c1f23', fontFamily: 'IBM Plex Sans Arabic, sans-serif' }
  const dim = { stroke: '#8a6a2f', strokeWidth: 9, markerStart: 'url(#tick)', markerEnd: 'url(#tick)' }
  const wall = { fill: '#3a3e44' }
  return (
    <svg viewBox="0 0 2700 5600" className={className} role="img" aria-label={L(`Plan and elevation, ${w} by ${d} by ${h} millimetres`, `مسقط وواجهة، ${w} × ${d} × ${h} مم`)} direction="ltr">
      <defs>
        <marker id="tick" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="13" markerHeight="13" orient="auto"><path d="M2 8 8 2" stroke="#8a6a2f" strokeWidth="1.5" /></marker>
        <pattern id="grid" width="100" height="100" patternUnits="userSpaceOnUse"><path d="M100 0H0V100" fill="none" stroke="#d9dde1" strokeWidth="4" /></pattern>
      </defs>
      <text x="0" y="110" {...text} textAnchor="start" fontWeight="600">{L('Plan', 'المسقط الأفقي')}</text>
      <g transform={`translate(${1420 - w / 2} 260)`}>
        <rect width={w} height={d} fill="url(#grid)" />
        <path {...wall} fillRule="evenodd" d={`M${-T} ${-T}H${w + T}V${d + T}H${-T}ZM0 0H${w}V${d}H0Z`} />
        <rect x={(w - dw) / 2} y={d} width={dw} height={T} fill="#fff" />
        <path d={`M${(w - dw) / 2} ${d + T * 0.6}H${(w + dw) / 2}`} stroke="#3a3e44" strokeWidth="16" /><path d={`M${w / 2} ${d + 10}v${T - 10}`} stroke="#fff" strokeWidth="12" />
        <path d={`M130 62H${w - 130}M62 130V${d - 130}M${w - 62} 130V${d - COP.inset * 1000 - 215}`} stroke="#8a6a2f" strokeWidth="26" strokeLinecap="round" />
        <rect x={w - 26} y={d - COP.inset * 1000 - 125} width="26" height="250" fill="#1c1f23" />
        <path d={`M0 ${d + 200}H${w}`} {...dim} /><text x={w / 2} y={d + 340} {...text}>{w}</text>
        <path d={`M-220 0V${d}`} {...dim} /><text transform={`translate(-280 ${d / 2}) rotate(-90)`} {...text}>{d}</text>
      </g>
      <text x="0" y="2830" {...text} textAnchor="start" fontWeight="600">{L('Front elevation', 'الواجهة الأمامية')}</text>
      <g transform={`translate(${1420 - w / 2} ${2960 + (2500 - h)})`}>
        <rect width={w} height={h} fill="url(#grid)" />
        <path {...wall} fillRule="evenodd" d={`M${-T} ${-T}H${w + T}V${h + T}H${-T}ZM0 0H${w}V${h}H0Z`} />
        <path d={`M0 75H${w}`} stroke="#3a3e44" strokeWidth="8" />
        <rect x={(w - dw) / 2} y={h - dh} width={dw} height={dh} fill="#fff" stroke="#3a3e44" strokeWidth="12" /><path d={`M${w / 2} ${h - dh}V${h}`} stroke="#3a3e44" strokeWidth="8" />
        <path d={`M-220 0V${h}`} {...dim} /><text transform={`translate(-280 ${h / 2}) rotate(-90)`} {...text}>{h}</text>
      </g>
    </svg>
  )
}
