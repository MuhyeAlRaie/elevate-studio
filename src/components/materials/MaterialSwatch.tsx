import type { Material } from '../../types'

const tex = (id: string) => `url(${import.meta.env.BASE_URL}textures/${id}.jpg)`

/** Preview of a material: real texture plus a sheen that hints at how it reflects. */
export function MaterialSwatch({ material: m, className = '' }: { material: Material; className?: string }) {
  if (m.ceiling || m.panel || m.accessory || m.kelvin) return <div className={`overflow-hidden bg-[#e9ecee] ${className}`}><PartIcon m={m} /></div>
  const l = m.look
  if (m.category === 'handrails') {
    return (
      <div className={`relative overflow-hidden bg-[#eceff1] ${className}`}>
        {[22, 78].map((x) => <span key={x} className="absolute top-1/2 h-[46%] w-[5%]" style={{ left: `${x}%`, background: l.color, filter: 'brightness(.6)' }} />)}
        <span className="absolute inset-x-[7%] top-[34%] h-[24%] rounded-full shadow-[0_6px_8px_-3px_rgb(0_0_0/.35)]" style={{ background: `linear-gradient(180deg, rgb(255 255 255/.15), rgb(255 255 255/.85) 28%, rgb(255 255 255/.05) 48%, rgb(0 0 0/.5) 88%, rgb(0 0 0/.25)), ${l.color}` }} />
      </div>
    )
  }
  const sheen = l.mirror || (l.metalness > 0.5 && l.roughness < 0.12)
    ? 'linear-gradient(118deg, rgb(0 0 0/.28) 0 18%, rgb(255 255 255/.5) 30%, rgb(255 255 255/.06) 46%, rgb(0 0 0/.34) 62%, rgb(255 255 255/.32) 80%, rgb(0 0 0/.12))'
    : l.metalness > 0.5
      ? 'linear-gradient(100deg, rgb(0 0 0/.24), rgb(255 255 255/.5) 32%, rgb(255 255 255/.08) 52%, rgb(0 0 0/.2) 74%, rgb(255 255 255/.3))'
      : l.roughness < 0.25 ? 'linear-gradient(135deg, rgb(255 255 255/.32), transparent 42%)' : 'none'
  return (
    <div className={`overflow-hidden ${className}`} style={{
      backgroundColor: l.color,
      backgroundImage: [sheen, l.texture && tex(l.texture === 'brushed' ? 'brushed-tint' : l.texture)].filter((x) => x && x !== 'none').join(', '),
      backgroundSize: l.texture ? (sheen === 'none' ? '170%' : 'auto, 170%') : undefined,
      backgroundBlendMode: l.texture ? (sheen === 'none' ? 'multiply' : 'normal, multiply') : undefined,
    }} />
  )
}

function PartIcon({ m }: { m: Material }) {
  const metal = m.look.color
  const box = { viewBox: '0 0 120 76', className: 'size-full', preserveAspectRatio: 'xMidYMid slice', 'aria-hidden': true } as const
  // Ceilings are drawn as seen looking up from inside.
  if (m.ceiling) {
    const lit = '#fffaf0'
    return (
      <svg {...box}>
        <path d="M0 0h120v76H0z" fill="#aeb4ba" /><path d="M0 0h120L98 58H22z" fill={metal} /><path d="M0 0l22 58v18H0zM120 0 98 58v18h22z" fill="#969ca3" />
        {m.ceiling === 'linear' && <path d="M38 0h7l4 58h-4.5zM75 0h7l-6.5 58H71zM0 0h6l19 58h-3zM114 0h6L98 58h-3z" fill={lit} />}
        {m.ceiling === 'square' && [0, 1, 2].flatMap((r) => [0, 1, 2].map((c) => { const y = [6, 25, 42][r], h = [13, 11, 9][r], k = [1, 0.85, 0.72][r]; const w = 24 * k; return <rect key={`${r}${c}`} x={60 + (c - 1) * 34 * k - w / 2} y={y} width={w} height={h} fill={lit} stroke="#8b9198" strokeWidth=".7" /> }))}
        {m.ceiling === 'circular' && <><ellipse cx="60" cy="27" rx="35" ry="18" fill="none" stroke={lit} strokeWidth="6.5" /><ellipse cx="60" cy="27" rx="14" ry="7" fill={lit} /></>}
        {m.ceiling === 'decorative' && <><path d="M18 7h84L88 49H32z" fill={lit} stroke="#8a6f3d" strokeWidth="1.6" />{[0, 1, 2, 3, 4].flatMap((c) => [0, 1, 2].map((r) => <path key={`${c}${r}`} transform={`translate(${60 + (c - 2) * (15.5 - r * 1.5)} ${14 + r * 14}) scale(1 .85)`} d="M-5-5h10V5H-5zM0-7l7 7-7 7-7-7z" fill="none" stroke="#a5854a" strokeWidth="1.2" />))}</>}
      </svg>
    )
  }
  if (m.panel) {
    const dark = m.panel !== 'buttons'
    return (
      <svg {...box}>
        <defs><linearGradient id={`p${m.id}`} x1="0" x2="1"><stop stopColor={dark ? '#2b2f36' : '#eef0f2'} /><stop offset=".5" stopColor={dark ? '#101216' : '#c4c8cd'} /><stop offset="1" stopColor={dark ? '#1b1e23' : '#dde0e3'} /></linearGradient></defs>
        <rect x="38" y="-6" width="44" height="90" rx="2" fill={`url(#p${m.id})`} stroke="#8b9198" strokeWidth=".6" />
        <rect x="45" y="5" width="30" height="15" rx="1.5" fill={m.panel === 'touch' ? '#22303f' : '#08090b'} /><text x="60" y="16.5" textAnchor="middle" fontSize="11" fill="#ffe0b0">3</text>
        {[0, 1, 2, 3].flatMap((r) => [0, 1].map((c) => {
          const x = 52 + c * 16, y = 30 + r * 13, on = r === 1 && c === 1
          return m.panel === 'touch' ? <rect key={`${r}${c}`} x={x - 6} y={y - 5} width="12" height="10" rx="2" fill={on ? '#d9b36a' : '#2d3a49'} />
            : <circle key={`${r}${c}`} cx={x} cy={y} r="4.2" fill={dark ? 'none' : '#f3f4f5'} stroke={on ? '#d9a441' : '#8b9198'} strokeWidth={on ? 1.8 : 1} />
        }))}
      </svg>
    )
  }
  if (m.kelvin) return <div className="size-full" style={{ background: `radial-gradient(ellipse 70% 120% at 50% -10%, #fff, ${metal} 42%, color-mix(in srgb, ${metal} 55%, #5a5550) 100%)` }} />
  return (
    <svg {...box}>
      <path d="M0 0h120v62H0z" fill="#d3d7db" /><path d="M0 62h120v14H0z" fill="#b4b9bf" />
      {(m.accessory === 'mirrorHalf' || m.accessory === 'mirrorFull') && <><rect x="36" y={m.accessory === 'mirrorFull' ? 5 : 7} width="48" height={m.accessory === 'mirrorFull' ? 54 : 30} fill="#f4f8fa" stroke="#8b9198" /><path d={m.accessory === 'mirrorFull' ? 'M36 42 70 5h9L36 53z' : 'M36 29 58 7h8L36 37z'} fill="#dbe5ea" /></>}
      {m.accessory === 'skirting' && <><path d="M0 48h120v14H0z" fill="#9ea4ab" /><path d="M0 48h120v2.5H0z" fill="#f2f4f5" /></>}
      {m.accessory === 'screen' && <><rect x="44" y="6" width="32" height="50" rx="2.5" fill="#1b2430" /><text x="60" y="38" textAnchor="middle" fontSize="22" fill="#fff">3</text><path d="M52 46h16" stroke="#d9b36a" strokeWidth="1.5" /></>}
      {m.accessory === 'camera' && <><path d="M0 0h120v12H0z" fill="#eef0f2" /><rect x="43" y="12" width="34" height="7" rx="2" fill="#2c3036" /><path d="M48 19h24a12 13 0 0 1-24 0z" fill="#121418" /><circle cx="57" cy="24" r="2.5" fill="#69727d" /></>}
    </svg>
  )
}
